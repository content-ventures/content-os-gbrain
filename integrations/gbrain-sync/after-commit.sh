#!/bin/sh
# Installed outside the cofre. The existing post-commit importer runs separately, unchanged.
set -eu
ROOT=/data/redacao-naturaltech/sync-content-os-gbrain
STATE="$ROOT/state"
mkdir -p "$STATE"
chmod 700 "$STATE"
touch "$STATE/requested"
exec 8>"$STATE/worker.lock"
flock -w 600 8 || exit 1
export HOME=/data
export PATH=/data/.openmausbot/tools/npm/bin:/usr/local/bin:/usr/bin:/bin
export GBRAIN_HOME="$ROOT/scan-home"
export GIT_SSH_COMMAND="ssh -i $ROOT/access/github-ed25519 -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes -o UserKnownHostsFile=$ROOT/access/known_hosts"
while [ -e "$STATE/requested" ]; do
  rm -f "$STATE/requested"
  node "$ROOT/code/sync.mjs" /data/redacao-naturaltech/cerebro-naturaltech \
    "$ROOT/checkout" "$STATE" "$ROOT/code/policy.json" || exit 1
done
