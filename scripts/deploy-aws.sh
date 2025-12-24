#!/bin/bash

set -e

echo "🚀 AWS EC2 Deployment Script"
echo "============================"

if [ -z "$AWS_ACCESS_KEY_ID" ] || [ -z "$AWS_SECRET_ACCESS_KEY" ]; then
  echo "❌ Please set AWS credentials environment variables"
  exit 1
fi

INSTANCE_NAME="${1:-vps-ai-proxy}"
REGION="${2:-us-east-1}"
INSTANCE_TYPE="${3:-t3.micro}"
AMI_ID="ami-0c55b159cbfafe1f0"
KEY_NAME="${4:-my-key}"

echo "📦 Launching EC2 instance: ${INSTANCE_NAME}"
echo "Region: ${REGION}"
echo "Instance Type: ${INSTANCE_TYPE}"

INSTANCE_ID=$(aws ec2 run-instances \
  --region ${REGION} \
  --image-id ${AMI_ID} \
  --instance-type ${INSTANCE_TYPE} \
  --key-name ${KEY_NAME} \
  --security-groups default \
  --tag-specifications "ResourceType=instance,Tags=[{Key=Name,Value=${INSTANCE_NAME}}]" \
  --query 'Instances[0].InstanceId' \
  --output text)

echo "✅ Instance created with ID: ${INSTANCE_ID}"

echo "⏳ Waiting for instance to be running..."
aws ec2 wait instance-running --region ${REGION} --instance-ids ${INSTANCE_ID}

INSTANCE_IP=$(aws ec2 describe-instances \
  --region ${REGION} \
  --instance-ids ${INSTANCE_ID} \
  --query 'Reservations[0].Instances[0].PublicIpAddress' \
  --output text)

echo "🌐 Instance IP: ${INSTANCE_IP}"

echo "⏳ Waiting for SSH to be available..."
sleep 30

echo "📦 Installing dependencies..."
ssh -i ~/.ssh/${KEY_NAME}.pem -o StrictHostKeyChecking=no ubuntu@${INSTANCE_IP} << 'ENDSSH'
sudo apt-get update
sudo apt-get install -y docker.io docker-compose git
sudo systemctl enable docker
sudo systemctl start docker
sudo usermod -aG docker ubuntu
ENDSSH

echo "📥 Cloning repository..."
ssh -i ~/.ssh/${KEY_NAME}.pem ubuntu@${INSTANCE_IP} << ENDSSH
cd /home/ubuntu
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
echo "  ssh -i ~/.ssh/${KEY_NAME}.pem ubuntu@${INSTANCE_IP}"
echo "  cd vps-ai-proxy-expert"
echo "  docker-compose up -d"
