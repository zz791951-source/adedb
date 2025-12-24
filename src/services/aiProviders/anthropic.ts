import axios, { AxiosInstance } from 'axios';
import { AIProvider, ChatRequest, ChatResponse } from './types';
import { AppError } from '../../middleware/errorHandler';
import { logger } from '../../utils/logger';

export class AnthropicProvider implements AIProvider {
  private client: AxiosInstance;
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.ANTHROPIC_API_KEY || '';
    
    if (!this.apiKey) {
      logger.warn('Anthropic API key not configured');
    }

    this.client = axios.create({
      baseURL: 'https://api.anthropic.com/v1',
      headers: {
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json',
      },
    });

    if (process.env.PROXY_ENABLED === 'true') {
      this.client.defaults.proxy = {
        host: process.env.PROXY_HOST || 'localhost',
        port: parseInt(process.env.PROXY_PORT || '8080', 10),
        auth: process.env.PROXY_USERNAME && process.env.PROXY_PASSWORD
          ? {
              username: process.env.PROXY_USERNAME,
              password: process.env.PROXY_PASSWORD,
            }
          : undefined,
      };
    }
  }

  async chat(request: ChatRequest): Promise<ChatResponse> {
    try {
      if (!this.apiKey) {
        throw new AppError('Anthropic API key not configured', 500);
      }

      const anthropicRequest = {
        model: request.model,
        messages: request.messages,
        max_tokens: request.max_tokens || 1024,
        temperature: request.temperature,
        top_p: request.top_p,
      };

      const response = await this.client.post('/messages', anthropicRequest);
      const data = response.data;

      return {
        id: data.id,
        object: 'chat.completion',
        created: Date.now(),
        model: data.model,
        choices: [
          {
            index: 0,
            message: {
              role: 'assistant',
              content: data.content[0].text,
            },
            finish_reason: data.stop_reason,
          },
        ],
        usage: {
          prompt_tokens: data.usage?.input_tokens || 0,
          completion_tokens: data.usage?.output_tokens || 0,
          total_tokens: (data.usage?.input_tokens || 0) + (data.usage?.output_tokens || 0),
        },
      };
    } catch (error: any) {
      logger.error('Anthropic API error', {
        error: error.response?.data || error.message,
        status: error.response?.status,
      });

      if (error.response?.status === 401) {
        throw new AppError('Invalid Anthropic API key', 401);
      }

      if (error.response?.status === 429) {
        throw new AppError('Anthropic rate limit exceeded', 429);
      }

      throw new AppError(
        error.response?.data?.error?.message || 'Anthropic API request failed',
        error.response?.status || 500
      );
    }
  }

  async validateApiKey(): Promise<boolean> {
    try {
      await this.client.post('/messages', {
        model: 'claude-3-sonnet-20240229',
        messages: [{ role: 'user', content: 'test' }],
        max_tokens: 1,
      });
      return true;
    } catch {
      return false;
    }
  }
}
