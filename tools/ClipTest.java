package app.kru;
import java.nio.file.*;
/** Unpacks recorded lines with the phone's own code and compares them with the check recordings voice.py made. Arguments: voice .bin, check folder, then start and length pairs from a text file. */
public class ClipTest {
    public static void main(String[] a) throws Exception {
        byte[] b = Files.readAllBytes(Paths.get(a[0])); int bad = 0, n = 0;
        for (String l : Files.readAllLines(Paths.get(a[2]))) {
            String[] p = l.split(" "); short[] s = Adpcm.unpack(b, Integer.parseInt(p[0]), Integer.parseInt(p[1])); byte[] w = Files.readAllBytes(Paths.get(a[1], String.format("%04d.wav", n++)));
            boolean ok = w.length == 44 + s.length * 2; for (int i = 0; ok && i < s.length; i++) ok = (short) (w[44 + 2 * i] & 255 | w[45 + 2 * i] << 8) == s[i];
            if (!ok) bad++;
        }
        System.out.println(n + " recordings unpacked, wrong: " + bad); if (bad > 0) System.exit(1);
    }
}
