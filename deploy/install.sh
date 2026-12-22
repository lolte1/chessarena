#!/usr/bin/env bash
# Установка «Шахматной арены» на чистый Ubuntu/Debian VPS.
# Запуск (от root):
#   curl -fsSL https://raw.githubusercontent.com/lolte1/chessarena/main/deploy/install.sh | bash
# Можно запускать повторно: всё обновится, настройки сохранятся.
set -euo pipefail

REPO=https://github.com/lolte1/chessarena.git
DIR=/opt/chessarena
ENVF=/etc/chessarena.env
say() { printf '\n\033[1;32m==> %s\033[0m\n' "$*"; }

[ "$(id -u)" = 0 ] || { echo "Запустите от root"; exit 1; }
export DEBIAN_FRONTEND=noninteractive

say "Пакеты системы"
apt-get -o DPkg::Lock::Timeout=600 update -qq
apt-get -o DPkg::Lock::Timeout=600 install -y -qq curl git ca-certificates gnupg debian-keyring debian-archive-keyring apt-transport-https >/dev/null

if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 22 ]; then
  say "Node.js 22"
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash - >/dev/null
  apt-get -o DPkg::Lock::Timeout=600 install -y -qq nodejs >/dev/null
fi

if ! command -v caddy >/dev/null; then
  say "Caddy (HTTPS)"
  curl -1sLf https://dl.cloudsmith.io/public/caddy/stable/gpg.key | gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt > /etc/apt/sources.list.d/caddy-stable.list
  apt-get -o DPkg::Lock::Timeout=600 update -qq && apt-get -o DPkg::Lock::Timeout=600 install -y -qq caddy >/dev/null
fi

id chessarena >/dev/null 2>&1 || useradd --system --home "$DIR" --shell /usr/sbin/nologin chessarena

say "Код игры"
if [ -d "$DIR/.git" ]; then git -C "$DIR" fetch -q origin main && git -C "$DIR" reset -q --hard origin/main
else git clone -q "$REPO" "$DIR"; fi
mkdir -p "$DIR/data"
(cd "$DIR" && npm ci --omit=dev --silent)
chown -R chessarena:chessarena "$DIR"
git config --system --add safe.directory "$DIR" || true

if [ ! -s "$ENVF" ]; then
  say "Строка подключения к базе"
  echo "Вставьте DATABASE_URL из Render (Environment) и нажмите Enter."
  echo "Ввод не отображается. Пустая строка = профили в локальном файле."
  read -rs DBURL </dev/tty; echo
  umask 077
  { echo "PORT=3000"; echo "NODE_ENV=production"; if [ -n "$DBURL" ]; then echo "DATABASE_URL=$DBURL"; fi; } > "$ENVF"
  unset DBURL
fi
chmod 600 "$ENVF"

say "Служба игры"
cat > /etc/systemd/system/chessarena.service <<EOF
[Unit]
Description=Chess Arena
After=network-online.target
Wants=network-online.target
[Service]
User=chessarena
WorkingDirectory=$DIR
EnvironmentFile=$ENVF
ExecStart=/usr/bin/node server.js
Restart=always
RestartSec=3
[Install]
WantedBy=multi-user.target
EOF

say "Автообновление из GitHub (раз в минуту)"
cat > /usr/local/bin/chessarena-update <<'EOF'
#!/usr/bin/env bash
exec bash /opt/chessarena/deploy/update.sh
EOF
chmod +x /usr/local/bin/chessarena-update
cat > /etc/systemd/system/chessarena-update.service <<'EOF'
[Unit]
Description=Chess Arena update
[Service]
Type=oneshot
ExecStart=/usr/local/bin/chessarena-update
EOF
cat > /etc/systemd/system/chessarena-update.timer <<'EOF'
[Unit]
Description=Chess Arena update timer
[Timer]
OnBootSec=1min
OnUnitActiveSec=1min
[Install]
WantedBy=timers.target
EOF

say "Адрес сайта"
IP=$(curl -4 -fsS https://api.ipify.org || hostname -I | awk '{print $1}')
HOST=${CA_HOST:-$(hostname -f)}
if [ "$(getent ahostsv4 "$HOST" | awk 'NR==1{print $1}')" != "$IP" ]; then HOST="${IP//./-}.sslip.io"; fi
# каждый сайт — свой файл в /etc/caddy/sites, главный Caddyfile только подключает их (так можно держать несколько игр)
mkdir -p /etc/caddy/sites
grep -q 'import sites/\*.caddy' /etc/caddy/Caddyfile 2>/dev/null || printf 'import sites/*.caddy\n' > /etc/caddy/Caddyfile
cat > /etc/caddy/sites/chessarena.caddy <<EOF
$HOST {
  encode gzip
  reverse_proxy 127.0.0.1:3000
}
http://$IP {
  reverse_proxy 127.0.0.1:3000
}
EOF

if command -v ufw >/dev/null && ufw status | grep -q active; then ufw allow 80,443/tcp >/dev/null; fi

systemctl daemon-reload
systemctl enable --now chessarena chessarena-update.timer >/dev/null
systemctl restart chessarena
systemctl reload caddy 2>/dev/null || systemctl restart caddy
sleep 3
if curl -fsS -o /dev/null http://127.0.0.1:3000/; then say "Готово!"; else echo "Игра не ответила, лог: journalctl -u chessarena -n 50"; fi
echo
echo "  Сайт:        https://$HOST"
echo "  Без HTTPS:   http://$IP"
echo "  Лог игры:    journalctl -u chessarena -f"
echo "  Обновить:    chessarena-update"
