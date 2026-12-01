/**
 * Vercel Serverless Function: Hardened Test GAS Connection
 */
import {
  applyApiCors,
  checkRateLimit,
  resolveEffectiveGasUrl,
  verifyAdminAccess,
  verifyRequestOriginOrReferer,
} from './_security';

export default async function handler(req: any, res: any) {
  applyApiCors(req, res, 'POST, OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed' });
  }

  if (!verifyRequestOriginOrReferer(req)) {
    return res.status(403).json({
      success: false,
      error: 'Permintaan ditolak: Origin atau Referer tidak diizinkan.',
    });
  }

  const authCheck = verifyAdminAccess(req);
  if (!authCheck.ok) {
    return res.status(authCheck.status).json({ success: false, error: authCheck.error });
  }

  const rl = await checkRateLimit(req, 'test-gas', 30, 3600);
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfter));
    return res.status(429).json({
      success: false,
      error: 'Terlalu banyak pengujian koneksi GAS. Silakan tunggu beberapa saat.',
      retryAfter: rl.retryAfter,
    });
  }

  try {
    const { webAppUrl, accountId } = req.body || {};
    const resolved = resolveEffectiveGasUrl(accountId, webAppUrl);

    if (!resolved.valid) {
      return res.status(400).json({
        success: false,
        error: resolved.error,
      });
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12_000);

    let gasResponse: Response;
    try {
      gasResponse = await fetch(resolved.url, {
        method: 'GET',
        signal: controller.signal,
        redirect: 'follow',
      });
    } finally {
      clearTimeout(timeoutId);
    }

    const text = (await gasResponse.text()).slice(0, 2000);
    let data: any;
    try {
      data = JSON.parse(text);
    } catch {
      data = { success: gasResponse.ok, statusText: text.slice(0, 100) };
    }

    if (gasResponse.ok && (data.success !== false || data.status)) {
      return res.status(200).json({
        success: true,
        message: 'Koneksi ke Google Apps Script berhasil terverifikasi aktif!',
        details: {
          status: data.status || 'active',
          timestamp: data.timestamp || new Date().toISOString(),
        },
      });
    }

    return res.status(200).json({
      success: false,
      error: String(data.error || `Endpoint merespons dengan status ${gasResponse.status}`).slice(0, 200),
    });
  } catch (err: any) {
    const isTimeout = err?.name === 'AbortError';
    return res.status(isTimeout ? 504 : 502).json({
      success: false,
      error: isTimeout
        ? 'Gagal menguji koneksi: Timeout (>12 detik).'
        : 'Gagal menguji koneksi ke endpoint Google Apps Script.',
    });
  }
}
