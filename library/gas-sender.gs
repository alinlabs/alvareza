/**
 * Google Apps Script - Hardened Email Sender API
 *
 * PENGATURAN KEAMANAN WAJIB DI PROJECT GAS:
 * 1. Buka Project Settings > Script Properties.
 * 2. Tambahkan Property:
 *    - Key: RELAY_SECRET
 *    - Value: (token rahasia acak yang sama dengan env var GAS_RELAY_SECRET di server/Vercel)
 * 3. Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 * 4. Catatan: Untuk keamanan penuh, simpan Web App URL baru hanya di env server (GAS_URL_*)
 *    setelah mengganti deployment lama.
 */

var ALLOWED_MIME_TYPES = {
  'application/pdf': true,
  'image/jpeg': true,
  'image/jpg': true,
  'image/png': true,
  'image/webp': true,
  'application/msword': true,
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': true,
  'application/zip': true,
  'application/x-zip-compressed': true
};

var EMAIL_RE = /^[^\s@<>(),;:"\\]+@[^\s@<>(),;:"\\]+\.[A-Za-z]{2,}$/;

function validateAndNormalizeEmails(val) {
  if (!val) return { valid: true, joined: '' };
  var parts = String(val)
    .split(/[,;]+/)
    .map(function (item) { return item.trim(); })
    .filter(function (item) { return item.length > 0; });

  if (parts.length > 10) {
    return { valid: false, error: 'Jumlah email melebihi batas maksimal (10).' };
  }

  for (var i = 0; i < parts.length; i++) {
    if (parts[i].length > 254 || !EMAIL_RE.test(parts[i])) {
      return { valid: false, error: 'Format email tidak valid: ' + parts[i].slice(0, 60) };
    }
  }
  return { valid: true, joined: parts.join(', ') };
}

function doPost(e) {
  try {
    var payload = {};
    if (e && e.postData && e.postData.contents) {
      payload = JSON.parse(e.postData.contents);
    } else if (e && e.parameter) {
      payload = e.parameter;
    }

    // 1. Verifikasi Shared Secret jika RELAY_SECRET dikonfigurasi di Script Properties
    var expectedSecret = PropertiesService.getScriptProperties().getProperty('RELAY_SECRET');
    if (expectedSecret && String(payload.secret || '') !== String(expectedSecret)) {
      return responseJson({ success: false, error: 'unauthorized' });
    }

    // 2. Daily Quota Guard (maks 90 email/hari/akun agar menyisakan buffer aman kuota Google)
    var cache = CacheService.getScriptCache();
    var dayKey = 'gas_q_' + Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyyMMdd');
    var usedToday = Number(cache.get(dayKey) || 0);
    if (usedToday >= 90) {
      return responseJson({ success: false, error: 'quota_guard_reached' });
    }

    // 3. Validasi ketat email tujuan, CC, dan BCC
    var targetCheck = validateAndNormalizeEmails(payload.targetEmail || payload.to || payload.recipient || '');
    if (!targetCheck.valid || !targetCheck.joined) {
      return responseJson({ success: false, error: targetCheck.error || 'bad_target_email' });
    }
    var ccCheck = validateAndNormalizeEmails(payload.cc);
    if (!ccCheck.valid) {
      return responseJson({ success: false, error: ccCheck.error });
    }
    var bccCheck = validateAndNormalizeEmails(payload.bcc);
    if (!bccCheck.valid) {
      return responseJson({ success: false, error: bccCheck.error });
    }

    var subject = String(payload.subject || 'Lamaran Pekerjaan').replace(/[\r\n\0]+/g, ' ').trim().slice(0, 200);
    var senderName = String(payload.senderName || 'Alvareza Hilka Pratama').replace(/[\r\n\0]+/g, ' ').trim().slice(0, 100);

    var rawBody = payload.body || payload.bodyText || payload.text || payload.message || payload.bodyHtml || '';
    var bodyText = typeof rawBody === 'string' ? rawBody.trim() : String(rawBody || '').trim();

    var bodyHtml = payload.bodyHtml;
    if (!bodyHtml || typeof bodyHtml !== 'string' || !bodyHtml.trim()) {
      var escaped = bodyText
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      bodyHtml = escaped.replace(/\n/g, '<br/>');
    }

    // 4. Validasi jumlah, MIME, dan ukuran lampiran
    var attachments = Array.isArray(payload.attachments) ? payload.attachments : [];
    if (attachments.length > 10) {
      return responseJson({ success: false, error: 'too_many_attachments' });
    }

    var blobs = [];
    for (var i = 0; i < attachments.length; i++) {
      var att = attachments[i];
      if (!att || !att.base64) continue;
      var mime = String(att.mimeType || 'application/pdf').toLowerCase().trim();
      if (!ALLOWED_MIME_TYPES[mime]) {
        return responseJson({ success: false, error: 'disallowed_mime_type' });
      }
      var decoded = Utilities.base64Decode(String(att.base64));
      if (decoded.length > 2 * 1024 * 1024) {
        return responseJson({ success: false, error: 'attachment_too_large' });
      }
      var safeName = String(att.filename || 'Lampiran.pdf').split(/[\\/]/).pop().slice(0, 120);
      blobs.push(Utilities.newBlob(decoded, mime, safeName));
    }

    var mailOptions = {
      to: targetCheck.joined,
      subject: subject,
      body: bodyText,
      htmlBody: bodyHtml,
      name: senderName
    };

    if (ccCheck.joined) mailOptions.cc = ccCheck.joined;
    if (bccCheck.joined) mailOptions.bcc = bccCheck.joined;
    if (blobs.length > 0) mailOptions.attachments = blobs;

    MailApp.sendEmail(mailOptions);
    cache.put(dayKey, String(usedToday + 1), 86400);

    return responseJson({
      success: true,
      message: 'Email berhasil dikirim via GAS!',
      recipient: targetCheck.joined,
      subject: subject
    });
  } catch (error) {
    return responseJson({ success: false, error: 'Terjadi kesalahan GAS: ' + error.message });
  }
}

function doOptions() {
  return responseJson({});
}

// Endpoint diagnostik minimal tanpa membocorkan kuota/identitas sensitif ke publik
function doGet() {
  return responseJson({
    success: true,
    status: 'GAS Email API Active',
    timestamp: new Date().toISOString()
  });
}

function responseJson(data) {
  var output = ContentService.createTextOutput(JSON.stringify(data));
  output.setMimeType(ContentService.MimeType.JSON);
  return output;
}