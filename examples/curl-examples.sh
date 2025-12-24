#!/bin/bash

API_BASE_URL="http://localhost:3000"
API_KEY="your-api-key-here"

echo "=== VPS AI Proxy Expert - cURL Examples ==="
echo ""

echo "1. Health Check"
curl -X GET "${API_BASE_URL}/health" | jq
echo ""
echo ""

echo "2. OpenAI Chat"
curl -X POST "${API_BASE_URL}/api/v1/chat" \
  -H "Authorization: Bearer ${API_KEY}" \
  -H "Content-Type: application/json" \
  -d '{
    "provider": "openai",
    "model": "gpt-3.5-turbo",
    "messages": [
      {"role": "user", "content": "Hello! How are you?"}
    ]
  }' | jq
echo ""
echo ""

echo "3. Anthropic Claude"
curl -X POST "${API_BASE_URL}/api/v1/chat" \
  -H "Authorization: Bearer ${API_KEY}" \
  -H "Content-Type: application/json" \
  -d '{
    "provider": "anthropic",
    "model": "claude-3-sonnet-20240229",
    "messages": [
      {"role": "user", "content": "Explain AI in one sentence."}
    ],
    "max_tokens": 100
  }' | jq
echo ""
echo ""

echo "4. Google Gemini"
curl -X POST "${API_BASE_URL}/api/v1/chat" \
  -H "Authorization: Bearer ${API_KEY}" \
  -H "Content-Type: application/json" \
  -d '{
    "provider": "google",
    "model": "gemini-pro",
    "messages": [
      {"role": "user", "content": "What is 2+2?"}
    ]
  }' | jq
echo ""
echo ""

echo "5. Direct Proxy to OpenAI"
curl -X POST "${API_BASE_URL}/api/v1/proxy/v1/chat/completions?provider=openai" \
  -H "Authorization: Bearer ${API_KEY}" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-3.5-turbo",
    "messages": [
      {"role": "user", "content": "Write a haiku about code."}
    ]
  }' | jq
echo ""
echo ""

echo "6. API Info"
curl -X GET "${API_BASE_URL}/api/" \
  -H "Authorization: Bearer ${API_KEY}" | jq
echo ""
