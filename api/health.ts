import { applyApiCors, timingSafeEqualStr } from './_security';

export default async function handler(req: any, res: any) {
  applyApiCors(req, res, 'GET, OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const configuredKey = (process.env.HEALTH_CHECK_KEY || '').trim();
  const providedKey = typeof req.headers?.['x-health-key'] === 'string' ? req.headers['x-health-key'].trim() : '';
  const isAuthorizedMonitor = Boolean(configuredKey && providedKey && timingSafeEqualStr(providedKey, configuredKey));

  const payload: Record<string, unknown> = {
    status: 'ok',
    timestamp: new Date().toISOString(),
  };

  if (isAuthorizedMonitor) {
    payload.environment = 'vercel';
  }

  return res.status(200).json(payload);
}
