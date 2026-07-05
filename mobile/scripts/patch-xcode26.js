#!/usr/bin/env node
/**
 * Patches expo-modules-jsi for Xcode 26 / Swift 6 compatibility.
 * Idempotent — safe to run multiple times.
 */
const fs = require('fs');
const path = require('path');

const jsiRoot = path.join(__dirname, '..', 'node_modules', 'expo-modules-jsi', 'apple');
const jsiDir = path.join(jsiRoot, 'Sources', 'ExpoModulesJSI');

if (!fs.existsSync(jsiDir)) {
  console.log('[patch-xcode26] expo-modules-jsi not found, skipping');
  process.exit(0);
}

function patchSwiftFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  const original = content;

  content = content.replace(/weak let runtime/g, 'weak var runtime');
  content = content.replace(/: @unchecked @unchecked Sendable/g, ': @unchecked Sendable');
  content = content.replace(
    /((?:internal|public|private)\s+(?:final\s+)?class\s+\w+): Sendable/g,
    '$1: @unchecked Sendable'
  );
  content = content.replace(
    'public final class JavaScriptValue: JavaScriptType, Equatable, Escapable, @unchecked Sendable, @unchecked Sendable',
    'public final class JavaScriptValue: JavaScriptType, Equatable, Escapable, @unchecked Sendable'
  );
  content = content.replace(
    'public final class JavaScriptValue: JavaScriptType, Equatable, Escapable',
    'public final class JavaScriptValue: JavaScriptType, Equatable, Escapable, @unchecked Sendable'
  );
  content = content.replace(
    /public final class JavaScriptError: Error, @unchecked Sendable/g,
    'public final class JavaScriptError: Error, @unchecked Sendable'
  );
  content = content.replace(
    /public final class JavaScriptError: Error, Sendable/g,
    'public final class JavaScriptError: Error, @unchecked Sendable'
  );

  if (content !== original) {
    fs.writeFileSync(filePath, content);
    console.log(`[patch-xcode26] Patched: ${path.basename(filePath)}`);
  }
}

function walkDir(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkDir(full);
    else if (entry.name.endsWith('.swift')) patchSwiftFile(full);
  }
}

// JavaScriptType protocol
const typeProtocol = path.join(jsiDir, 'Protocols', 'JavaScriptType.swift');
if (fs.existsSync(typeProtocol)) {
  let tp = fs.readFileSync(typeProtocol, 'utf8');
  tp = tp.replace('public protocol JavaScriptType: Sendable, ~Copyable', 'public protocol JavaScriptType: ~Copyable');
  tp = tp.replace(/nonisolated\s+/g, '');
  tp = tp.replace(
    'public consuming func ref() -> JavaScriptRef<Self> {',
    'nonisolated public consuming func ref() -> JavaScriptRef<Self> {'
  );
  tp = tp.replace(
    'public borrowing func refToValue() -> JavaScriptValue.Ref {',
    'nonisolated public borrowing func refToValue() -> JavaScriptValue.Ref {'
  );
  fs.writeFileSync(typeProtocol, tp);
  console.log('[patch-xcode26] Patched: JavaScriptType.swift');
}

// JavaScriptRef — remove sending requirement
const jsRef = path.join(jsiDir, 'Runtime', 'JavaScriptRef.swift');
if (fs.existsSync(jsRef)) {
  let ref = fs.readFileSync(jsRef, 'utf8');
  ref = ref.replace(
    'public final class JavaScriptRef<T: JavaScriptType & ~Copyable>: JavaScriptType, Sendable, Copyable, Escapable',
    'public final class JavaScriptRef<T: JavaScriptType & ~Copyable>: JavaScriptType, @unchecked Sendable, Copyable, Escapable'
  );
  ref = ref.replace(/consuming sending T/g, 'consuming T');
  ref = ref.replace(/-> sending T/g, '-> T');
  fs.writeFileSync(jsRef, ref);
  console.log('[patch-xcode26] Patched: JavaScriptRef.swift');
}

walkDir(jsiDir);

// xcframework build script
const buildScript = path.join(jsiRoot, 'scripts', 'build-xcframework.sh');
if (fs.existsSync(buildScript)) {
  let bs = fs.readFileSync(buildScript, 'utf8');
  if (!bs.includes('SWIFT_STRICT_CONCURRENCY')) {
    bs = bs.replace(
      'SWIFT_COMPILATION_MODE=wholemodule \\',
      'SWIFT_COMPILATION_MODE=wholemodule \\\n    SWIFT_STRICT_CONCURRENCY=minimal \\'
    );
    fs.writeFileSync(buildScript, bs);
    console.log('[patch-xcode26] Patched: build-xcframework.sh');
  }
}

// Clear caches to force rebuild
const derived = path.join(jsiRoot, '.DerivedData');
if (fs.existsSync(derived)) {
  fs.rmSync(derived, { recursive: true, force: true });
  console.log('[patch-xcode26] Cleared .DerivedData');
}

const xcframeworkDir = path.join(jsiRoot, 'Products', 'ExpoModulesJSI.xcframework');
if (fs.existsSync(xcframeworkDir)) {
  for (const slice of fs.readdirSync(xcframeworkDir)) {
    const hashFile = path.join(xcframeworkDir, slice, '.build-hash');
    if (fs.existsSync(hashFile)) fs.unlinkSync(hashFile);
  }
  console.log('[patch-xcode26] Cleared xcframework build cache');
}

console.log('[patch-xcode26] Done');
