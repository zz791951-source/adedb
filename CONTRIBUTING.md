# Contributing to VPS AI Proxy Expert

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## Development Setup

1. **Fork and Clone**
   ```bash
   git clone https://github.com/yourusername/vps-ai-proxy-expert.git
   cd vps-ai-proxy-expert
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment**
   ```bash
   cp .env.example .env
   # Edit .env with your API keys
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```

## Code Style

- Use TypeScript strict mode
- Follow ESLint rules
- Format code with Prettier
- Write descriptive commit messages

### Running Linters

```bash
npm run lint
npm run format
```

## Adding New AI Providers

1. Create provider class in `src/services/aiProviders/`
2. Implement the `AIProvider` interface
3. Add provider to `factory.ts`
4. Update documentation

Example:

```typescript
import { AIProvider, ChatRequest, ChatResponse } from './types';

export class NewProvider implements AIProvider {
  async chat(request: ChatRequest): Promise<ChatResponse> {
    // Implementation
  }

  async validateApiKey(): Promise<boolean> {
    // Validation logic
  }
}
```

## Testing

```bash
npm test
```

Write tests for new features in `__tests__` directory.

## Pull Request Process

1. Create a feature branch
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. Make your changes and commit
   ```bash
   git add .
   git commit -m "feat: add new feature"
   ```

3. Push to your fork
   ```bash
   git push origin feature/your-feature-name
   ```

4. Open a Pull Request

### Commit Message Convention

Follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `style:` Code style changes (formatting)
- `refactor:` Code refactoring
- `test:` Adding tests
- `chore:` Maintenance tasks

## Bug Reports

When reporting bugs, include:

- Operating system and version
- Node.js version
- Steps to reproduce
- Expected vs actual behavior
- Error messages and logs

## Feature Requests

For feature requests, describe:

- Use case and motivation
- Proposed solution
- Alternative solutions considered
- Additional context

## Questions?

Open an issue with the `question` label or join our community discussions.

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
