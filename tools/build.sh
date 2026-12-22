#!/bin/bash
# Builds Kru.apk. Run from anywhere in Git Bash:  bash tools/build.sh
set -e
cd "$(dirname "$0")/.."
T=${ANDROID_BUILD:-$(cygpath -m "$HOME")/AndroidBuild}; export JAVA_HOME=$(echo $T/jdk/jdk-*); J=$JAVA_HOME/bin; BT=$T/bt/android-16; AJ=$T/platform/android-36/android.jar
O=$T/out; rm -rf "$O"; mkdir -p "$O/cls" "$O/dex" "$O/test"
node tools/test.mjs
node tools/resources.mjs
"$BT/aapt2.exe" compile --dir android/res -o "$O/res.zip"
VC=$(date +%y%m%d%H)
"$BT/aapt2.exe" link -o "$O/a.apk" -I "$AJ" --manifest android/AndroidManifest.xml --java "$O/gen" --min-sdk-version 26 --target-sdk-version 36 --version-code $VC --version-name 2.1 "$O/res.zip"
"$J/javac.exe" -encoding UTF-8 -Xlint:-options -source 11 -target 11 -cp "$AJ" -d "$O/cls" "$O/gen/app/kru/R.java" android/src/app/kru/*.java
# the phone's player must do exactly what the tested browser player does
"$J/javac.exe" -encoding UTF-8 -d "$O/test" android/src/app/kru/Core.java android/src/app/kru/Adpcm.java tools/CoreTest.java tools/ClipTest.java
node tools/same.mjs "$O/test" "$J/java.exe"
node tools/clips.mjs "$O/test" "$J/java.exe" "$T"
"$J/java.exe" -cp "$BT/lib/d8.jar" com.android.tools.r8.D8 --release --min-api 26 --lib "$AJ" --output "$O/dex" $(find "$O/cls" -name '*.class')
# web/ goes in with jar, because aapt2 on Windows writes backslashes into folder names; sounds must be stored unsqueezed
mkdir -p "$O/st"; cp -r web "$O/st/assets"
(cd "$O/dex" && "$J/jar.exe" uf ../a.apk classes.dex)
(cd "$O/st" && "$J/jar.exe" u0f ../a.apk assets)
"$BT/zipalign.exe" -f -p 4 "$O/a.apk" "$O/b.apk"
if [ ! -f android/kru.keystore ]; then
  node -e "require('fs').writeFileSync('android/kru.pass',require('crypto').randomBytes(18).toString('hex'))"
  "$J/keytool.exe" -genkeypair -keystore android/kru.keystore -storepass:file android/kru.pass -keypass:file android/kru.pass -alias kru -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Kru"
fi
"$J/java.exe" -jar "$BT/lib/apksigner.jar" sign --ks android/kru.keystore --ks-pass file:android/kru.pass --out Kru.apk "$O/b.apk"; rm -f Kru.apk.idsig
python tools/check_apk.py
"$J/java.exe" -jar "$BT/lib/apksigner.jar" verify --print-certs Kru.apk | head -2
"$BT/aapt2.exe" dump badging Kru.apk | head -12; ls -la Kru.apk
