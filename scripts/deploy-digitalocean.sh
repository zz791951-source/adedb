#!/bin/bash

set -e

echo "🚀 DigitalOcean VPS Deployment Script"
echo "======================================"

if [ -z "$DO_TOKEN" ]; then
  echo "❌ Please set DO_TOKEN environment variable"
  exit 1
fi

DROPLET_NAME="${1:-vps-ai-proxy}"
REGION="${2:-nyc3}"
SIZE="${3:-s-1vcpu-1gb}"
IMAGE="ubuntu-22-04-x64"

echo "📦 Creating droplet: ${DROPLET_NAME}"
echo "Region: ${REGION}"
echo "Size: ${SIZE}"

DROPLET_ID=$(doctl compute droplet create ${DROPLET_NAME} \
  --region ${REGION} \
  --size ${SIZE} \
  --image ${IMAGE} \
  --ssh-keys $(doctl compute ssh-key list --format ID --no-header | head -1) \
  --wait \
  --format ID \
  --no-header)

echo "✅ Droplet created with ID: ${DROPLET_ID}"

DROPLET_IP=$(doctl compute droplet get ${DROPLET_ID} --format PublicIPv4 --no-header)
echo "🌐 Droplet IP: ${DROPLET_IP}"

echo "⏳ Waiting for SSH to be available..."
sleep 30

echo "📦 Installing dependencies..."
ssh root@${DROPLET_IP} << 'ENDSSH'
apt-get update
apt-get install -y docker.io docker-compose git
systemctl enable docker
systemctl start docker
ENDSSH

echo "📥 Cloning repository..."
ssh root@${DROPLET_IP} << ENDSSH
cd /opt
git clone https://github.com/yourusername/vps-ai-proxy-expert.git
cd vps-ai-proxy-expert
cp .env.example .env
ENDSSH

echo "🔧 Configuring environment..."
echo "Please configure .env file on the server at /opt/vps-ai-proxy-expert/.env"

echo ""
echo "✅ Deployment complete!"
echo ""
echo "🌐 Server IP: ${DROPLET_IP}"
echo ""
echo "To start the application:"
echo "  ssh root@${DROPLET_IP}"
echo "  cd /opt/vps-ai-proxy-expert"
echo "  docker-compose up -d"
