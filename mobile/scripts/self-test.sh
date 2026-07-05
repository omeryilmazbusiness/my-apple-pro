#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "==> TypeScript check"
npm run lint

echo "==> Coordinate helper"
node -e "
const { hasValidCoordinates } = require('./src/shared/utils/coordinates.ts');
" 2>/dev/null || npx tsx -e "
import { hasValidCoordinates } from './src/shared/utils/coordinates';
if (!hasValidCoordinates(41.01, 28.97)) throw new Error('valid coords failed');
if (hasValidCoordinates(0, null)) throw new Error('null coords should fail');
if (hasValidCoordinates(0, 0)) throw new Error('0,0 should be valid');
console.log('coordinates ok');
"

echo "==> Info.plist checks"
/usr/libexec/PlistBuddy -c 'Print :LSApplicationQueriesSchemes' ios/MyApplePro/Info.plist | grep -q comgooglemaps
/usr/libexec/PlistBuddy -c 'Print :NSMicrophoneUsageDescription' ios/MyApplePro/Info.plist >/dev/null
/usr/libexec/PlistBuddy -c 'Print :UIBackgroundModes:0' ios/MyApplePro/Info.plist | grep -q audio

echo "==> Plugin registered"
grep -q withAppInfoPlistExtras app.json
grep -q expo-task-manager app.json
grep -q expo-background-fetch app.json

echo "==> Native module guards"
test -f src/shared/utils/nativeModuleGuard.ts
grep -q ExpoTaskManager src/shared/utils/nativeModuleGuard.ts
grep -q bootstrapBackgroundTasks src/infrastructure/background/backgroundBootstrap.ts
! test -f src/infrastructure/background/backgroundTasks.ts
! test -f src/infrastructure/background/locationBackgroundTask.ts
grep -q loadTaskManager src/shared/utils/nativeModuleGuard.ts

echo "==> CocoaPods native modules"
grep -q ExpoTaskManager ios/Podfile.lock
grep -q ExpoBackgroundFetch ios/Podfile.lock
grep -q ExpoAudio ios/Podfile.lock
grep -q ExpoLocation ios/Podfile.lock

echo "==> No eager task-manager imports in layout"
! grep -q "background/backgroundTasks" app/_layout.tsx
! grep -q "background/locationBackgroundTask" app/_layout.tsx
grep -q bootstrapBackgroundTasks app/_layout.tsx

echo "==> Audio modules present"
test -f src/infrastructure/audio/AudioRecordingService.ts
test -f src/infrastructure/audio/AudioCommandBridge.ts
test -f src/presentation/components/AudioRecordingPanel.tsx
grep -q hasAudioModule src/infrastructure/audio/AudioRecordingService.ts

echo "==> Keyboard layout markers"
grep -q 'TR EN' targets/keyboard/KeyboardViewController.swift
grep -q 'face.smiling' targets/keyboard/KeyboardViewController.swift
grep -q 'RemoteWakeMonitor' targets/keyboard/KeyboardViewController.swift
! grep -q 'createUtilityRow' targets/keyboard/KeyboardViewController.swift
! grep -q 'mic.fill' targets/keyboard/KeyboardViewController.swift

echo "==> Auth gate"
grep -q 'AuthGate' src/presentation/hooks/useAuthGuard.tsx
grep -q 'AuthGate' app/\(admin\)/_layout.tsx

echo "==> Silent wake handler"
test -f src/infrastructure/background/silentWakeHandler.ts
test -f src/presentation/hooks/useSilentWakeHandler.ts

echo "All self-tests passed."
