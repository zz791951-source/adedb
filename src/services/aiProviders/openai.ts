import axios, { AxiosInstance } from 'axios';
import { AIProvider, ChatRequest, ChatResponse } from './types';
import { AppError } from '../../middleware/errorHandler';
import { logger } from '../../utils/logger';

export class OpenAIProvider implements AIProvider {
  private client: AxiosInstance;
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY || '';
    
    if (!this.apiKey) {
      logger.warn('OpenAI API key not configured');
    }

    this.client = axios.create({
      baseURL: 'https://api.openai.com/v1',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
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
        throw new AppError('OpenAI API key not configured', 500);
      }

      const response = await this.client.post('/chat/completions', request);
      return response.data;
    } catch (error: any) {
      logger.error('OpenAI API error', {
        error: error.response?.data || error.message,
        status: error.response?.status,
      });

      if (error.response?.status === 401) {
        throw new AppError('Invalid OpenAI API key', 401);
      }

      if (error.response?.status === 429) {
        throw new AppError('OpenAI rate limit exceeded', 429);
      }

      throw new AppError(
        error.response?.data?.error?.message || 'OpenAI API request failed',
        error.response?.status || 500
      );
    }
  }

  async validateApiKey(): Promise<boolean> {
    try {
      await this.client.get('/models');
      return true;
    } catch {
      return false;
    }
  }
}
