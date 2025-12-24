import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';
import { AIProviderFactory } from '../services/aiProviders/factory';

export const chatHandler = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { provider = 'openai', model, messages, ...options } = req.body;

    if (!messages || !Array.isArray(messages)) {
      throw new AppError('Messages array is required', 400);
    }

    if (!model) {
      throw new AppError('Model is required', 400);
    }

    logger.info('Processing chat request', {
      provider,
      model,
      userId: req.user?.id,
    });

    const aiProvider = AIProviderFactory.getProvider(provider);
    const response = await aiProvider.chat({
      model,
      messages,
      ...options,
    });

    logger.info('Chat request completed', {
      provider,
      model,
      userId: req.user?.id,
      tokensUsed: response.usage?.total_tokens,
    });

    res.json({
      success: true,
      data: response,
    });
  } catch (error) {
    next(error);
  }
};
