import { Router } from 'express';
import { applyApiCors, timingSafeEqualStr } from '../../api/_security';

export const healthRouter = Router();

// API Health Check (minimal output unless authorized monitor key provided)
healthRouter.get('/api/health', (req, res) => {
  applyApiCors(req, res, 'GET, OPTIONS');

  const configuredKey = (process.env.HEALTH_CHECK_KEY || '').trim();
  const providedKey = typeof req.headers?.['x-health-key'] === 'string' ? req.headers['x-health-key'].trim() : '';
  const isAuthorizedMonitor = Boolean(configuredKey && providedKey && timingSafeEqualStr(providedKey, configuredKey));

  const payload: Record<string, unknown> = {
    status: 'ok',
    timestamp: new Date().toISOString(),
  };

  if (isAuthorizedMonitor) {
    payload.environment = process.env.NODE_ENV || 'development';
    payload.hasApiKey = Boolean(process.env.GEMINI_API_KEY);
  }

  return res.json(payload);
});
