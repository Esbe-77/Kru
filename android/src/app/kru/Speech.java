package app.kru;

import android.content.Context;
import android.media.AudioAttributes;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/** The coach's voice, shared by the screen and the background service: recorded lines first, the phone's own speech for anything that was never recorded. */
class Speech {
    static final AudioAttributes ATTR = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build();
    private static Speech one;
    static synchronized Speech get(Context c) { if (one == null || one.failed) one = new Speech(c.getApplicationContext()); return one; }

    private final TextToSpeech tts; private final Clips clips = new Clips(); private final Context app;
    private volatile boolean ready, busy; volatile boolean failed;
    private volatile int id = 0;
    private String waiting;

    private Speech(Context c) { app = c; tts = new TextToSpeech(c, this::init); }

    private synchronized void init(int status) {
        if (status != TextToSpeech.SUCCESS) { failed = true; busy = false; return; }
        tts.setAudioAttributes(ATTR);
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String u) {}
            @Override public void onDone(String u) { end(u); }
            @Override public void onError(String u) { end(u); }
            @Override public void onStop(String u, boolean i) { end(u); }
            private void end(String u) { if (u.equals("u" + id)) busy = false; }
        });
        ready = true; apply();
        if (waiting != null) { String s = waiting; waiting = null; say(s); }
    }

    synchronized void setup(String v) { clips.load(app.getAssets(), v); }

    private void apply() {
        try {
            tts.setSpeechRate(1.1f); Voice pick = null; List<Voice> all = usable();
            if (!all.isEmpty()) pick = all.get(0);
            if (pick != null) tts.setVoice(pick);
            else {
                Locale d = Locale.getDefault(); if (!d.getLanguage().equals("en")) d = Locale.UK;
                if (tts.setLanguage(d) < TextToSpeech.LANG_AVAILABLE) tts.setLanguage(Locale.US);
            }
        } catch (RuntimeException e) { /* some engines refuse a voice they listed: carry on with the one they have */ }
    }

    private static int own(Voice v, String home) { return v.getLocale().getCountry().equals(home) ? 1 : 0; }
    private Voice first() { try { return tts.getDefaultVoice(); } catch (RuntimeException e) { return null; } }

    private List<Voice> usable() {
        List<Voice> o = new ArrayList<>(); Set<Voice> all = null;
        try { all = tts.getVoices(); } catch (RuntimeException e) { /* engine not ready */ }
        if (all != null) for (Voice v : all) if (v != null && v.getLocale() != null && v.getLocale().getLanguage().startsWith("en") && !v.isNetworkConnectionRequired()
            && (v.getFeatures() == null || !v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED))) o.add(v);
        final Voice d = first(); final String home = Locale.getDefault().getCountry(); // best sounding first, then your own country, then the phone's own choice
        Collections.sort(o, (a, b) -> {
            int c = b.getQuality() - a.getQuality(); if (c == 0) c = own(b, home) - own(a, home);
            if (c == 0 && d != null) c = (b.getName().equals(d.getName()) ? 1 : 0) - (a.getName().equals(d.getName()) ? 1 : 0);
            return c != 0 ? c : a.getName().compareTo(b.getName());
        });
        return o;
    }

    synchronized void say(String s) {
        stop(); if (clips.play(s, ATTR) || failed) return;
        busy = true; if (!ready) { waiting = s; return; }
        id++; Bundle b = new Bundle();
        if (tts.speak(s, TextToSpeech.QUEUE_FLUSH, b, "u" + id) != TextToSpeech.SUCCESS) busy = false;
    }
    synchronized void stop() { id++; waiting = null; clips.stop(); if (busy && ready) tts.stop(); busy = false; }
    boolean busy() { return busy || clips.busy(); }
}
