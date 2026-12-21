# Kru

A Muay Thai heavy bag coach for Android. Headphones in, phone away: it teaches you a combo, builds it up piece by piece, then tests you on it over rounds.

**[Download Kru.apk](https://github.com/Esbe-77/Kru/raw/main/Kru.apk)** (version 1.1, 2.2 MB, Android 8 or newer)

Open the link on your phone, tap the downloaded file, and allow installs from your browser when Android asks. Play Protect may warn you, because the app isn't from the Play Store.

- 64 combos in eight stages, from jab-cross to elbows, clinch knees, pivots and counters
- Reaction rounds: the coach attacks, you check, cover, parry or lean, then hit back
- 32 moves shown by a sculpted 3D fighter, for orthodox and southpaw
- Made to keep coaching with the screen off, over your own music
- No ads, no accounts, no internet use

Early version. No trainer has reviewed the technique advice, so if your coach teaches something differently, go with your coach.

## Building
On Windows, in Git Bash: `bash tools/build.sh`. It needs Node, Python, JDK 21, and Android platform 36 with build-tools 36, unpacked in `~/AndroidBuild` (or set `ANDROID_BUILD`). The first build makes its own signing key.
