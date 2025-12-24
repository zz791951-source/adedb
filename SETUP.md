# Quick Setup Guide

Get your VPS AI Proxy Expert running in minutes!

## Prerequisites

- Node.js 18+ (or Docker)
- VPS with Ubuntu 22.04+ (for deployment)
- AI provider API keys

## Local Development Setup

### 1. Clone and Install

```bash
git clone https://github.com/yourusername/vps-ai-proxy-expert.git
cd vps-ai-proxy-expert
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and add your API keys:

```env
PORT=3000
NODE_ENV=development

# Add at least one AI provider API key
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxx
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxxxxxx
GOOGLE_AI_API_KEY=xxxxxxxxxxxxxxxxxxxxx

# Generate a secure JWT secret
JWT_SECRET=$(openssl rand -base64 32)
```

### 3. Start Development Server

```bash
npm run dev
```

The server will start at `http://localhost:3000`

### 4. Test the API

```bash
# Health check
curl http://localhost:3000/health

# Chat request (use any string as API key in dev mode)
curl -X POST http://localhost:3000/api/v1/chat \
  -H "Authorization: Bearer dev-key" \
  -H "Content-Type: application/json" \
  -d '{
    "provider": "openai",
    "model": "gpt-3.5-turbo",
    "messages": [{"role": "user", "content": "Hello!"}]
  }'
```

## Docker Setup (Recommended for Production)

### 1. Configure Environment

```bash
cp .env.example .env
# Edit .env with your API keys
```

### 2. Start with Docker Compose

```bash
docker-compose up -d
```

This starts:
- Application server (port 3000)
- Redis cache
- Nginx reverse proxy (ports 80, 443)

### 3. View Logs

```bash
docker-compose logs -f
```

### 4. Stop Services

```bash
docker-compose down
```

## VPS Deployment

### Option 1: Automated Deployment

**DigitalOcean:**
```bash
export DO_TOKEN="your_token"
./scripts/deploy-digitalocean.sh my-proxy nyc3 s-1vcpu-1gb
```

**AWS EC2:**
```bash
export AWS_ACCESS_KEY_ID="your_key"
export AWS_SECRET_ACCESS_KEY="your_secret"
./scripts/deploy-aws.sh my-proxy us-east-1 t3.micro
```

**Vultr:**
```bash
export VULTR_API_KEY="your_key"
./scripts/deploy-vultr.sh my-proxy ewr vc2-1c-1gb
```

### Option 2: Manual Deployment

1. **Provision VPS** (Ubuntu 22.04, 1GB+ RAM)

2. **SSH into VPS:**
   ```bash
   ssh root@your-vps-ip
   ```

3. **Install Docker:**
   ```bash
   apt-get update
   apt-get install -y docker.io docker-compose git
   ```

4. **Clone and Configure:**
   ```bash
   cd /opt
   git clone https://github.com/yourusername/vps-ai-proxy-expert.git
   cd vps-ai-proxy-expert
   cp .env.example .env
   nano .env  # Add your API keys
   ```

5. **Start Services:**
   ```bash
   docker-compose up -d
   ```

6. **Configure Firewall:**
   ```bash
   ufw allow 22/tcp
   ufw allow 80/tcp
   ufw allow 443/tcp
   ufw enable
   ```

## VPN Setup (Optional)

### WireGuard VPN

```bash
sudo ./scripts/setup-wireguard.sh
sudo ./scripts/add-wireguard-client.sh laptop
```

Scan the QR code with WireGuard mobile app or copy config to desktop client.

### Enable Proxy in Application

Edit `.env`:
```env
PROXY_ENABLED=true
PROXY_HOST=127.0.0.1
PROXY_PORT=1080
```

Restart:
```bash
docker-compose restart app
```

## SSL Certificate (Production)

### Free SSL with Let's Encrypt

```bash
apt-get install -y certbot
certbot certonly --standalone -d yourdomain.com

# Copy certificates
mkdir -p nginx/ssl
cp /etc/letsencrypt/live/yourdomain.com/fullchain.pem nginx/ssl/cert.pem
cp /etc/letsencrypt/live/yourdomain.com/privkey.pem nginx/ssl/key.pem

# Restart nginx
docker-compose restart nginx
```

### Auto-renewal

```bash
crontab -e
# Add: 0 3 * * * certbot renew --quiet
```

## Testing Your Deployment

### 1. Health Check

```bash
curl https://yourdomain.com/health
```

Expected response:
```json
{
  "success": true,
  "status": "healthy",
  "uptime": 123.45
}
```

### 2. API Test

```bash
curl -X POST https://yourdomain.com/api/v1/chat \
  -H "Authorization: Bearer your-api-key" \
  -H "Content-Type: application/json" \
  -d '{
    "provider": "openai",
    "model": "gpt-3.5-turbo",
    "messages": [{"role": "user", "content": "Say hello"}]
  }'
```

### 3. Load Test

```bash
# Install Apache Bench
apt-get install -y apache2-utils

# Run test
ab -n 100 -c 10 https://yourdomain.com/health
```

## Monitoring

### View Application Logs

```bash
docker-compose logs -f app
```

### Check Resource Usage

```bash
docker stats
```

### Monitor VPN Connections

```bash
sudo wg show
```

## Updating

### Pull Latest Changes

```bash
cd /opt/vps-ai-proxy-expert
git pull
docker-compose build
docker-compose up -d
```

### Backup Before Update

```bash
tar -czf backup-$(date +%Y%m%d).tar.gz .env nginx/ssl/
docker-compose exec redis redis-cli BGSAVE
```

## Troubleshooting

### Port Already in Use

```bash
lsof -i :3000
# Kill the process or change PORT in .env
```

### Docker Permission Denied

```bash
sudo usermod -aG docker $USER
# Log out and back in
```

### Out of Memory

```bash
# Create swap file
fallocate -l 2G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab
```

### API Key Not Working

1. Check `.env` file has correct keys
2. Restart services: `docker-compose restart`
3. Check logs: `docker-compose logs app`

### Can't Connect to VPS

1. Check firewall rules: `ufw status`
2. Verify ports are open
3. Check service status: `docker-compose ps`

## Getting API Keys

### OpenAI
1. Visit https://platform.openai.com/api-keys
2. Create new secret key
3. Copy to `.env` as `OPENAI_API_KEY`

### Anthropic
1. Visit https://console.anthropic.com/settings/keys
2. Create new API key
3. Copy to `.env` as `ANTHROPIC_API_KEY`

### Google AI
1. Visit https://makersuite.google.com/app/apikey
2. Create API key
3. Copy to `.env` as `GOOGLE_AI_API_KEY`

## Next Steps

- Read [API Documentation](docs/API.md) for usage details
- Review [Architecture Guide](docs/ARCHITECTURE.md) to understand the system
- Check [VPS Deployment Guide](docs/VPS-DEPLOYMENT.md) for advanced deployment
- See [VPN Setup Guide](docs/VPN-SETUP.md) for VPN configuration

## Support

- Issues: https://github.com/yourusername/vps-ai-proxy-expert/issues
- Discussions: https://github.com/yourusername/vps-ai-proxy-expert/discussions

## Security Note

- Never commit `.env` file to git
- Use strong JWT secrets in production
- Keep API keys secure
- Enable HTTPS in production
- Regular security updates: `apt-get update && apt-get upgrade`
