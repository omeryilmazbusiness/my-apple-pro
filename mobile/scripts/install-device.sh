#!/bin/bash
# Build, verify keyboard extension, and install on Omer iPhone
set -euo pipefail

cd "$(dirname "$0")/.."
IOS_DIR="ios"
WORKSPACE="$IOS_DIR/MyApplePro.xcworkspace"
SCHEME="MyApplePro"
DEVICE_NAME="Omer Iphone"
DEVICE_ID="00008120-000E21302EA00032"
TEAM_ID="4WJ7D3Y4ZD"
DERIVED="build/DeviceBuild"

echo "▶ Starting Metro (if not running)..."
if ! lsof -i :8081 >/dev/null 2>&1; then
  npm run start:clean &
  sleep 12
fi

echo "▶ Installing CocoaPods (native modules)..."
PBXPROJ="$IOS_DIR/MyApplePro.xcodeproj/project.pbxproj"
if grep -q 'objectVersion = 70;' "$PBXPROJ" 2>/dev/null; then
  sed -i '' 's/objectVersion = 70;/objectVersion = 56;/' "$PBXPROJ"
fi
(cd "$IOS_DIR" && pod install) 2>&1 | tail -15

echo "▶ Building for device: $DEVICE_NAME"
xcodebuild \
  -workspace "$WORKSPACE" \
  -scheme "$SCHEME" \
  -configuration Debug \
  -destination "id=$DEVICE_ID" \
  -derivedDataPath "$DERIVED" \
  -allowProvisioningUpdates \
  -allowProvisioningDeviceRegistration \
  DEVELOPMENT_TEAM="$TEAM_ID" \
  CODE_SIGN_STYLE=Automatic \
  build 2>&1 | tee /tmp/myapplepro-device-build.log | tail -30

APP="$DERIVED/Build/Products/Debug-iphoneos/MyApplePro.app"
APPEX="$APP/PlugIns/AppleProKeyboard.appex"

if [[ ! -d "$APP" ]]; then
  echo "❌ Build failed — app not found."
  echo "   Xcode → Settings → Accounts → omerfarukyilmazrbusiness@gmail.com ile giriş yap"
  grep -i "error:" /tmp/myapplepro-device-build.log | tail -5 || true
  exit 1
fi

echo "▶ Verifying keyboard extension..."
if [[ ! -d "$APPEX" ]]; then
  echo "❌ AppleProKeyboard.appex missing in app bundle!"
  echo "   Klavye Ayarlar'da görünmez — extension gömülmemiş."
  ls -la "$APP/PlugIns/" 2>/dev/null || echo "   (PlugIns klasörü yok)"
  exit 1
fi

DISPLAY_NAME=$(plutil -extract CFBundleDisplayName raw "$APPEX/Info.plist" 2>/dev/null || echo "?")
BUNDLE_ID=$(plutil -extract CFBundleIdentifier raw "$APPEX/Info.plist" 2>/dev/null || echo "?")
echo "✔ Keyboard extension OK: $DISPLAY_NAME ($BUNDLE_ID)"
du -sh "$APPEX"

echo "▶ Installing on $DEVICE_NAME..."
xcrun devicectl device install app --device "$DEVICE_ID" "$APP"

echo ""
echo "✅ Kurulum tamamlandı!"
echo "   Telefonda: Ayarlar → Genel → Klavye → Klavyeler → Yeni Klavye Ekle"
echo "   → 'Apple Pro Keyboard' seç → Tam Erişime İzin Ver"
