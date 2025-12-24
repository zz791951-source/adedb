#!/bin/bash

set -e

if [ "$EUID" -ne 0 ]; then 
  echo "❌ Please run as root (use sudo)"
  exit 1
fi

if [ -z "$1" ]; then
  echo "Usage: $0 <client-name>"
  exit 1
fi

CLIENT_NAME=$1
WG_DIR="/etc/wireguard"
SERVER_PUBLIC_KEY=$(cat ${WG_DIR}/server_public.key)
SERVER_ENDPOINT="${2:-$(curl -s ifconfig.me)}:51820"
LAST_IP=$(wg show wg0 allowed-ips | grep -oE '10\.0\.0\.[0-9]+' | cut -d. -f4 | sort -n | tail -1)
CLIENT_IP=$((LAST_IP + 1))

if [ -z "$LAST_IP" ]; then
  CLIENT_IP=2
fi

echo "🔑 Generating client keys for ${CLIENT_NAME}..."
cd ${WG_DIR}
wg genkey | tee ${CLIENT_NAME}_private.key | wg pubkey > ${CLIENT_NAME}_public.key

CLIENT_PRIVATE_KEY=$(cat ${CLIENT_NAME}_private.key)
CLIENT_PUBLIC_KEY=$(cat ${CLIENT_NAME}_public.key)

echo "📝 Adding client to server configuration..."
wg set wg0 peer ${CLIENT_PUBLIC_KEY} allowed-ips 10.0.0.${CLIENT_IP}/32

wg-quick save wg0

echo "📱 Creating client configuration..."
cat > ${WG_DIR}/${CLIENT_NAME}.conf << EOF
[Interface]
PrivateKey = ${CLIENT_PRIVATE_KEY}
Address = 10.0.0.${CLIENT_IP}/24
DNS = 1.1.1.1, 8.8.8.8

[Peer]
PublicKey = ${SERVER_PUBLIC_KEY}
Endpoint = ${SERVER_ENDPOINT}
AllowedIPs = 0.0.0.0/0
PersistentKeepalive = 25
EOF

echo "📷 Generating QR code..."
qrencode -t ansiutf8 < ${WG_DIR}/${CLIENT_NAME}.conf

echo ""
echo "✅ Client ${CLIENT_NAME} added successfully!"
echo ""
echo "📋 Client configuration saved to: ${WG_DIR}/${CLIENT_NAME}.conf"
echo ""
echo "To view the QR code again, run:"
echo "  qrencode -t ansiutf8 < ${WG_DIR}/${CLIENT_NAME}.conf"
