# Kru

A Muay Thai padholder in your headphones. Pick a topic, press Start, put the phone away and hit what you hear.

**[Download Kru.apk](https://github.com/Esbe-77/Kru/raw/main/Kru.apk)** (version 2.2, Android 8 or newer)

Open the link on your phone, tap the downloaded file, and allow installs from your browser when Android asks. Play Protect may warn you, because the app isn't from the Play Store.

- Topics: Boxing, Kicks, Teeps, Elbows, Knees and clinch, Defence, Footwork, or a mix of all of them
- Each round builds a couple of combos, then opens up, with checks, covers and footwork called in between
- Each combo gets its full time after the call: throw it all and get your guard back before the next one
- Three levels and three paces, 1 to 12 rounds, orthodox or southpaw
- A recorded coach's voice, American or British
- Made to keep calling with the screen off, over your own music
- No ads, no accounts, no internet use

It calls moves, it doesn't teach them: learn those from a coach first. No trainer has reviewed the combos.

The voice was made with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0).

## Building
On Windows, in Git Bash: `bash tools/build.sh`. It needs Node, Python, JDK 21, and Android platform 36 with build-tools 36, unpacked in `~/AndroidBuild` (or set `ANDROID_BUILD`). The first build makes its own signing key. After changing any call, record the voices again with `tools/voice.py`.
