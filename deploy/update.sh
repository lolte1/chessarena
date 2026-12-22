#!/usr/bin/env bash
# Автообновление (запускается таймером раз в минуту).
# Новый код ставится только когда нет идущих партий с людьми, иначе всех выкинет в лобби.
set -e
cd /opt/chessarena
git fetch -q origin main
[ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] && exit 0
BUSY=$(curl -fs --max-time 3 http://127.0.0.1:3000/api/busy | grep -o '[0-9]\+' || echo 0)
if [ "${BUSY:-0}" -gt 0 ]; then echo "есть обновление, но идёт партий: $BUSY — жду"; exit 0; fi
OLD=$(git rev-parse HEAD:package-lock.json 2>/dev/null || true)
git reset -q --hard origin/main
[ "$OLD" = "$(git rev-parse HEAD:package-lock.json)" ] || npm ci --omit=dev --silent
chown -R chessarena:chessarena /opt/chessarena
systemctl restart chessarena
echo "обновлено до $(git rev-parse --short HEAD)"
