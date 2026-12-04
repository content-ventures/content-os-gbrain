#!/bin/sh
# Reimporta o cofre no GBrain em segundo plano depois de cada commit. Nunca segura o commit.
setsid env -i HOME=/data PATH=/data/.openmausbot/tools/npm/bin:/usr/local/bin:/usr/bin:/bin \
  /data/redacao-naturaltech/gbrain/importar.sh "$(git rev-parse --short HEAD 2>/dev/null)" </dev/null >/dev/null 2>&1 &
exit 0
