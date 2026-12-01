/**
 * Vercel Serverless Function: Hardened Proxy Send Email via Google Apps Script (GAS)
 */
import {
  MAX_JSON_BODY_BYTES,
  applyApiCors,
  checkRateLimit,
  parseAndValidateEmailList,
  resolveEffectiveGasUrl,
  sanitizeEmailHtml,
  sanitizeHeaderField,
  validateEmailAttachments,
  verifyAdminAccess,
  verifyRequestOriginOrReferer,
} from './_security';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '4mb',
    },
  },
};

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
      error: 'Permintaan ditolak: Origin atau Referer tidak termasuk daftar yang diizinkan.',
    });
  }

  const authCheck = verifyAdminAccess(req);
  if (!authCheck.ok) {
    return res.status(authCheck.status).json({ success: false, error: authCheck.error });
  }

  const contentLengthHeader = Number(req.headers?.['content-length'] || 0);
  if (contentLengthHeader > MAX_JSON_BODY_BYTES) {
    return res.status(413).json({
      success: false,
      error: 'Ukuran payload email melebihi batas maksimal 4 MB. Kurangi atau kompres lampiran PDF Anda.',
    });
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
      senderName = 'Alvareza Hilka Pratama',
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
    let finalHtml = typeof bodyHtml === 'string' ? sanitizeEmailHtml(bodyHtml.trim()) : '';
    if (!finalHtml) {
      const escaped = plainBody
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
      finalHtml = `<div style="font-family: Arial, sans-serif; font-size: 14px; line-height: 1.6; color: #1e293b;">${escaped.replace(/\n/g, '<br/>')}</div>`;
    }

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
      bodyHtml: finalHtml,
      senderName: cleanSenderName,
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

    return res.status(200).json({
      success: true,
      message: String(responseJson.message || 'Email lamaran berhasil dikirim via GAS!').slice(0, 300),
      accountId,
      senderEmail,
    });
  } catch (err: any) {
    const isTimeout = err?.name === 'AbortError';
    return res.status(isTimeout ? 504 : 502).json({
      success: false,
      error: isTimeout
        ? 'Koneksi ke Google Apps Script timeout (>25 detik). Periksa deployment GAS Anda.'
        : 'Gagal menghubungi Google Apps Script.',
    });
  }
}
