#!/usr/bin/env bash
# Build a small signed APK without Gradle, using Android SDK tools only.
# Needs: JDK 17+, ANDROID_HOME with build-tools and a platform (android.jar).
# Env: WORKER_URL (https://your-worker.workers.dev) — baked into the app.
set -euo pipefail

cd "$(dirname "$0")"
SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
if [ -z "$SDK" ] || [ ! -d "$SDK" ]; then
  echo "ANDROID_HOME is not set or missing" >&2
  exit 1
fi

BT_DIR="$(ls -d "$SDK"/build-tools/* 2>/dev/null | sort -V | tail -1 || true)"
PLAT_DIR="$(ls -d "$SDK"/platforms/android-* 2>/dev/null | sort -V | tail -1 || true)"
if [ -z "$BT_DIR" ] || [ -z "$PLAT_DIR" ]; then
  echo "Need build-tools and a platform in $SDK (run sdkmanager)" >&2
  exit 1
fi
ANDROID_JAR="$PLAT_DIR/android.jar"
TARGET="$(basename "$PLAT_DIR" | sed 's/android-//')"
bt() {
  local n="$1"
  for c in "$BT_DIR/$n" "$BT_DIR/$n.exe" "$BT_DIR/$n.bat"; do
    [ -f "$c" ] && { echo "$c"; return; }
  done
  echo "$BT_DIR/$n"
}
echo "build-tools: $BT_DIR"
echo "platform: $PLAT_DIR"

WORKER_URL="${WORKER_URL:-}"
if [ -z "$WORKER_URL" ]; then
  echo "WORKER_URL is empty. The app will show an error until you rebuild with it." >&2
  WORKER_URL="https://example.workers.dev"
fi

rm -rf build dist
mkdir -p build/res/values build/gen build/classes build/dex dist

cat > build/res/values/strings.xml <<XML
<?xml version="1.0" encoding="utf-8"?>
<resources>
  <string name="app_name">YT Short Button</string>
  <string name="worker_url">$WORKER_URL</string>
</resources>
XML

"$(bt aapt2)" compile --dir build/res -o build/res.zip
"$(bt aapt2)" link \
  -o build/app.unsigned.apk \
  -I "$ANDROID_JAR" \
  --manifest AndroidManifest.xml \
  build/res.zip \
  --java build/gen \
  --min-sdk-version 24 \
  --target-sdk-version "$TARGET" \
  --version-code "${VERSION_CODE:-1}" \
  --version-name "${VERSION_NAME:-1.0}"

find src build/gen -name "*.java" > build/sources.txt
javac --release 8 -nowarn -cp "$ANDROID_JAR" -d build/classes @build/sources.txt

find build/classes -name "*.class" > build/classes.txt
"$(bt d8)" --lib "$ANDROID_JAR" --min-api 24 --output build/dex @build/classes.txt

if command -v zip >/dev/null 2>&1; then
  (cd build/dex && zip -q -u ../app.unsigned.apk classes.dex)
else
  PY="$(command -v python3 || command -v python)"
  "$PY" -c "import zipfile; z=zipfile.ZipFile('build/app.unsigned.apk','a',zipfile.ZIP_DEFLATED); z.write('build/dex/classes.dex','classes.dex'); z.close()"
fi

"$(bt zipalign)" -f 4 build/app.unsigned.apk build/app.aligned.apk

KS="dist/debug.keystore"
if [ ! -f "$KS" ]; then
  keytool -genkeypair -keystore "$KS" -alias androiddebugkey \
    -storepass android -keypass android -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=YT Short Button, O=YT, C=IN" >/dev/null
fi

"$(bt apksigner)" sign --ks "$KS" --ks-pass pass:android --key-pass pass:android \
  --out dist/yt-short-button.apk build/app.aligned.apk
"$(bt apksigner)" verify --print-certs dist/yt-short-button.apk
cp "$KS" dist/yt-short-button.keystore
echo "APK: $(pwd)/dist/yt-short-button.apk ($(wc -c < dist/yt-short-button.apk) bytes)"
