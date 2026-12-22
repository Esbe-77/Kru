package app.kru;

import android.content.res.AssetManager;
import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioTrack;
import android.os.SystemClock;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Iterator;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** The recorded coach. Every line was recorded ahead by tools/voice.py, so nothing is made up on the phone and calls start at once. */
class Clips {
    static final int RATE = 24000;
    private final HashMap<String, int[]> at = new HashMap<>(); // line -> where it starts in the file, how many samples
    private byte[] all = new byte[0]; private String name = ""; private AudioTrack track; private long until;

    synchronized void load(AssetManager am, String voice) {
        if (voice.equals(name)) return;
        try {
            JSONObject o = new JSONObject(new String(read(am, "voice/" + voice + ".json"), "UTF-8")); byte[] b = read(am, "voice/" + voice + ".bin");
            stop(); at.clear(); all = b; name = voice;
            for (Iterator<String> i = o.keys(); i.hasNext(); ) { String k = i.next(); JSONArray a = o.getJSONArray(k); at.put(k, new int[]{a.getInt(0), a.getInt(1)}); }
        } catch (IOException | JSONException e) { /* keep the voice that was there; lines without one fall back to the phone's own speech */ }
    }

    private static byte[] read(AssetManager am, String n) throws IOException {
        try (InputStream in = am.open(n)) { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[65536]; for (int r; (r = in.read(b)) > 0; ) o.write(b, 0, r); return o.toByteArray(); }
    }

    /** false when this line was never recorded */
    synchronized boolean play(String s, AudioAttributes attr) {
        int[] p = at.get(s); if (p == null) return false;
        stop(); short[] pcm = Adpcm.unpack(all, p[0], p[1]);
        try {
            AudioTrack t = new AudioTrack.Builder().setAudioAttributes(attr).setTransferMode(AudioTrack.MODE_STATIC).setBufferSizeInBytes(pcm.length * 2)
                .setAudioFormat(new AudioFormat.Builder().setSampleRate(RATE).setEncoding(AudioFormat.ENCODING_PCM_16BIT).setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build()).build();
            if (t.write(pcm, 0, pcm.length) != pcm.length) { t.release(); return false; }
            t.play(); track = t; until = SystemClock.elapsedRealtime() + pcm.length * 1000L / RATE;
        } catch (RuntimeException e) { return false; }
        return true;
    }

    synchronized void stop() { until = 0; if (track != null) { try { track.pause(); track.flush(); } catch (RuntimeException e) { /* already gone */ } track.release(); track = null; } }
    synchronized boolean busy() { return SystemClock.elapsedRealtime() < until; }
}
