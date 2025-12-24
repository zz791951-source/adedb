# Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Client Apps                          │
│              (Web, Mobile, CLI, API Clients)                 │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                      Nginx (Reverse Proxy)                   │
│           SSL Termination, Rate Limiting, Caching            │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                    Express.js Application                     │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Middleware Layer                                      │   │
│  │  • Authentication (JWT/API Key)                       │   │
│  │  • Rate Limiting                                      │   │
│  │  • Request Logging                                    │   │
│  │  • Error Handling                                     │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Route Layer                                           │   │
│  │  • /health - Health checks                            │   │
│  │  • /api/v1/chat - Unified chat API                    │   │
│  │  • /api/v1/proxy/* - Direct proxy                     │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Controller Layer                                      │   │
│  │  • chatController - Process chat requests             │   │
│  │  • proxyController - Handle proxy requests            │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Service Layer                                         │   │
│  │  • AIProviderFactory - Provider management            │   │
│  │  • OpenAIProvider - OpenAI integration                │   │
│  │  • AnthropicProvider - Claude integration             │   │
│  │  • GoogleAIProvider - Gemini integration              │   │
│  └──────────────────────────────────────────────────────┘   │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
        ┌────────────┴────────────┐
        │                          │
        ▼                          ▼
┌───────────────┐          ┌──────────────┐
│  Redis Cache  │          │  VPN/Proxy   │
│  • Sessions   │          │  • WireGuard │
│  • Rate Limit │          │  • OpenVPN   │
│  • API Cache  │          │  • V2Ray     │
└───────────────┘          └──────────────┘
        │
        ▼
┌─────────────────────────────────────────┐
│         External AI APIs                 │
│  • OpenAI API                            │
│  • Anthropic API                         │
│  • Google AI API                         │
└─────────────────────────────────────────┘
```

## Directory Structure

```
vps-ai-proxy-expert/
├── src/
│   ├── index.ts                 # Application entry point
│   ├── controllers/             # Request handlers
│   │   ├── chatController.ts
│   │   └── proxyController.ts
│   ├── middleware/              # Express middleware
│   │   ├── auth.ts
│   │   ├── errorHandler.ts
│   │   └── rateLimit.ts
│   ├── routes/                  # API routes
│   │   ├── api.ts
│   │   └── health.ts
│   ├── services/                # Business logic
│   │   └── aiProviders/
│   │       ├── factory.ts
│   │       ├── openai.ts
│   │       ├── anthropic.ts
│   │       ├── google.ts
│   │       └── types.ts
│   └── utils/                   # Utilities
│       └── logger.ts
├── scripts/                     # Deployment scripts
│   ├── setup-wireguard.sh
│   ├── add-wireguard-client.sh
│   ├── deploy-aws.sh
│   ├── deploy-digitalocean.sh
│   └── deploy-vultr.sh
├── nginx/                       # Nginx configuration
│   └── nginx.conf
├── docs/                        # Documentation
│   ├── API.md
│   ├── VPS-DEPLOYMENT.md
│   ├── VPN-SETUP.md
│   └── ARCHITECTURE.md
├── examples/                    # Usage examples
│   ├── client-example.ts
│   └── curl-examples.sh
├── docker-compose.yml           # Docker orchestration
├── Dockerfile                   # Container image
├── package.json                 # Dependencies
├── tsconfig.json                # TypeScript config
└── .env.example                 # Environment template
```

## Component Details

### 1. Express Application (src/index.ts)

Entry point that:
- Initializes Express server
- Configures middleware
- Sets up routes
- Handles graceful shutdown

### 2. Middleware Layer

**Authentication (auth.ts)**
- Validates JWT tokens or API keys
- Attaches user context to requests

**Rate Limiting (rateLimit.ts)**
- Prevents API abuse
- Configurable per-IP limits

**Error Handling (errorHandler.ts)**
- Centralized error processing
- Consistent error responses
- Logging integration

### 3. Controllers

**Chat Controller**
- Normalizes requests across providers
- Handles unified chat endpoint
- Manages streaming responses

**Proxy Controller**
- Direct passthrough to AI APIs
- Handles custom headers
- Manages proxy configuration

### 4. AI Provider Services

**Factory Pattern**
- Singleton provider instances
- Dynamic provider selection
- Easy extensibility

**Provider Implementations**
- OpenAI: GPT-3.5, GPT-4
- Anthropic: Claude 3
- Google: Gemini Pro

Each provider:
- Implements common interface
- Handles API-specific formatting
- Manages authentication
- Provides error handling

### 5. Infrastructure

**Docker Compose Stack**
- Application container
- Redis for caching
- Nginx for reverse proxy

**VPN Integration**
- WireGuard for secure connections
- OpenVPN as alternative
- V2Ray for censorship circumvention

## Data Flow

### Standard Chat Request

```
1. Client → Nginx (SSL termination)
2. Nginx → Express (rate limiting)
3. Express → Auth Middleware (validate token)
4. Auth → Rate Limiter (check limits)
5. Rate Limiter → Chat Controller
6. Chat Controller → AI Provider Factory
7. Factory → Specific Provider (OpenAI/Anthropic/Google)
8. Provider → External AI API (via VPN if configured)
9. AI API → Provider (response)
10. Provider → Controller (normalized response)
11. Controller → Client (JSON response)
```

### Direct Proxy Request

```
1. Client → Nginx
2. Nginx → Express
3. Express → Auth & Rate Limit
4. Middleware → Proxy Controller
5. Proxy Controller → External AI API (with headers)
6. AI API → Proxy Controller (raw response)
7. Proxy Controller → Client (passthrough)
```

## Security Layers

1. **Transport Security**: SSL/TLS via Nginx
2. **Authentication**: JWT or API key validation
3. **Rate Limiting**: Per-IP request throttling
4. **Network Security**: VPN tunnel for outbound requests
5. **Input Validation**: Request sanitization
6. **Error Masking**: No sensitive data in responses

## Scalability

### Horizontal Scaling

```yaml
# Docker Compose with multiple app instances
app:
  deploy:
    replicas: 3
```

### Load Balancing

```nginx
upstream backend {
  least_conn;
  server app1:3000;
  server app2:3000;
  server app3:3000;
}
```

### Caching Strategy

- Redis for session storage
- Nginx for static content
- Provider response caching (configurable)

## Monitoring

### Health Checks

- `/health` - Basic health status
- `/health/ready` - Readiness probe
- Docker health checks

### Logging

- Winston for structured logging
- Request/response logging
- Error tracking
- Performance metrics

### Metrics

- Request count
- Response time
- Token usage
- Provider availability

## Deployment Options

### 1. Docker Compose (Recommended)
- Single-command deployment
- All services bundled
- Easy configuration

### 2. Kubernetes
- Production-grade orchestration
- Auto-scaling
- Self-healing

### 3. Serverless
- Lambda/Cloud Functions
- Pay-per-use
- Auto-scaling

### 4. Bare Metal VPS
- Full control
- Maximum performance
- Manual management

## Technology Stack

### Backend
- **Runtime**: Node.js 20+
- **Language**: TypeScript 5.3+
- **Framework**: Express.js 4.x
- **Proxy**: Axios with proxy support

### Infrastructure
- **Container**: Docker
- **Orchestration**: Docker Compose
- **Reverse Proxy**: Nginx
- **Cache**: Redis 7+

### Security
- **VPN**: WireGuard, OpenVPN, V2Ray
- **Auth**: JWT (jsonwebtoken)
- **Encryption**: bcryptjs
- **Headers**: Helmet.js

### DevOps
- **Linting**: ESLint
- **Formatting**: Prettier
- **Testing**: Jest
- **CI/CD**: GitHub Actions (configurable)

## Performance Considerations

### Optimization Tips

1. **Connection Pooling**: Reuse HTTP connections
2. **Request Caching**: Cache identical requests
3. **Response Streaming**: Stream large responses
4. **Compression**: Gzip/Brotli compression
5. **CDN**: Use CDN for static assets

### Resource Requirements

**Minimum**
- 1 CPU core
- 1GB RAM
- 20GB storage
- 100Mbps network

**Recommended**
- 2 CPU cores
- 2GB RAM
- 50GB storage
- 1Gbps network

**High Traffic**
- 4+ CPU cores
- 8GB RAM
- 100GB storage
- 10Gbps network

## Future Enhancements

1. **Additional Providers**: Cohere, Hugging Face, etc.
2. **Advanced Caching**: Semantic caching
3. **Load Balancing**: Multi-region deployment
4. **Analytics Dashboard**: Usage visualization
5. **Billing System**: Usage-based pricing
6. **Plugin System**: Custom provider plugins
7. **WebSocket Support**: Real-time streaming
8. **GraphQL API**: Alternative API format
