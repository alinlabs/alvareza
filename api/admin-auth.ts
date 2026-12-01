import {
  applyApiCors,
  checkRateLimit,
  getAdminCookieSignature,
  isAdminAuthConfigured,
  isRequestAdminAuthenticated,
  timingSafeEqualStr,
  verifyRequestOriginOrReferer,
} from './_security';

export default async function handler(req: any, res: any) {
  applyApiCors(req, res, 'GET, POST, DELETE, OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'GET') {
    return res.status(200).json({
      authenticated: isAdminAuthConfigured() ? isRequestAdminAuthenticated(req) : true,
      authConfigured: isAdminAuthConfigured(),
    });
  }

  if (req.method === 'DELETE') {
    if (!verifyRequestOriginOrReferer(req)) {
      return res.status(403).json({ success: false, error: 'Origin tidak diizinkan.' });
    }
    const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
    const secureFlag = isProd ? '; Secure' : '';
    res.setHeader('Set-Cookie', `dp_admin=; Path=/; HttpOnly${secureFlag}; SameSite=Strict; Max-Age=0`);
    return res.status(200).json({ success: true });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed' });
  }

  if (!verifyRequestOriginOrReferer(req)) {
    return res.status(403).json({ success: false, error: 'Origin tidak diizinkan.' });
  }

  const rl = await checkRateLimit(req, 'admin-auth', 10, 900);
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfter));
    return res.status(429).json({
      success: false,
      error: 'Terlalu banyak percobaan login. Silakan coba lagi nanti.',
      retryAfter: rl.retryAfter,
    });
  }

  const configuredToken = (process.env.ADMIN_TOKEN || '').trim();
  if (!configuredToken) {
    return res.status(503).json({
      success: false,
      error: 'ADMIN_TOKEN belum dikonfigurasi pada server.',
    });
  }

  const { token } = req.body || {};
  if (!token || typeof token !== 'string' || !timingSafeEqualStr(token.trim(), configuredToken)) {
    await new Promise((r) => setTimeout(r, 400));
    return res.status(401).json({ success: false, error: 'Token admin tidak valid.' });
  }

  const sig = getAdminCookieSignature();
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const secureFlag = isProd ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `dp_admin=${sig}; Path=/; HttpOnly${secureFlag}; SameSite=Strict; Max-Age=604800`
  );

  return res.status(200).json({ success: true });
}
