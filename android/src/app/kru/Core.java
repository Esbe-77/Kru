package app.kru;

import java.util.ArrayList;
import java.util.List;
import java.util.TreeMap;

/** Runs a session plan. The same rules as Core in web/engine.js, so change both together (tools/build.sh compares them). */
public class Core {
    public interface Voice { void say(String s); void stop(); boolean busy(); void snd(String n); }
    static class Item { double gap; String c, snd, show, s; boolean feed; }
    static class Round { double dur, rest, fin; String title; List<Item> I = new ArrayList<>(), F = new ArrayList<>(), Q = new ArrayList<>(); }

    final Voice v; final List<Round> R = new ArrayList<>();
    double prep, left, last = -1, wait, spoke, work, pace = 1; String first = "", phase = "prep", st = "idle";
    int round = 0, i = -1, mark = 99, calls = 0; boolean paused, begun, stopped; List<Item> list; Item cur;
    final TreeMap<String, Integer> done = new TreeMap<>();

    public Core(String text, Voice voice) {
        v = voice; Round r = null;
        for (String l : text.split("\n")) {
            String[] f = l.split("\t", -1);
            if (f[0].equals("P")) { prep = Double.parseDouble(f[1]); first = f[2]; pace = Double.parseDouble(f[3]); }
            else if (f[0].equals("R")) { r = new Round(); r.dur = Double.parseDouble(f[1]); r.rest = Double.parseDouble(f[2]); r.fin = Double.parseDouble(f[3]); r.title = f[4]; R.add(r); }
            else if (r != null && f.length > 6) {
                Item x = new Item(); x.gap = Double.parseDouble(f[1]); x.c = f[2]; x.snd = f[3]; x.feed = f[4].equals("1"); x.show = f[5]; x.s = f[6];
                (f[0].equals("I") ? r.I : f[0].equals("F") ? r.F : r.Q).add(x);
            }
        }
        left = prep;
    }

    public void tick(double now) {
        double dt = last < 0 ? 0 : Math.max(0, Math.min(now - last, 500)); last = now;
        if (paused || phase.equals("done")) return;
        if (!begun) { begun = true; v.say(first); }
        left -= dt; boolean in = phase.equals("round"); if (in) work += dt; int s = (int) Math.ceil(left / 1000);
        if (!in && s <= 3 && s > 0 && s < mark) { mark = s; v.snd("tick"); }
        if (phase.equals("rest") && s <= 10 && mark > 10) { mark = 10; list = null; v.stop(); v.say("Ten seconds. Hands up."); }
        if (in && s <= 10 && mark > 10) { mark = 10; v.snd("sticks"); }
        if (left <= 0) { turn(); return; }
        feed(dt);
    }

    void turn() {
        v.stop(); mark = 99; st = "idle"; cur = null; i = -1; Round r = R.get(round);
        if (phase.equals("round")) {
            v.snd("end");
            if (round == R.size() - 1) { phase = "done"; left = 0; v.say("That’s the session. Well done. Take the gloves off and tell me how it went."); return; }
            if (r.rest > 0) { phase = "rest"; left = r.rest; list = r.Q; wait = 1500; st = "gap"; return; }
            round++;
        } else if (phase.equals("rest")) round++;
        phase = "round"; left = R.get(round).dur; list = R.get(round).I; v.snd("bell"); wait = 900; st = "gap";
    }

    void feed(double dt) {
        Round r = R.get(round); if (list == null) return; boolean in = phase.equals("round");
        if (st.equals("say")) {
            spoke += dt;
            if (spoke > 250 && (!v.busy() || spoke > 4000 + cur.s.length() * 130)) { st = "gap"; wait = cur.gap * (in && list != r.F ? pace : 1); }
            return;
        }
        if (st.equals("gap")) {
            wait -= dt; if (wait > 0) return;
            if (cur != null && !cur.c.isEmpty() && !cur.show.isEmpty()) { Integer n = done.get(cur.c); done.put(cur.c, n == null ? 1 : n + 1); }
            st = "idle";
        }
        if (in && list == r.I && !r.F.isEmpty() && left <= r.fin) { list = r.F; i = -1; }
        if (i + 1 < list.size()) play(i + 1); else if (in && list == r.I) play(Math.max(0, list.size() - 8));
    }

    void play(int n) {
        i = n; Item x = cur = list.get(n); calls++;
        if (!x.snd.isEmpty()) v.snd(x.snd);
        if (!x.s.isEmpty()) { v.say(x.s); st = "say"; spoke = 0; } else { st = "gap"; wait = x.gap; }
    }

    public void cmd(String c) {
        boolean in = phase.equals("round");
        if (phase.equals("done")) return;
        if (c.equals("pause")) { paused = !paused; if (paused) v.stop(); else if (cur != null && st.equals("say")) play(i); }
        else if (c.equals("again") && cur != null && list != null && in) {
            v.stop(); int k = i; while (k > 0 && (list.get(k).show.isEmpty() || list.get(k).s.matches("^(Again|Once more|Twice).*"))) k--; play(k);
        } else if (c.equals("skip") && list != null && in) {
            v.stop(); String id = cur == null ? null : cur.c; int k = i + 1;
            while (k < list.size() - 1 && (list.get(k).show.isEmpty() || list.get(k).c.equals(id))) k++;
            if (k < list.size()) play(k);
        } else if (c.equals("next")) left = 0;
        else if (c.equals("slower")) pace = Math.min(2, pace + .15);
        else if (c.equals("faster")) pace = Math.max(.6, pace - .15);
        else if (c.equals("stop")) { v.stop(); phase = "done"; left = 0; stopped = true; }
    }

    static String q(String s) { return "\"" + s.replace("\\", "\\\\").replace("\"", "\\\"") + "\""; }

    public String state() {
        Round r = R.get(Math.min(round, R.size() - 1)); Item x = cur; StringBuilder d = new StringBuilder();
        for (java.util.Map.Entry<String, Integer> e : done.entrySet()) d.append(d.length() > 0 ? "," : "").append(q(e.getKey())).append(":").append(e.getValue());
        double dur = phase.equals("round") ? r.dur : phase.equals("rest") ? r.rest : prep;
        return "{\"phase\":" + q(phase) + ",\"round\":" + round + ",\"rounds\":" + R.size() + ",\"title\":" + q(r.title) + ",\"left\":" + (long) Math.max(0, left) + ",\"dur\":" + (long) dur
            + ",\"paused\":" + paused + ",\"s\":" + q(x == null ? "" : x.s) + ",\"show\":" + q(x == null ? "" : x.show) + ",\"c\":" + q(x == null ? "" : x.c) + ",\"feed\":" + (x != null && x.feed)
            + ",\"go\":" + (st.equals("gap") && x != null && !x.show.isEmpty()) + ",\"i\":" + calls + ",\"pace\":" + pace + ",\"work\":" + (long) work + ",\"stopped\":" + stopped
            + ",\"next\":" + q(round + 1 < R.size() ? R.get(round + 1).title : "") + ",\"done\":{" + d + "}}";
    }
}
