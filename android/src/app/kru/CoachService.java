package app.kru;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ServiceInfo;
import android.graphics.drawable.Icon;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioFormat;
import android.media.AudioManager;
import android.media.AudioTrack;
import android.media.SoundPool;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.media.MediaMetadata;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;
import java.io.IOException;
import java.util.HashMap;
import org.json.JSONException;
import org.json.JSONObject;

/** Keeps the coach talking while the screen is off or another app is open. */
public class CoachService extends Service implements Core.Voice {
    static volatile CoachService now; static volatile String state = ""; static String plan, options = "{}";
    private final Handler h = new Handler(Looper.getMainLooper());
    private Core core; private Speech speech; private SoundPool pool; private final HashMap<String, Integer> snd = new HashMap<>();
    private PowerManager.WakeLock lock; private MediaSession session; private AudioManager am; private AudioFocusRequest focus; private AudioTrack hush;
    private boolean held, duck = true, noisyOn; private long quiet, ending; private String shown = "";

    private final BroadcastReceiver noisy = new BroadcastReceiver() { @Override public void onReceive(Context c, Intent i) { if (core != null && !core.paused) cmd("pause"); } };

    @Override public IBinder onBind(Intent i) { return null; }

    @Override public void onCreate() {
        super.onCreate(); now = this; speech = Speech.get(this); am = (AudioManager) getSystemService(AUDIO_SERVICE);
        getSystemService(NotificationManager.class).createNotificationChannel(new NotificationChannel("s", "Training session", NotificationManager.IMPORTANCE_LOW));
        AudioAttributes a = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
        pool = new SoundPool.Builder().setMaxStreams(4).setAudioAttributes(a).build();
        for (String n : new String[]{"bell", "end", "sticks", "tick", "tock"}) try { snd.put(n, pool.load(getAssets().openFd("snd/" + n + ".wav"), 1)); } catch (IOException e) { /* go on without that sound */ }
        focus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK).setAudioAttributes(Speech.ATTR).setOnAudioFocusChangeListener(f -> {
            if (f == AudioManager.AUDIOFOCUS_LOSS || f == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) { held = false; if (core != null && !core.paused && am.getMode() != AudioManager.MODE_NORMAL) cmd("pause"); }
        }, h).build();
        session = new MediaSession(this, "kru");
        session.setCallback(new MediaSession.Callback() {
            @Override public void onPlay() { if (core != null && core.paused) cmd("pause"); }
            @Override public void onPause() { if (core != null && !core.paused) cmd("pause"); }
            @Override public void onSkipToNext() { cmd("skip"); }
            @Override public void onSkipToPrevious() { cmd("again"); }
            @Override public void onStop() { cmd("stop"); }
        }, h);
    }

    @Override public int onStartCommand(Intent in, int flags, int id) {
        String a = in == null ? null : in.getAction();
        if ("cmd".equals(a)) { if (core != null) cmd(in.getStringExtra("c")); else stopSelf(); return START_NOT_STICKY; }
        core = plan == null ? null : new Core(plan, this);
        Notification n = note(); // Android needs this shown at once, even if there turns out to be nothing to do
        if (Build.VERSION.SDK_INT >= 29) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK); else startForeground(1, n);
        if (core == null) { finishUp(); return START_NOT_STICKY; }
        ending = 0; quiet = 0;
        try { JSONObject o = new JSONObject(options); duck = o.optBoolean("music", true); speech.setup(o.optDouble("rate", 1), o.optString("voice", "")); } catch (JSONException e) { /* keep the defaults */ }
        if (lock == null) { lock = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "kru:session"); lock.setReferenceCounted(false); }
        lock.acquire(3 * 60 * 60 * 1000L);
        if (!noisyOn) { IntentFilter f = new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY); if (Build.VERSION.SDK_INT >= 33) registerReceiver(noisy, f, Context.RECEIVER_NOT_EXPORTED); else registerReceiver(noisy, f); noisyOn = true; }
        hush(); session.setActive(true); h.removeCallbacks(tick); h.post(tick);
        return START_NOT_STICKY;
    }

    // Bluetooth headphones doze between calls and clip the first word. A silent track keeps them awake.
    private void hush() {
        if (hush != null) return;
        try {
            int rate = 22050; short[] z = new short[rate];
            hush = new AudioTrack.Builder().setAudioAttributes(Speech.ATTR).setAudioFormat(new AudioFormat.Builder().setSampleRate(rate).setEncoding(AudioFormat.ENCODING_PCM_16BIT).setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build())
                .setTransferMode(AudioTrack.MODE_STATIC).setBufferSizeInBytes(z.length * 2).build();
            hush.write(z, 0, z.length); hush.setLoopPoints(0, z.length, -1); hush.play();
        } catch (RuntimeException e) { hush = null; }
    }

    private final Runnable tick = new Runnable() {
        @Override public void run() {
            long t = SystemClock.elapsedRealtime(); core.tick(t); state = core.state();
            if (speech.busy()) quiet = t; else if (held && t - quiet > 900) { am.abandonAudioFocusRequest(focus); held = false; }
            String k = core.phase + core.round + core.paused + (core.phase.equals("round") ? core.calls : 0);
            if (!k.equals(shown)) { shown = k; getSystemService(NotificationManager.class).notify(1, note()); }
            if (core.phase.equals("done")) { if (ending == 0) { ending = t; save(); } if (core.stopped || t - ending > 9000 || t - ending > 1500 && !speech.busy()) { finishUp(); return; } }
            h.postDelayed(this, 50);
        }
    };

    private void save() { getSharedPreferences("kru", MODE_PRIVATE).edit().putString("end", state).apply(); }

    void cmd(String c) { h.post(() -> { if (core != null && c != null) { core.cmd(c); state = core.state(); } }); }

    private PendingIntent act(String c, int n) { return PendingIntent.getService(this, n, new Intent(this, CoachService.class).setAction("cmd").putExtra("c", c), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT); }

    private Notification note() {
        String t = "Kru", s = "Getting ready";
        if (core != null) {
            Core.Round r = core.R.get(Math.min(core.round, core.R.size() - 1)); boolean in = core.phase.equals("round");
            t = in ? "Round " + (core.round + 1) + " of " + core.R.size() + ": " + r.title : core.phase.equals("rest") ? "Rest" : core.phase.equals("done") ? "Session finished" : "Get ready";
            s = core.paused ? "Paused" : in && core.cur != null && !core.cur.s.isEmpty() ? core.cur.s : core.phase.equals("rest") && core.round + 1 < core.R.size() ? "Next: " + core.R.get(core.round + 1).title : "Muay Thai coach";
        }
        boolean p = core != null && core.paused;
        session.setPlaybackState(new PlaybackState.Builder().setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_SKIP_TO_NEXT | PlaybackState.ACTION_SKIP_TO_PREVIOUS | PlaybackState.ACTION_STOP)
            .setState(p ? PlaybackState.STATE_PAUSED : PlaybackState.STATE_PLAYING, PlaybackState.PLAYBACK_POSITION_UNKNOWN, p ? 0 : 1).build());
        session.setMetadata(new MediaMetadata.Builder().putString(MediaMetadata.METADATA_KEY_TITLE, t).putString(MediaMetadata.METADATA_KEY_ARTIST, s).build());
        PendingIntent open = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE);
        return new Notification.Builder(this, "s").setSmallIcon(R.drawable.note).setContentTitle(t).setContentText(s).setContentIntent(open).setOngoing(true).setOnlyAlertOnce(true).setVisibility(Notification.VISIBILITY_PUBLIC)
            .addAction(new Notification.Action.Builder(Icon.createWithResource(this, R.drawable.prev), "Say again", act("again", 1)).build())
            .addAction(new Notification.Action.Builder(Icon.createWithResource(this, p ? R.drawable.play : R.drawable.pause), p ? "Carry on" : "Pause", act("pause", 2)).build())
            .addAction(new Notification.Action.Builder(Icon.createWithResource(this, R.drawable.next), "Skip combo", act("skip", 3)).build())
            .setStyle(new Notification.MediaStyle().setMediaSession(session.getSessionToken()).setShowActionsInCompactView(0, 1, 2)).build();
    }

    private void finishUp() { h.removeCallbacks(tick); plan = null; stopForeground(STOP_FOREGROUND_REMOVE); stopSelf(); }

    // Core.Voice
    @Override public void say(String s) { if (duck && !held) held = am.requestAudioFocus(focus) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED; quiet = SystemClock.elapsedRealtime(); speech.say(s); }
    @Override public void stop() { speech.stop(); }
    @Override public boolean busy() { return speech.busy(); }
    @Override public void snd(String n) { Integer i = snd.get(n); if (i != null) pool.play(i, .9f, .9f, 1, 0, 1); }

    @Override public void onDestroy() {
        h.removeCallbacks(tick); if (now == this) now = null; speech.stop(); if (held) am.abandonAudioFocusRequest(focus);
        if (noisyOn) unregisterReceiver(noisy); if (hush != null) { hush.release(); hush = null; } if (lock != null) lock.release(); session.release(); pool.release(); super.onDestroy();
    }
}
