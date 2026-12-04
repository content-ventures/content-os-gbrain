#!/bin/sh
# Roda o gancho original (importador do GBrain) e depois dispara o envio revisado em segundo plano. Nunca segura o commit.
/data/redacao-naturaltech/sync-content-os-gbrain/state/original-post-commit "$@"
setsid env -i HOME=/data PATH=/data/.openmausbot/tools/npm/bin:/usr/local/bin:/usr/bin:/bin /bin/sh /data/redacao-naturaltech/sync-content-os-gbrain/code/after-commit.sh </dev/null >/dev/null 2>&1 &
exit 0
