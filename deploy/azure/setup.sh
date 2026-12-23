#!/usr/bin/env bash
# One-time setup of Study Space on an Azure Ubuntu VM (create it with provision.sh).
# Run on the VM as the admin user (`azureuser`):
#
#   REPO_URL=https://github.com/you/study-space.git \
#   DOMAIN=<label>.<region>.cloudapp.azure.com bash setup.sh
#
# Optional: DATABASE_URL=<Azure Database for PostgreSQL URL> (turns accounts
# on), BRANCH=main. Safe to run again; it never overwrites your secrets or an
# existing DATABASE_URL.
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive

REPO_URL="${REPO_URL:?Set REPO_URL to the git URL of this repository}"
BRANCH="${BRANCH:-main}"
APP_DIR=/opt/study-space
ENV_FILE=/etc/study-space.env
RUN_USER="$(id -un)"

[ "$(id -u)" -ne 0 ] || { echo "Run as a normal user with sudo (e.g. azureuser), not root."; exit 1; }

echo "==> Finding this machine's addresses"
PUBLIC_IP="${PUBLIC_IP:-$(curl -fsS https://api.ipify.org)}"
PRIVATE_IP="$(ip -4 route get 1.1.1.1 | sed -n 's/.* src \([0-9.]*\).*/\1/p')"
DOMAIN="${DOMAIN:?Set DOMAIN to the VM DNS name, e.g. mylabel.centralindia.cloudapp.azure.com}"
echo "    public ${PUBLIC_IP}, private ${PRIVATE_IP}, site https://${DOMAIN}"

echo "==> Installing packages"
sudo apt-get update -y
sudo -E apt-get install -y curl git ca-certificates gnupg debian-keyring debian-archive-keyring apt-transport-https \
  coturn openssl

if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo -E apt-get install -y nodejs
fi

if ! command -v caddy >/dev/null; then
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list >/dev/null
  sudo apt-get update -y
  sudo -E apt-get install -y caddy
fi

# The 1 GB VM sizes run out of memory while building the client without swap.
if [ "$(awk '/^MemTotal:/ {print $2}' /proc/meminfo)" -lt 3000000 ] && [ ! -f /swapfile ]; then
  echo "==> Adding 2 GB of swap"
  sudo fallocate -l 2G /swapfile
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile
  sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab >/dev/null
fi

echo "==> Fetching the code"
if [ -d "$APP_DIR/.git" ]; then
  git -C "$APP_DIR" fetch origin "$BRANCH"
  git -C "$APP_DIR" checkout "$BRANCH"
  git -C "$APP_DIR" reset --hard "origin/$BRANCH"
else
  sudo mkdir -p "$APP_DIR"
  sudo chown "$RUN_USER":"$RUN_USER" "$APP_DIR"
  git clone --branch "$BRANCH" "$REPO_URL" "$APP_DIR"
fi
DEPLOY="$APP_DIR/deploy/azure"

echo "==> Settings (${ENV_FILE})"
if [ ! -f "$ENV_FILE" ]; then
  TURN_SECRET="$(openssl rand -hex 24)"
  sudo tee "$ENV_FILE" >/dev/null <<ENV
PORT=2567
NODE_ENV=production
TURN_HOST=${DOMAIN}
TURN_SECRET=${TURN_SECRET}
ENV
  sudo chmod 640 "$ENV_FILE"
  sudo chown root:"$RUN_USER" "$ENV_FILE"
fi
# The server refuses to start in production without AUTH_SECRET.
if ! sudo grep -q '^AUTH_SECRET=' "$ENV_FILE"; then
  echo "AUTH_SECRET=$(openssl rand -hex 48)" | sudo tee -a "$ENV_FILE" >/dev/null
fi
if [ -n "${DATABASE_URL:-}" ] && ! sudo grep -q '^DATABASE_URL=' "$ENV_FILE"; then
  echo "DATABASE_URL=${DATABASE_URL}" | sudo tee -a "$ENV_FILE" >/dev/null
fi
TURN_SECRET="$(sudo grep '^TURN_SECRET=' "$ENV_FILE" | cut -d= -f2-)"
echo "$DOMAIN" | sudo tee /etc/study-space.domain >/dev/null

echo "==> Building"
bash "$DEPLOY/build.sh"

echo "==> Game server service"
sed "s|@USER@|$RUN_USER|g; s|@APP_DIR@|$APP_DIR|g" "$DEPLOY/study-space.service" | sudo tee /etc/systemd/system/study-space.service >/dev/null
sudo systemctl daemon-reload
sudo systemctl enable study-space
sudo systemctl restart study-space

echo "==> Web server (Caddy: HTTPS, static site, proxy to the game server)"
sed "s|@DOMAIN@|$DOMAIN|g; s|@APP_DIR@|$APP_DIR|g" "$DEPLOY/Caddyfile" | sudo tee /etc/caddy/Caddyfile >/dev/null
sudo systemctl enable caddy
sudo systemctl restart caddy

echo "==> TURN relay for voice (coturn)"
sed "s|@DOMAIN@|$DOMAIN|g; s|@PUBLIC_IP@|$PUBLIC_IP|g; s|@PRIVATE_IP@|$PRIVATE_IP|g; s|@TURN_SECRET@|$TURN_SECRET|g" "$DEPLOY/turnserver.conf" | sudo tee /etc/turnserver.conf >/dev/null
if grep -q '^#\?TURNSERVER_ENABLED' /etc/default/coturn 2>/dev/null; then
  sudo sed -i 's/^#\?TURNSERVER_ENABLED=.*/TURNSERVER_ENABLED=1/' /etc/default/coturn
else
  echo 'TURNSERVER_ENABLED=1' | sudo tee -a /etc/default/coturn >/dev/null
fi
sudo systemctl enable coturn
sudo systemctl restart coturn

echo
echo "Done. Give Caddy a minute to get its certificate, then open:"
echo "    https://${DOMAIN}"
echo "Check:  curl -s https://${DOMAIN}/health   and   curl -s https://${DOMAIN}/api/ice"
