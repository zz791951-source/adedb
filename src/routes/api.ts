import { Router } from 'express';
import { chatHandler } from '../controllers/chatController';
import { proxyHandler } from '../controllers/proxyController';

const router = Router();

router.post('/v1/chat', chatHandler);
router.post('/v1/chat/completions', chatHandler);
router.all('/v1/proxy/*', proxyHandler);

router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'VPS AI Proxy Expert API',
    version: '1.0.0',
    endpoints: {
      chat: '/api/v1/chat',
      completions: '/api/v1/chat/completions',
      proxy: '/api/v1/proxy/*',
    },
  });
});

export default router;
