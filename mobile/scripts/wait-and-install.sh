#!/bin/bash
# Waits for Xcode Apple ID login, then builds & installs on Omer iPhone
set -euo pipefail
cd "$(dirname "$0")/.."

ACCOUNTS_PLIST="$HOME/Library/Developer/Xcode/UserData/IDEAccounts.plist"
MAX_WAIT=600
INTERVAL=5
elapsed=0

echo "▶ Waiting for Xcode Apple ID login (omerfarukyilmazrbusiness@gmail.com)..."
echo "   Complete sign-in in the Xcode dialog (password + 2FA if prompted)."

while [[ ! -f "$ACCOUNTS_PLIST" ]] && [[ $elapsed -lt $MAX_WAIT ]]; do
  sleep "$INTERVAL"
  elapsed=$((elapsed + INTERVAL))
  echo "   ... still waiting (${elapsed}s)"
done

if [[ ! -f "$ACCOUNTS_PLIST" ]]; then
  echo "❌ Timed out after ${MAX_WAIT}s — Apple ID not logged in to Xcode."
  echo "   Xcode → Settings → Accounts → + → omerfarukyilmazrbusiness@gmail.com"
  exit 1
fi

echo "✔ Xcode account detected. Starting device install..."
exec "$(dirname "$0")/install-device.sh"
