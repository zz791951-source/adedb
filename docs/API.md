# API Documentation

## Authentication

All API requests require authentication using a Bearer token in the `Authorization` header:

```
Authorization: Bearer YOUR_API_KEY
```

## Endpoints

### Health Check

#### GET /health

Check if the service is running.

**Response:**
```json
{
  "success": true,
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 123.456,
  "environment": "production"
}
```

### Chat Completion

#### POST /api/v1/chat

Generate AI chat completions.

**Request Body:**
```json
{
  "provider": "openai",
  "model": "gpt-4",
  "messages": [
    {
      "role": "user",
      "content": "Hello, how are you?"
    }
  ],
  "temperature": 0.7,
  "max_tokens": 1000
}
```

**Parameters:**
- `provider` (string, required): AI provider (`openai`, `anthropic`, `google`)
- `model` (string, required): Model name
- `messages` (array, required): Array of message objects
- `temperature` (number, optional): Sampling temperature (0-2)
- `max_tokens` (number, optional): Maximum tokens to generate

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "chatcmpl-123",
    "object": "chat.completion",
    "created": 1234567890,
    "model": "gpt-4",
    "choices": [
      {
        "index": 0,
        "message": {
          "role": "assistant",
          "content": "I'm doing well, thank you!"
        },
        "finish_reason": "stop"
      }
    ],
    "usage": {
      "prompt_tokens": 10,
      "completion_tokens": 20,
      "total_tokens": 30
    }
  }
}
```

### Direct Proxy

#### ALL /api/v1/proxy/*

Proxy requests directly to AI provider APIs.

**Query Parameters:**
- `provider` (string, optional): AI provider (default: `openai`)

**Example:**
```bash
curl -X POST http://localhost:3000/api/v1/proxy/v1/chat/completions?provider=openai \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-4",
    "messages": [{"role": "user", "content": "Hello"}]
  }'
```

## Supported Providers

### OpenAI

**Models:**
- `gpt-4`
- `gpt-4-turbo-preview`
- `gpt-3.5-turbo`

**Environment Variable:** `OPENAI_API_KEY`

### Anthropic

**Models:**
- `claude-3-opus-20240229`
- `claude-3-sonnet-20240229`
- `claude-3-haiku-20240307`

**Environment Variable:** `ANTHROPIC_API_KEY`

### Google AI

**Models:**
- `gemini-pro`
- `gemini-pro-vision`

**Environment Variable:** `GOOGLE_AI_API_KEY`

## Rate Limiting

The API implements rate limiting to prevent abuse:

- **Default:** 100 requests per 15 minutes per IP
- **Headers:**
  - `X-RateLimit-Limit`: Maximum requests allowed
  - `X-RateLimit-Remaining`: Remaining requests
  - `X-RateLimit-Reset`: Time when limit resets

## Error Responses

**400 Bad Request:**
```json
{
  "success": false,
  "error": "Model is required"
}
```

**401 Unauthorized:**
```json
{
  "success": false,
  "error": "No authorization header provided"
}
```

**429 Too Many Requests:**
```json
{
  "success": false,
  "error": "Too many requests, please try again later"
}
```

**500 Internal Server Error:**
```json
{
  "success": false,
  "error": "Internal server error"
}
```
