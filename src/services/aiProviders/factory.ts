import { AppError } from '../../middleware/errorHandler';
import { OpenAIProvider } from './openai';
import { AnthropicProvider } from './anthropic';
import { GoogleAIProvider } from './google';
import { AIProvider } from './types';

export class AIProviderFactory {
  private static providers: Map<string, AIProvider> = new Map();

  static getProvider(providerName: string): AIProvider {
    const normalizedName = providerName.toLowerCase();

    if (this.providers.has(normalizedName)) {
      return this.providers.get(normalizedName)!;
    }

    let provider: AIProvider;

    switch (normalizedName) {
      case 'openai':
        provider = new OpenAIProvider();
        break;
      case 'anthropic':
      case 'claude':
        provider = new AnthropicProvider();
        break;
      case 'google':
      case 'gemini':
        provider = new GoogleAIProvider();
        break;
      default:
        throw new AppError(`Unsupported AI provider: ${providerName}`, 400);
    }

    this.providers.set(normalizedName, provider);
    return provider;
  }
}
