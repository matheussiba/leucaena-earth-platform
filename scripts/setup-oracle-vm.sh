#!/usr/bin/env bash
# =============================================================================
# Setup automatico da VM Oracle Cloud (Ubuntu 22.04 / 24.04) — leucaena.earth
# Uso:
#   bash /opt/leucaena-earth-platform/scripts/setup-oracle-vm.sh
#
# Este script e idempotente (pode ser rodado mais de uma vez sem quebrar nada).
# =============================================================================
set -euo pipefail

APP_DIR="/opt/leucaena-earth-platform"
DATA_DIR="/var/lib/leucaena-data"
APP_USER="${SUDO_USER:-$USER}"
APP_HOME="$(eval echo "~$APP_USER")"

echo ""
echo "================================================================="
echo "  Configurando servidor leucaena.earth (usuario: $APP_USER)"
echo "================================================================="

# -----------------------------------------------------------------------------
# 1. Firewall interno da Oracle (iptables) — portas 80 e 443 (TCP + HTTP/3 UDP)
# -----------------------------------------------------------------------------
echo ""
echo "[1/6] Liberando portas 80 e 443 no firewall interno (iptables)..."
if ! sudo iptables -C INPUT -p tcp --dport 80 -j ACCEPT 2>/dev/null; then
  sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT
fi
if ! sudo iptables -C INPUT -p tcp --dport 443 -j ACCEPT 2>/dev/null; then
  sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT
fi
if ! sudo iptables -C INPUT -p udp --dport 443 -j ACCEPT 2>/dev/null; then
  sudo iptables -I INPUT 6 -p udp --dport 443 -j ACCEPT
fi
if command -v netfilter-persistent >/dev/null 2>&1; then
  sudo netfilter-persistent save
else
  sudo DEBIAN_FRONTEND=noninteractive apt-get update -y
  sudo DEBIAN_FRONTEND=noninteractive apt-get install -y iptables-persistent
  sudo netfilter-persistent save
fi

# -----------------------------------------------------------------------------
# 2. Pacotes basicos + Node.js 20 LTS + PM2
# -----------------------------------------------------------------------------
echo ""
echo "[2/6] Verificando Node.js 20 LTS e PM2..."
sudo DEBIAN_FRONTEND=noninteractive apt-get update -y
sudo DEBIAN_FRONTEND=noninteractive apt-get install -y \
  curl git ca-certificates gnupg apt-transport-https debian-keyring debian-archive-keyring

NEED_NODE=1
if command -v node >/dev/null 2>&1; then
  NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
  if [ "$NODE_MAJOR" -ge 20 ]; then
    NEED_NODE=0
  fi
fi

if [ "$NEED_NODE" -eq 1 ]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo DEBIAN_FRONTEND=noninteractive apt-get install -y nodejs
fi

if ! command -v pm2 >/dev/null 2>&1; then
  sudo npm install -g pm2
fi

echo "  Node: $(node -v) | npm: $(npm -v) | PM2: $(pm2 -v)"

# -----------------------------------------------------------------------------
# 3. Caddy (HTTPS gratuito e automatico para leucaena.earth + map.leucaena.earth)
# -----------------------------------------------------------------------------
echo ""
echo "[3/6] Instalando e configurando o Caddy (HTTPS automatico)..."
if ! command -v caddy >/dev/null 2>&1; then
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' \
    | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' \
    | sudo tee /etc/apt/sources.list.d/caddy-stable.list >/dev/null
  sudo DEBIAN_FRONTEND=noninteractive apt-get update -y
  sudo DEBIAN_FRONTEND=noninteractive apt-get install -y caddy
fi

sudo tee /etc/caddy/Caddyfile >/dev/null <<'EOF'
leucaena.earth, www.leucaena.earth, map.leucaena.earth {
    reverse_proxy 127.0.0.1:3000
}
EOF

sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl enable caddy
sudo systemctl reload caddy || sudo systemctl restart caddy

# -----------------------------------------------------------------------------
# 4. Pastas de dados persistentes (/var/lib/leucaena-data) e dependencias npm
# -----------------------------------------------------------------------------
echo ""
echo "[4/6] Preparando disco persistente em $DATA_DIR e pacotes npm..."
sudo mkdir -p "$DATA_DIR/backups" "$DATA_DIR/life" "$DATA_DIR/invest"
sudo chown -R "$APP_USER:$APP_USER" "$DATA_DIR"

if [ -d "$APP_DIR" ]; then
  sudo chown -R "$APP_USER:$APP_USER" "$APP_DIR"
  cd "$APP_DIR"
  npm ci --omit=dev

  if [ ! -f "$APP_DIR/.env" ]; then
    cp "$APP_DIR/.env.example" "$APP_DIR/.env"
    sed -i 's|^DATA_PATH=.*|DATA_PATH=/var/lib/leucaena-data|' "$APP_DIR/.env"
    sed -i 's|^# NODE_ENV=production|NODE_ENV=production|' "$APP_DIR/.env"
    chmod 600 "$APP_DIR/.env"
    echo "  Criado $APP_DIR/.env inicial (lembre-se de colar suas chaves nele!)."
  fi
fi

# -----------------------------------------------------------------------------
# 5. Configurar inicializacao automatica do PM2 no boot do Linux
# -----------------------------------------------------------------------------
echo ""
echo "[5/6] Configurando PM2 para iniciar automaticamente caso a VM reinicie..."
sudo env PATH="$PATH:/usr/bin" pm2 startup systemd -u "$APP_USER" --hp "$APP_HOME" >/dev/null

# -----------------------------------------------------------------------------
# 6. Gerar chave SSH para deploy automatico do GitHub Actions
# -----------------------------------------------------------------------------
echo ""
echo "[6/6] Preparando chave SSH para o GitHub Actions..."
mkdir -p "$APP_HOME/.ssh"
chmod 700 "$APP_HOME/.ssh"
DEPLOY_KEY="$APP_HOME/.ssh/github_actions_deploy"

if [ ! -f "$DEPLOY_KEY" ]; then
  ssh-keygen -t ed25519 -f "$DEPLOY_KEY" -N "" -C "github-actions-leucaena" >/dev/null
fi

PUB_CONTENT="$(cat "${DEPLOY_KEY}.pub")"
touch "$APP_HOME/.ssh/authorized_keys"
chmod 600 "$APP_HOME/.ssh/authorized_keys"
if ! grep -Fq "$PUB_CONTENT" "$APP_HOME/.ssh/authorized_keys"; then
  echo "$PUB_CONTENT" >> "$APP_HOME/.ssh/authorized_keys"
fi
chown -R "$APP_USER:$APP_USER" "$APP_HOME/.ssh"

echo ""
echo "================================================================="
echo "  TUDO INSTALADO COM SUCESSO!"
echo "================================================================="
echo ""
echo "Proximos passos:"
echo "  1) Edite suas variaveis de ambiente:"
echo "     nano /opt/leucaena-earth-platform/.env"
echo ""
echo "  2) Envie seu banco .db do seu PC Windows para:"
echo "     /var/lib/leucaena-data/leucaena-earth.db"
echo ""
echo "  3) Inicie a plataforma:"
echo "     cd /opt/leucaena-earth-platform && pm2 start ecosystem.config.cjs && pm2 save"
echo ""
echo "  4) Para ver a chave privada do GitHub Actions (ORACLE_SSH_KEY):"
echo "     cat ~/.ssh/github_actions_deploy"
echo "================================================================="
