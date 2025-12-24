# VPS AI Proxy Expert

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3%2B-blue)](https://www.typescriptlang.org/)

A comprehensive AI API proxy service designed for VPS deployment with VPN support, rate limiting, load balancing, and multi-provider AI API management.

## 🚀 Features

- 🤖 **Multi-AI Provider Support**: OpenAI, Anthropic, Google AI, and more
- 🔐 **Security**: API key management, authentication, and encryption
- 🌐 **VPN Integration**: Built-in support for WireGuard, OpenVPN, and V2Ray
- ⚡ **Performance**: Rate limiting, caching, and load balancing
- 🐳 **Easy Deployment**: Docker and Docker Compose ready
- 📊 **Monitoring**: Request logging and usage analytics
- 🔧 **VPS Tools**: Automated deployment scripts for AWS, DigitalOcean, Vultr

## 📋 Table of Contents

- [Quick Start](#quick-start)
- [Documentation](#documentation)
- [API Usage](#api-usage)
- [VPS Deployment](#vps-deployment)
- [VPN Configuration](#vpn-configuration)
- [Configuration](#configuration)
- [Development](#development)
- [Contributing](#contributing)
- [License](#license)

## 🏁 Quick Start

### Using Docker (Recommended)

```bash
# Clone the repository
git clone https://github.com/yourusername/vps-ai-proxy-expert.git
cd vps-ai-proxy-expert

# Configure environment
cp .env.example .env
# Edit .env with your API keys

# Start services
docker-compose up -d
```

### Using npm

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your API keys

# Start development server
npm run dev
```

### Using Makefile

```bash
# View all available commands
make help

# Quick setup
make install
make dev
```

## 📚 Documentation

- **[📖 Setup Guide](SETUP.md)** - Step-by-step installation and configuration
- **[📋 Project Summary](PROJECT-SUMMARY.md)** - Complete project overview
- **[🏗️ Architecture](docs/ARCHITECTURE.md)** - System design and components
- **[📡 API Reference](docs/API.md)** - API endpoints and usage examples
- **[☁️ VPS Deployment](docs/VPS-DEPLOYMENT.md)** - Cloud deployment guides
- **[🔐 VPN Setup](docs/VPN-SETUP.md)** - VPN configuration instructions
- **[🤝 Contributing](CONTRIBUTING.md)** - Contribution guidelines

## 🔌 API Usage

### Health Check

```bash
curl http://localhost:3000/health
```

### Chat Completion (OpenAI)

```bash
curl -X POST http://localhost:3000/api/v1/chat \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "provider": "openai",
    "model": "gpt-3.5-turbo",
    "messages": [{"role": "user", "content": "Hello!"}]
  }'
```

### Chat Completion (Anthropic Claude)

```bash
curl -X POST http://localhost:3000/api/v1/chat \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "provider": "anthropic",
    "model": "claude-3-sonnet-20240229",
    "messages": [{"role": "user", "content": "Explain AI"}]
  }'
```

### Direct Proxy

```bash
curl -X POST http://localhost:3000/api/v1/proxy/v1/chat/completions?provider=openai \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-4",
    "messages": [{"role": "user", "content": "Write a haiku"}]
  }'
```

## ☁️ VPS Deployment

### Automated Deployment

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

See [VPS Deployment Guide](docs/VPS-DEPLOYMENT.md) for detailed instructions.

## 🔐 VPN Configuration

### Setup WireGuard

```bash
sudo ./scripts/setup-wireguard.sh
```

### Add VPN Client

```bash
sudo ./scripts/add-wireguard-client.sh my-laptop
```

See [VPN Setup Guide](docs/VPN-SETUP.md) for more options.

## ⚙️ Configuration

Create a `.env` file from the example:

```bash
cp .env.example .env
```

Key configuration options:

```env
# Server
PORT=3000
NODE_ENV=production
HOST=0.0.0.0

# Security
JWT_SECRET=your-super-secret-jwt-key

# AI Provider API Keys
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxx
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxxxxxx
GOOGLE_AI_API_KEY=xxxxxxxxxxxxxxxxxxxxx

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# VPN/Proxy
PROXY_ENABLED=false
PROXY_HOST=
PROXY_PORT=
```

## 🛠️ Development

### Commands

```bash
# Install dependencies
npm install

# Start development server (hot reload)
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run tests
npm test

# Lint code
npm run lint

# Format code
npm run format
```

### Using Makefile

```bash
make install    # Install dependencies
make dev        # Start development
make build      # Build production
make test       # Run tests
make lint       # Lint code
make format     # Format code
```

### Docker Development

```bash
# Build image
make docker-build

# Start services
make docker-up

# View logs
make logs

# Stop services
make docker-down
```

## 🏗️ Project Structure

```
├── src/                        # TypeScript source code
│   ├── index.ts               # Application entry
│   ├── controllers/           # Request handlers
│   ├── middleware/            # Express middleware
│   ├── routes/                # API routes
│   ├── services/              # Business logic
│   └── utils/                 # Utilities
├── scripts/                   # Deployment scripts
├── nginx/                     # Nginx configuration
├── docs/                      # Documentation
├── examples/                  # Usage examples
└── docker-compose.yml         # Docker orchestration
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run specific test
npm test -- chatController.test.ts
```

## 🤝 Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with Express.js, TypeScript, and Docker
- Supports OpenAI, Anthropic, and Google AI APIs
- VPN integration with WireGuard, OpenVPN, and V2Ray

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/vps-ai-proxy-expert/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/vps-ai-proxy-expert/discussions)
- **Documentation**: [docs/](docs/)

## 🌟 Star History

If you find this project helpful, please consider giving it a star! ⭐

---

**Made with ❤️ for the AI community**
