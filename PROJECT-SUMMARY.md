# VPS AI Proxy Expert - Project Summary

## 🎯 Project Purpose

A production-ready, enterprise-grade AI API proxy service designed for deployment on VPS (Virtual Private Server) infrastructure with built-in VPN support for secure, reliable, and scalable AI API access.

## ✨ Core Features

### AI Provider Support
- **OpenAI**: GPT-4, GPT-3.5-turbo, and all OpenAI models
- **Anthropic**: Claude 3 (Opus, Sonnet, Haiku)
- **Google AI**: Gemini Pro and Vision models
- Easily extensible to add more providers

### Security & Authentication
- JWT token authentication
- API key validation
- Rate limiting per IP address
- Request/response logging
- Helmet.js security headers
- CORS protection

### VPN & Proxy Integration
- **WireGuard**: Modern, fast VPN protocol
- **OpenVPN**: Traditional VPN solution
- **V2Ray**: Advanced proxy for censorship circumvention
- Automated setup scripts
- Client configuration generators

### Infrastructure
- **Docker**: Containerized deployment
- **Docker Compose**: Multi-service orchestration
- **Nginx**: Reverse proxy with SSL/TLS
- **Redis**: Caching and rate limiting
- **Winston**: Structured logging

### VPS Deployment
- Automated deployment scripts for:
  - AWS EC2
  - DigitalOcean
  - Vultr
- Manual deployment guide
- SSL certificate automation
- Firewall configuration

## 📁 Project Structure

```
├── src/                        # TypeScript source code
│   ├── index.ts               # Application entry point
│   ├── controllers/           # Request handlers
│   ├── middleware/            # Auth, rate limiting, error handling
│   ├── routes/                # API routes
│   ├── services/              # Business logic & AI providers
│   └── utils/                 # Utilities (logger, etc.)
├── scripts/                   # Deployment & VPN setup scripts
├── nginx/                     # Nginx configuration
├── docs/                      # Comprehensive documentation
├── examples/                  # Usage examples
├── docker-compose.yml         # Service orchestration
├── Dockerfile                 # Container definition
└── package.json              # Dependencies & scripts
```

## 🚀 Quick Start

```bash
# Clone repository
git clone <repo-url>
cd vps-ai-proxy-expert

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your API keys

# Start development server
npm run dev

# Or use Docker
docker-compose up -d
```

## 📚 Documentation

- **[SETUP.md](SETUP.md)**: Quick setup guide
- **[docs/API.md](docs/API.md)**: API endpoints and usage
- **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**: System architecture
- **[docs/VPS-DEPLOYMENT.md](docs/VPS-DEPLOYMENT.md)**: VPS deployment guide
- **[docs/VPN-SETUP.md](docs/VPN-SETUP.md)**: VPN configuration guide
- **[CONTRIBUTING.md](CONTRIBUTING.md)**: Contribution guidelines

## 🔧 Technology Stack

**Backend**
- Node.js 20+
- TypeScript 5.3+
- Express.js 4.x
- Axios (HTTP client with proxy support)

**Infrastructure**
- Docker & Docker Compose
- Nginx (reverse proxy)
- Redis (caching & rate limiting)

**Security**
- Helmet.js (security headers)
- JWT (authentication)
- bcryptjs (password hashing)
- Express-rate-limit

**VPN/Proxy**
- WireGuard
- OpenVPN
- V2Ray

**Development**
- TypeScript (strict mode)
- ESLint (linting)
- Prettier (formatting)
- Jest (testing)

## 🌟 Key Capabilities

### 1. Unified Chat API
Single endpoint supporting multiple AI providers:

```bash
POST /api/v1/chat
{
  "provider": "openai|anthropic|google",
  "model": "model-name",
  "messages": [...]
}
```

### 2. Direct Proxy Mode
Passthrough to AI APIs with automatic authentication:

```bash
POST /api/v1/proxy/v1/chat/completions?provider=openai
```

### 3. Automatic VPN Setup
One command to setup WireGuard VPN:

```bash
sudo ./scripts/setup-wireguard.sh
```

### 4. Multi-Cloud Deployment
Deploy to any cloud provider:

```bash
./scripts/deploy-digitalocean.sh
./scripts/deploy-aws.sh
./scripts/deploy-vultr.sh
```

## 🎛️ Configuration

Environment variables control all aspects:

```env
# Server
PORT=3000
NODE_ENV=production

# AI Providers
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_AI_API_KEY=...

# Security
JWT_SECRET=your-secret

# VPN/Proxy
PROXY_ENABLED=true
PROXY_HOST=127.0.0.1
PROXY_PORT=1080

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Rate Limiting
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_WINDOW_MS=900000
```

## 🔒 Security Features

1. **Transport Security**: SSL/TLS via Nginx
2. **Authentication**: JWT or API key
3. **Rate Limiting**: Configurable per-IP limits
4. **VPN Tunneling**: Secure outbound connections
5. **Input Validation**: Request sanitization
6. **Error Masking**: No sensitive data exposure
7. **Security Headers**: Helmet.js protection

## 📊 Monitoring & Logging

- Structured logging with Winston
- Health check endpoints
- Request/response logging
- Error tracking
- Docker stats monitoring
- VPN connection monitoring

## 🔄 Scalability

- Horizontal scaling with Docker
- Load balancing with Nginx
- Redis caching
- Connection pooling
- Response streaming

## 🛠️ Development

```bash
# Development mode with hot reload
npm run dev

# Build for production
npm run build

# Run production build
npm start

# Linting
npm run lint

# Formatting
npm run format

# Testing
npm test
```

## 📦 Deployment Options

1. **Docker Compose** (Recommended)
   - Single command deployment
   - All services included
   - Easy management

2. **Kubernetes**
   - Production-grade orchestration
   - Auto-scaling
   - High availability

3. **Bare Metal VPS**
   - Maximum performance
   - Full control
   - Manual management

4. **Serverless**
   - AWS Lambda / Cloud Functions
   - Pay-per-use
   - Auto-scaling

## 🌍 Use Cases

1. **Personal AI Gateway**: Unified access to multiple AI providers
2. **Development Environment**: Test AI integrations locally
3. **Production API**: Serve AI features to applications
4. **Cost Optimization**: Cache responses, reduce API costs
5. **Geographic Routing**: Access AI APIs from restricted regions
6. **Load Distribution**: Distribute load across providers
7. **Monitoring & Analytics**: Track AI usage and costs

## 🎓 Learning Resources

The project demonstrates:
- TypeScript/Node.js best practices
- RESTful API design
- Docker containerization
- VPN/proxy configuration
- Cloud deployment automation
- Security hardening
- Logging & monitoring
- Error handling patterns

## 🤝 Contributing

Contributions welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## 📄 License

MIT License - see [LICENSE](LICENSE) file.

## 🆘 Support

- **Issues**: GitHub Issues
- **Questions**: GitHub Discussions
- **Security**: See SECURITY.md (if created)

## 🎉 Acknowledgments

Built with modern web technologies and best practices for production deployment.

---

**Ready to deploy your AI proxy service!** 🚀

Start with the [SETUP.md](SETUP.md) guide for step-by-step instructions.
