import { Router } from 'express';
import { formatEmailBodyToHtml } from '../../src/utils/google-apps-script/generator';
import {
  MAX_JSON_BODY_BYTES,
  applyApiCors,
  checkRateLimit,
  getAdminCookieSignature,
  isAdminAuthConfigured,
  isRequestAdminAuthenticated,
  parseAndValidateEmailList,
  resolveEffectiveGasUrl,
  sanitizeEmailHtml,
  sanitizeHeaderField,
  timingSafeEqualStr,
  validateEmailAttachments,
  verifyAdminAccess,
  verifyRequestOriginOrReferer,
} from '../../api/_security';

export const gasRouter = Router();

// API: Admin cookie auth endpoint matching Vercel /api/admin-auth
gasRouter.all('/api/admin-auth', async (req, res) => {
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
    const isProd = process.env.NODE_ENV === 'production';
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
  const isProd = process.env.NODE_ENV === 'production';
  const secureFlag = isProd ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `dp_admin=${sig}; Path=/; HttpOnly${secureFlag}; SameSite=Strict; Max-Age=604800`
  );

  return res.status(200).json({ success: true });
});

gasRouter.options('/api/send-email-gas', (req, res) => {
  applyApiCors(req, res, 'POST, OPTIONS');
  return res.status(200).end();
});

// API: Proxy Send Email via Google Apps Script (GAS) Web App URL
gasRouter.post('/api/send-email-gas', async (req, res) => {
  applyApiCors(req, res, 'POST, OPTIONS');

  if (!verifyRequestOriginOrReferer(req)) {
    return res.status(403).json({
      success: false,
      error: 'Permintaan ditolak: Origin atau Referer tidak termasuk daftar yang diizinkan.',
    });
  }

  const authCheck = verifyAdminAccess(req);
  if (!authCheck.ok) {
    return res.status(authCheck.status).json({ success: false, error: authCheck.error });
  }

  const rl = await checkRateLimit(req, 'send-email', 20, 3600);
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfter));
    return res.status(429).json({
      success: false,
      error: 'Batas pengiriman sementara tercapai (rate limit). Silakan coba lagi beberapa saat lagi.',
      retryAfter: rl.retryAfter,
    });
  }

  try {
    const bodyObj = req.body || {};
    const bodyBytes = Buffer.byteLength(JSON.stringify(bodyObj), 'utf8');
    if (bodyBytes > MAX_JSON_BODY_BYTES) {
      return res.status(413).json({
        success: false,
        error: 'Total ukuran permintaan dan lampiran melebihi batas maksimal 4 MB.',
      });
    }

    const {
      gasUrl,
      targetEmail,
      subject,
      body,
      bodyText,
      bodyHtml,
      senderName,
      cc,
      bcc,
      attachments = [],
      senderEmail,
      accountId,
    } = bodyObj;

    const resolvedGas = resolveEffectiveGasUrl(accountId, gasUrl);
    if (!resolvedGas.valid) {
      return res.status(400).json({
        success: false,
        error: resolvedGas.error,
      });
    }

    const targetCheck = parseAndValidateEmailList(targetEmail, true);
    if (!targetCheck.valid) {
      return res.status(400).json({ success: false, error: targetCheck.error });
    }

    const ccCheck = parseAndValidateEmailList(cc, false);
    if (!ccCheck.valid) {
      return res.status(400).json({ success: false, error: ccCheck.error });
    }

    const bccCheck = parseAndValidateEmailList(bcc, false);
    if (!bccCheck.valid) {
      return res.status(400).json({ success: false, error: bccCheck.error });
    }

    const attCheck = validateEmailAttachments(attachments);
    if (!attCheck.valid) {
      return res.status(attCheck.status).json({ success: false, error: attCheck.error });
    }

    const plainBody = (typeof body === 'string' ? body : typeof bodyText === 'string' ? bodyText : '').trim();
    const formattedHtml = (bodyHtml && typeof bodyHtml === 'string' && bodyHtml.trim().length > 0)
      ? sanitizeEmailHtml(bodyHtml.trim())
      : formatEmailBodyToHtml(plainBody);

    const cleanSubject = sanitizeHeaderField(subject, 'Lamaran Pekerjaan', 200);
    const cleanSenderName = sanitizeHeaderField(
      senderName && senderName !== 'Lamaran Kerja Alvareza' ? senderName : 'Alvareza Hilka Pratama',
      'Alvareza Hilka Pratama',
      100
    );

    const outboundPayload: Record<string, unknown> = {
      targetEmail: targetCheck.joined,
      subject: cleanSubject,
      body: plainBody,
      bodyText: plainBody,
      bodyHtml: formattedHtml,
      senderName: cleanSenderName,
      replyTo: sanitizeHeaderField(senderEmail, 'alvareza.work@gmail.com', 254),
      cc: ccCheck.joined,
      bcc: bccCheck.joined,
      attachments: attCheck.items,
    };

    const relaySecret = (process.env.GAS_RELAY_SECRET || '').trim();
    if (relaySecret) {
      outboundPayload.secret = relaySecret;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25_000);

    let gasResponse: Response;
    try {
      gasResponse = await fetch(resolvedGas.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(outboundPayload),
        signal: controller.signal,
        redirect: 'follow',
      });
    } finally {
      clearTimeout(timeoutId);
    }

    const responseText = (await gasResponse.text()).slice(0, 2000);
    let responseJson: any;

    try {
      responseJson = JSON.parse(responseText);
    } catch {
      if (gasResponse.ok) {
        responseJson = { success: true, message: 'Email berhasil diproses oleh Google Apps Script' };
      } else {
        responseJson = {
          success: false,
          error: responseText.slice(0, 300) || `GAS mengembalikan status HTTP ${gasResponse.status}`,
        };
      }
    }

    if (!gasResponse.ok || (responseJson && responseJson.success === false)) {
      return res.status(gasResponse.status >= 400 && gasResponse.status < 600 ? gasResponse.status : 502).json({
        success: false,
        error: String(responseJson.error || responseJson.message || 'Gagal mengirim email via Google Apps Script').slice(0, 300),
        accountId,
        senderEmail,
      });
    }

    return res.json({
      success: true,
      message: String(responseJson.message || 'Email lamaran berhasil dikirim via GAS!').slice(0, 300),
      accountId,
      senderEmail,
    });
  } catch (err: any) {
    console.error('[GAS Proxy Error]:', err?.message || err);
    const isTimeout = err?.name === 'AbortError';
    return res.status(isTimeout ? 504 : 502).json({
      success: false,
      error: isTimeout
        ? 'Koneksi ke Google Apps Script timeout (>25 detik). Periksa deployment GAS Anda.'
        : 'Gagal menghubungi Google Apps Script.',
    });
  }
});

gasRouter.options('/api/test-gas-account', (req, res) => {
  applyApiCors(req, res, 'POST, OPTIONS');
  return res.status(200).end();
});

// API: Test GAS Web App Connection
gasRouter.post('/api/test-gas-account', async (req, res) => {
  applyApiCors(req, res, 'POST, OPTIONS');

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
      return res.json({
        success: true,
        message: 'Koneksi ke Google Apps Script aktif dan dapat diakses!',
        data: {
          status: data.status || 'active',
          timestamp: data.timestamp || new Date().toISOString(),
        },
      });
    }

    return res.json({
      success: false,
      error: String(data.error || `Endpoint merespons dengan status ${gasResponse.status}`).slice(0, 200),
    });
  } catch (err: any) {
    const isTimeout = err?.name === 'AbortError';
    return res.status(isTimeout ? 504 : 502).json({
      success: false,
      error: isTimeout
        ? 'Gagal menguji koneksi: Timeout (>12 detik).'
        : 'Gagal terhubung ke GAS.',
    });
  }
});
