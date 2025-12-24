import axios, { AxiosInstance } from 'axios';
import { AIProvider, ChatRequest, ChatResponse } from './types';
import { AppError } from '../../middleware/errorHandler';
import { logger } from '../../utils/logger';

export class GoogleAIProvider implements AIProvider {
  private client: AxiosInstance;
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.GOOGLE_AI_API_KEY || '';
    
    if (!this.apiKey) {
      logger.warn('Google AI API key not configured');
    }

    this.client = axios.create({
      baseURL: 'https://generativelanguage.googleapis.com/v1beta',
      headers: {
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
        throw new AppError('Google AI API key not configured', 500);
      }

      const contents = request.messages.map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      }));

      const googleRequest = {
        contents,
        generationConfig: {
          temperature: request.temperature,
          maxOutputTokens: request.max_tokens,
          topP: request.top_p,
        },
      };

      const response = await this.client.post(
        `/models/${request.model}:generateContent?key=${this.apiKey}`,
        googleRequest
      );

      const data = response.data;
      const candidate = data.candidates?.[0];

      return {
        id: `google-${Date.now()}`,
        object: 'chat.completion',
        created: Date.now(),
        model: request.model,
        choices: [
          {
            index: 0,
            message: {
              role: 'assistant',
              content: candidate?.content?.parts?.[0]?.text || '',
            },
            finish_reason: candidate?.finishReason?.toLowerCase() || 'stop',
          },
        ],
        usage: {
          prompt_tokens: data.usageMetadata?.promptTokenCount || 0,
          completion_tokens: data.usageMetadata?.candidatesTokenCount || 0,
          total_tokens: data.usageMetadata?.totalTokenCount || 0,
        },
      };
    } catch (error: any) {
      logger.error('Google AI API error', {
        error: error.response?.data || error.message,
        status: error.response?.status,
      });

      if (error.response?.status === 401 || error.response?.status === 403) {
        throw new AppError('Invalid Google AI API key', 401);
      }

      if (error.response?.status === 429) {
        throw new AppError('Google AI rate limit exceeded', 429);
      }

      throw new AppError(
        error.response?.data?.error?.message || 'Google AI API request failed',
        error.response?.status || 500
      );
    }
  }

  async validateApiKey(): Promise<boolean> {
    try {
      await this.client.get(`/models?key=${this.apiKey}`);
      return true;
    } catch {
      return false;
    }
  }
}
