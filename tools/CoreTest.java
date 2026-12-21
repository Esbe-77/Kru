package app.kru;

import java.nio.charset.StandardCharsets;
import java.nio.file.*;

/** Runs one plan through the phone's player with a pretend voice and prints what it did, to compare with the browser's player. */
public class CoreTest {
    static double t = 0, until = 0;
    public static void main(String[] a) throws Exception {
        StringBuilder o = new StringBuilder();
        Core c = new Core(new String(Files.readAllBytes(Paths.get(a[0])), StandardCharsets.UTF_8), new Core.Voice() {
            public void say(String s) { o.append((long) t).append(' ').append(s).append('\n'); until = t + (s.isEmpty() ? 0 : 350 + s.length() * 62); }
            public void stop() { until = t; }
            public boolean busy() { return t < until; }
            public void snd(String n) { o.append((long) t).append(" #").append(n).append('\n'); }
        });
        String[] cmds = {"again", "skip", "pause", "pause", "slower", "faster", "next"}; int k = 0;
        for (; !c.phase.equals("done") && t < 6e6; t += 50) { c.tick(t); if (t > 0 && t % 47000 == 0) c.cmd(cmds[k++ % cmds.length]); }
        o.append(c.state()).append('\n'); Files.write(Paths.get(a[1]), o.toString().getBytes(StandardCharsets.UTF_8));
    }
}
