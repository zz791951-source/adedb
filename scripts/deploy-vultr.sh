#!/bin/bash

set -e

echo "🚀 Vultr VPS Deployment Script"
echo "==============================="

if [ -z "$VULTR_API_KEY" ]; then
  echo "❌ Please set VULTR_API_KEY environment variable"
  exit 1
fi

INSTANCE_NAME="${1:-vps-ai-proxy}"
REGION="${2:-ewr}"
PLAN="${3:-vc2-1c-1gb}"

echo "📦 Creating instance: ${INSTANCE_NAME}"
echo "Region: ${REGION}"
echo "Plan: ${PLAN}"

RESPONSE=$(curl -s -X POST "https://api.vultr.com/v2/instances" \
  -H "Authorization: Bearer ${VULTR_API_KEY}" \
  -H "Content-Type: application/json" \
  -d "{
    \"region\": \"${REGION}\",
    \"plan\": \"${PLAN}\",
    \"os_id\": 387,
    \"label\": \"${INSTANCE_NAME}\"
  }")

INSTANCE_ID=$(echo ${RESPONSE} | jq -r '.instance.id')
echo "✅ Instance created with ID: ${INSTANCE_ID}"

echo "⏳ Waiting for instance to be ready..."
sleep 60

INSTANCE_INFO=$(curl -s -X GET "https://api.vultr.com/v2/instances/${INSTANCE_ID}" \
  -H "Authorization: Bearer ${VULTR_API_KEY}")

INSTANCE_IP=$(echo ${INSTANCE_INFO} | jq -r '.instance.main_ip')
echo "🌐 Instance IP: ${INSTANCE_IP}"

echo "⏳ Waiting for SSH to be available..."
sleep 30

echo "📦 Installing dependencies..."
ssh -o StrictHostKeyChecking=no root@${INSTANCE_IP} << 'ENDSSH'
apt-get update
apt-get install -y docker.io docker-compose git
systemctl enable docker
systemctl start docker
ENDSSH

echo "📥 Setting up application..."
ssh root@${INSTANCE_IP} << ENDSSH
cd /opt
git clone https://github.com/yourusername/vps-ai-proxy-expert.git
cd vps-ai-proxy-expert
cp .env.example .env
ENDSSH

echo ""
echo "✅ Deployment complete!"
echo ""
echo "🌐 Server IP: ${INSTANCE_IP}"
echo "📋 Instance ID: ${INSTANCE_ID}"
echo ""
echo "To start the application:"
echo "  ssh root@${INSTANCE_IP}"
echo "  cd /opt/vps-ai-proxy-expert"
echo "  docker-compose up -d"
