import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';
import axios from 'axios';

export const proxyHandler = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const targetPath = req.params[0];
    const provider = req.query.provider as string || 'openai';

    if (!targetPath) {
      throw new AppError('Target path is required', 400);
    }

    logger.info('Processing proxy request', {
      targetPath,
      provider,
      userId: req.user?.id,
    });

    let baseURL: string;
    let apiKey: string | undefined;

    switch (provider.toLowerCase()) {
      case 'openai':
        baseURL = 'https://api.openai.com';
        apiKey = process.env.OPENAI_API_KEY;
        break;
      case 'anthropic':
        baseURL = 'https://api.anthropic.com';
        apiKey = process.env.ANTHROPIC_API_KEY;
        break;
      case 'google':
        baseURL = 'https://generativelanguage.googleapis.com';
        apiKey = process.env.GOOGLE_AI_API_KEY;
        break;
      default:
        throw new AppError(`Unsupported provider: ${provider}`, 400);
    }

    if (!apiKey) {
      throw new AppError(`API key not configured for provider: ${provider}`, 500);
    }

    const proxyConfig: any = {
      method: req.method,
      url: `${baseURL}/${targetPath}`,
      headers: {
        ...req.headers,
        'Authorization': `Bearer ${apiKey}`,
        'host': undefined,
      },
      data: req.body,
      params: req.query,
    };

    if (process.env.PROXY_ENABLED === 'true') {
      proxyConfig.proxy = {
        host: process.env.PROXY_HOST,
        port: parseInt(process.env.PROXY_PORT || '8080', 10),
        auth: process.env.PROXY_USERNAME && process.env.PROXY_PASSWORD
          ? {
              username: process.env.PROXY_USERNAME,
              password: process.env.PROXY_PASSWORD,
            }
          : undefined,
      };
    }

    const response = await axios(proxyConfig);

    logger.info('Proxy request completed', {
      targetPath,
      provider,
      userId: req.user?.id,
      status: response.status,
    });

    res.status(response.status).json(response.data);
  } catch (error: any) {
    if (error.response) {
      logger.error('Proxy request failed', {
        status: error.response.status,
        data: error.response.data,
      });
      return res.status(error.response.status).json(error.response.data);
    }
    next(error);
  }
};
