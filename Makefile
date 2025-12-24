.PHONY: help install dev build start stop restart logs clean test lint format docker-build docker-up docker-down deploy-check

help:
	@echo "VPS AI Proxy Expert - Makefile Commands"
	@echo ""
	@echo "Development:"
	@echo "  make install        - Install dependencies"
	@echo "  make dev            - Start development server"
	@echo "  make build          - Build TypeScript"
	@echo "  make start          - Start production server"
	@echo ""
	@echo "Docker:"
	@echo "  make docker-build   - Build Docker image"
	@echo "  make docker-up      - Start Docker services"
	@echo "  make docker-down    - Stop Docker services"
	@echo "  make logs           - View Docker logs"
	@echo "  make restart        - Restart Docker services"
	@echo ""
	@echo "Quality:"
	@echo "  make test           - Run tests"
	@echo "  make lint           - Run linter"
	@echo "  make format         - Format code"
	@echo ""
	@echo "Deployment:"
	@echo "  make deploy-check   - Check deployment readiness"
	@echo ""
	@echo "Cleanup:"
	@echo "  make clean          - Remove build artifacts"

install:
	npm install

dev:
	npm run dev

build:
	npm run build

start:
	npm start

test:
	npm test

lint:
	npm run lint

format:
	npm run format

docker-build:
	docker-compose build

docker-up:
	docker-compose up -d

docker-down:
	docker-compose down

stop:
	docker-compose stop

restart:
	docker-compose restart

logs:
	docker-compose logs -f

clean:
	rm -rf dist/
	rm -rf node_modules/
	rm -rf logs/

deploy-check:
	@echo "Checking deployment readiness..."
	@test -f .env || (echo "ERROR: .env file not found" && exit 1)
	@grep -q "OPENAI_API_KEY=sk-" .env || grep -q "ANTHROPIC_API_KEY=sk-" .env || grep -q "GOOGLE_AI_API_KEY=" .env || (echo "ERROR: No AI API keys configured" && exit 1)
	@grep -q "JWT_SECRET=" .env && [ "$$(grep JWT_SECRET .env | cut -d= -f2 | wc -c)" -gt 20 ] || (echo "ERROR: JWT_SECRET not set or too short" && exit 1)
	@echo "✅ Deployment checks passed!"
