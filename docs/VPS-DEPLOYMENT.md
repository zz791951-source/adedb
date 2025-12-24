# VPS Deployment Guide

This guide covers deploying the VPS AI Proxy Expert to various cloud providers.

## Prerequisites

- SSH key configured
- Cloud provider account and API credentials
- Domain name (optional, for SSL)

## Quick Deploy

### DigitalOcean

```bash
export DO_TOKEN="your_digitalocean_token"
./scripts/deploy-digitalocean.sh my-proxy nyc3 s-1vcpu-1gb
```

### AWS EC2

```bash
export AWS_ACCESS_KEY_ID="your_aws_key"
export AWS_SECRET_ACCESS_KEY="your_aws_secret"
./scripts/deploy-aws.sh my-proxy us-east-1 t3.micro my-key
```

### Vultr

```bash
export VULTR_API_KEY="your_vultr_key"
./scripts/deploy-vultr.sh my-proxy ewr vc2-1c-1gb
```

## Manual Deployment

### 1. Provision VPS

Choose your preferred provider and create a VPS with:
- **OS:** Ubuntu 22.04 LTS
- **RAM:** Minimum 1GB
- **Storage:** Minimum 20GB
- **Firewall:** Open ports 22 (SSH), 80 (HTTP), 443 (HTTPS), 3000 (API)

### 2. Connect to VPS

```bash
ssh root@your-vps-ip
```

### 3. Install Docker

```bash
apt-get update
apt-get install -y docker.io docker-compose git
systemctl enable docker
systemctl start docker
```

### 4. Clone Repository

```bash
cd /opt
git clone https://github.com/yourusername/vps-ai-proxy-expert.git
cd vps-ai-proxy-expert
```

### 5. Configure Environment

```bash
cp .env.example .env
nano .env
```

Set your API keys:
```env
JWT_SECRET=your-super-secret-jwt-key
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxx
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxxxxxx
GOOGLE_AI_API_KEY=xxxxxxxxxxxxxxxxxxxxx
```

### 6. Start Services

```bash
docker-compose up -d
```

### 7. Verify Installation

```bash
curl http://localhost:3000/health
```

## SSL Configuration

### Using Let's Encrypt (Certbot)

```bash
apt-get install -y certbot
certbot certonly --standalone -d yourdomain.com

mkdir -p nginx/ssl
cp /etc/letsencrypt/live/yourdomain.com/fullchain.pem nginx/ssl/cert.pem
cp /etc/letsencrypt/live/yourdomain.com/privkey.pem nginx/ssl/key.pem

docker-compose restart nginx
```

### Self-Signed Certificate (Development)

```bash
mkdir -p nginx/ssl
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout nginx/ssl/key.pem \
  -out nginx/ssl/cert.pem

docker-compose restart nginx
```

## Firewall Configuration

### UFW (Ubuntu)

```bash
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable
```

### iptables

```bash
iptables -A INPUT -p tcp --dport 22 -j ACCEPT
iptables -A INPUT -p tcp --dport 80 -j ACCEPT
iptables -A INPUT -p tcp --dport 443 -j ACCEPT
iptables -A INPUT -j DROP
iptables-save > /etc/iptables/rules.v4
```

## Monitoring

### View Logs

```bash
docker-compose logs -f app
```

### Check Status

```bash
docker-compose ps
```

### Resource Usage

```bash
docker stats
```

## Backup

### Database Backup

```bash
docker-compose exec redis redis-cli BGSAVE
docker cp vps-ai-proxy-redis:/data/dump.rdb ./backup/
```

### Configuration Backup

```bash
tar -czf backup-$(date +%Y%m%d).tar.gz .env nginx/ssl/
```

## Updates

```bash
cd /opt/vps-ai-proxy-expert
git pull
docker-compose build
docker-compose up -d
```

## Troubleshooting

### Port Already in Use

```bash
lsof -i :3000
kill -9 <PID>
```

### Container Won't Start

```bash
docker-compose logs app
docker-compose down
docker-compose up -d
```

### Out of Memory

Increase swap space:
```bash
fallocate -l 2G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab
```

## Performance Optimization

### Enable Redis Persistence

Edit `docker-compose.yml`:
```yaml
redis:
  command: redis-server --appendonly yes --maxmemory 256mb --maxmemory-policy allkeys-lru
```

### Nginx Caching

Add to `nginx/nginx.conf`:
```nginx
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=api_cache:10m max_size=1g inactive=60m;
proxy_cache api_cache;
proxy_cache_valid 200 5m;
```

## Security Hardening

### Disable Root Login

```bash
sed -i 's/PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config
systemctl restart sshd
```

### Fail2ban

```bash
apt-get install -y fail2ban
systemctl enable fail2ban
systemctl start fail2ban
```

### Automatic Updates

```bash
apt-get install -y unattended-upgrades
dpkg-reconfigure -plow unattended-upgrades
```
