import crypto from 'node:crypto';

export const GAS_URL_REGEX = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{40,}\/exec$/;
export const EMAIL_ADDRESS_REGEX = /^[^\s@<>(),;:"\\]+@[^\s@<>(),;:"\\]+\.[A-Za-z]{2,}$/;

export const MAX_JSON_BODY_BYTES = 4_000_000; // 4 MB (di bawah batas 4.5 MB Vercel Serverless)
export const MAX_ATTACHMENTS_COUNT = 10;
export const MAX_SINGLE_ATTACHMENT_RAW_BYTES = 2_000_000; // 2 MB decoded per lampiran

export const ALLOWED_ATTACHMENT_MIME_TYPES = new Set<string>([
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/zip',
  'application/x-zip-compressed',
]);

const STATIC_ALLOWED_ORIGINS = new Set<string>([
  'https://alvareza.my.id',
  'https://www.alvareza.my.id',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]);

function normalizeOrigin(raw: string | undefined | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

export function getAllowedOrigins(req?: any): Set<string> {
  const allowed = new Set<string>(STATIC_ALLOWED_ORIGINS);

  const envAppUrl = normalizeOrigin(process.env.APP_URL);
  if (envAppUrl) allowed.add(envAppUrl);

  if (process.env.VERCEL_URL) {
    const vercelOrigin = normalizeOrigin(`https://${process.env.VERCEL_URL}`);
    if (vercelOrigin) allowed.add(vercelOrigin);
  }

  if (process.env.VERCEL_BRANCH_URL) {
    const branchOrigin = normalizeOrigin(`https://${process.env.VERCEL_BRANCH_URL}`);
    if (branchOrigin) allowed.add(branchOrigin);
  }

  const hostHeader = typeof req?.headers?.host === 'string' ? req.headers.host.trim().toLowerCase() : '';
  if (hostHeader && /^[a-z0-9.-]+(:\d{1,5})?$/.test(hostHeader)) {
    const protoHeader = typeof req?.headers?.['x-forwarded-proto'] === 'string'
      ? req.headers['x-forwarded-proto'].split(',')[0].trim().toLowerCase()
      : '';
    if (protoHeader === 'http' || protoHeader === 'https') {
      allowed.add(`${protoHeader}://${hostHeader}`);
    } else {
      allowed.add(`https://${hostHeader}`);
      if (hostHeader.startsWith('localhost') || hostHeader.startsWith('127.0.0.1')) {
        allowed.add(`http://${hostHeader}`);
      }
    }
  }

  return allowed;
}

export function applyApiCors(
  req: any,
  res: any,
  methods = 'POST, OPTIONS'
): { originAllowed: boolean; origin: string | null } {
  const allowed = getAllowedOrigins(req);
  const rawOrigin = typeof req?.headers?.origin === 'string' ? req.headers.origin : '';
  const origin = normalizeOrigin(rawOrigin);

  if (origin && allowed.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  } else {
    res.setHeader('Vary', 'Origin');
  }

  res.setHeader('Access-Control-Allow-Methods', methods);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Health-Key');
  res.setHeader('Access-Control-Max-Age', '86400');

  return {
    originAllowed: Boolean(origin && allowed.has(origin)),
    origin,
  };
}

export function verifyRequestOriginOrReferer(req: any): boolean {
  const allowed = getAllowedOrigins(req);

  const rawOrigin = typeof req?.headers?.origin === 'string' ? req.headers.origin : '';
  if (rawOrigin) {
    const origin = normalizeOrigin(rawOrigin);
    return Boolean(origin && allowed.has(origin));
  }

  const rawReferer = typeof req?.headers?.referer === 'string' ? req.headers.referer : '';
  if (rawReferer) {
    const refOrigin = normalizeOrigin(rawReferer);
    return Boolean(refOrigin && allowed.has(refOrigin));
  }

  return false;
}

export function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function parseCookies(cookieHeader: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (typeof cookieHeader !== 'string' || !cookieHeader.trim()) return out;

  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx <= 0) continue;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      out[key] = val;
    }
  }
  return out;
}

export function isAdminAuthConfigured(): boolean {
  return Boolean(process.env.ADMIN_TOKEN && process.env.ADMIN_TOKEN.trim().length > 0);
}

export function getAdminCookieSignature(): string | null {
  const secret = (process.env.ADMIN_SECRET || process.env.ADMIN_TOKEN || '').trim();
  if (!secret) return null;
  return crypto.createHmac('sha256', secret).update('dp_admin_v1').digest('hex');
}

export function isRequestAdminAuthenticated(req: any): boolean {
  const expected = getAdminCookieSignature();
  if (!expected) return false;
  const cookies = parseCookies(req?.headers?.cookie);
  const token = cookies.dp_admin;
  if (!token) return false;
  return timingSafeEqualStr(token, expected);
}

export interface AdminAccessResult {
  ok: boolean;
  status?: number;
  error?: string;
}

export function verifyAdminAccess(req: any): AdminAccessResult {
  if (!isAdminAuthConfigured()) {
    return { ok: true };
  }
  if (isRequestAdminAuthenticated(req)) {
    return { ok: true };
  }
  return {
    ok: false,
    status: 401,
    error: 'Autentikasi admin diperlukan untuk mengakses endpoint ini.',
  };
}

export function getClientIp(req: any): string {
  const xff = req?.headers?.['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  if (Array.isArray(xff) && xff.length > 0) {
    return String(xff[0]).split(',')[0].trim();
  }
  const realIp = req?.headers?.['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  return req?.socket?.remoteAddress || 'anon';
}

interface MemoryRateBucket {
  count: number;
  resetAt: number;
}

const memoryRateMap = new Map<string, MemoryRateBucket>();

function pruneMemoryRateMap(now: number): void {
  if (memoryRateMap.size <= 500) return;
  for (const [k, v] of memoryRateMap.entries()) {
    if (v.resetAt <= now) {
      memoryRateMap.delete(k);
    }
  }
}

export async function checkRateLimit(
  req: any,
  scope: string,
  maxRequests: number,
  windowSeconds: number
): Promise<{ allowed: boolean; remaining: number; retryAfter: number }> {
  const ip = getClientIp(req);
  const key = `dp_rl:${scope}:${ip}`;

  const kvUrl = (process.env.KV_REST_API_URL || '').trim().replace(/\/+$/, '');
  const kvToken = (process.env.KV_REST_API_TOKEN || '').trim();

  if (kvUrl && kvToken) {
    try {
      const ac = new AbortController();
      const t = setTimeout(() => ac.abort(), 2500);
      const incrRes = await fetch(`${kvUrl}/incr/${encodeURIComponent(key)}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${kvToken}` },
        signal: ac.signal,
      });
      clearTimeout(t);
      if (incrRes.ok) {
        const data = await incrRes.json();
        const count = Number(data?.result || 1);
        if (count === 1) {
          await fetch(`${kvUrl}/expire/${encodeURIComponent(key)}/${windowSeconds}`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${kvToken}` },
          }).catch(() => {});
        }
        return {
          allowed: count <= maxRequests,
          remaining: Math.max(0, maxRequests - count),
          retryAfter: windowSeconds,
        };
      }
    } catch {
      // Fallback safely to in-memory limiter if KV is temporarily unreachable
    }
  }

  const now = Date.now();
  pruneMemoryRateMap(now);
  const existing = memoryRateMap.get(key);

  if (!existing || existing.resetAt <= now) {
    memoryRateMap.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
    return { allowed: true, remaining: maxRequests - 1, retryAfter: windowSeconds };
  }

  existing.count += 1;
  const retryAfter = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
  return {
    allowed: existing.count <= maxRequests,
    remaining: Math.max(0, maxRequests - existing.count),
    retryAfter,
  };
}

export interface GasUrlValidationResult {
  valid: boolean;
  url?: string;
  source?: 'env' | 'client';
  error?: string;
}

export function validateGasUrl(candidate: unknown): GasUrlValidationResult {
  if (!candidate || typeof candidate !== 'string') {
    return {
      valid: false,
      error: 'URL Google Apps Script tidak valid. Format wajib https://script.google.com/macros/s/.../exec',
    };
  }
  const trimmed = candidate.trim();
  if (!GAS_URL_REGEX.test(trimmed)) {
    return {
      valid: false,
      error: 'URL Google Apps Script tidak valid. Format wajib https://script.google.com/macros/s/.../exec',
    };
  }

  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol !== 'https:' ||
      parsed.hostname !== 'script.google.com' ||
      parsed.username ||
      parsed.password ||
      parsed.search ||
      parsed.hash
    ) {
      return {
        valid: false,
        error: 'URL Google Apps Script ditolak oleh validasi keamanan.',
      };
    }
    return { valid: true, url: trimmed };
  } catch {
    return {
      valid: false,
      error: 'URL Google Apps Script tidak dapat diparse.',
    };
  }
}

export function resolveEffectiveGasUrl(
  accountId?: unknown,
  clientGasUrl?: unknown
): GasUrlValidationResult {
  if (typeof accountId === 'string' && /^[a-z0-9_-]{1,32}$/i.test(accountId.trim())) {
    const envKey = `GAS_URL_${accountId.trim().toUpperCase()}`;
    const envVal = process.env[envKey];
    if (envVal) {
      const checkedEnv = validateGasUrl(envVal);
      if (checkedEnv.valid) {
        return { valid: true, url: checkedEnv.url, source: 'env' };
      }
    }
  }

  const checkedClient = validateGasUrl(clientGasUrl);
  if (!checkedClient.valid) {
    return checkedClient;
  }
  return { valid: true, url: checkedClient.url, source: 'client' };
}

export interface EmailListValidationResult {
  valid: boolean;
  list?: string[];
  joined?: string;
  error?: string;
}

export function parseAndValidateEmailList(
  raw: unknown,
  required: boolean
): EmailListValidationResult {
  if (!raw || (typeof raw === 'string' && !raw.trim())) {
    if (required) {
      return { valid: false, error: 'Alamat email tujuan penerima (HRD) wajib diisi.' };
    }
    return { valid: true, list: [], joined: '' };
  }

  const parts = String(raw)
    .split(/[,;]+/)
    .map((e) => e.trim())
    .filter(Boolean);

  if (required && parts.length === 0) {
    return { valid: false, error: 'Alamat email tujuan penerima (HRD) tidak valid.' };
  }
  if (parts.length > 10) {
    return { valid: false, error: 'Jumlah alamat email penerima melebihi batas maksimal (10).' };
  }

  for (const addr of parts) {
    if (addr.length > 254 || !EMAIL_ADDRESS_REGEX.test(addr)) {
      return { valid: false, error: `Format alamat email tidak valid: ${addr.slice(0, 60)}` };
    }
  }

  return { valid: true, list: parts, joined: parts.join(', ') };
}

export function sanitizeHeaderField(val: unknown, fallback: string, maxLen: number): string {
  if (typeof val !== 'string') return fallback;
  const cleaned = val.replace(/[\r\n\0]+/g, ' ').trim().slice(0, maxLen);
  return cleaned || fallback;
}

export function sanitizeFilename(name: unknown): string {
  const raw = typeof name === 'string' ? name : 'Lampiran.pdf';
  const base = raw.split(/[\\/]/).pop() || 'Lampiran.pdf';
  const cleaned = base.replace(/[\x00-\x1f<>:"|?*]/g, '_').replace(/^\.+/, '').trim().slice(0, 120);
  return cleaned || 'Lampiran.pdf';
}

/**
 * Strips potentially dangerous HTML elements, event handlers, and javascript:/data: URIs
 * from client-supplied email HTML before relaying to Google Apps Script.
 */
export function sanitizeEmailHtml(rawHtml: string): string {
  if (!rawHtml || typeof rawHtml !== 'string') return '';
  return rawHtml
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<(?:iframe|object|embed|applet|form|meta|link|base)\b[^>]*>(?:[\s\S]*?<\/(?:iframe|object|embed|applet|form|meta|link|base)>)?/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*(?:javascript|vbscript|data:text\/html)[^"']*\2/gi, '$1=$2#$2');
}

export interface ValidatedAttachment {
  filename: string;
  mimeType: string;
  base64: string;
}

export interface AttachmentValidationResult {
  valid: boolean;
  items?: ValidatedAttachment[];
  totalRawBytes?: number;
  status?: number;
  error?: string;
}

export function validateEmailAttachments(
  attachments: unknown
): AttachmentValidationResult {
  if (attachments === undefined || attachments === null) {
    return { valid: true, items: [], totalRawBytes: 0 };
  }
  if (!Array.isArray(attachments)) {
    return { valid: false, status: 400, error: 'Format lampiran tidak valid.' };
  }
  if (attachments.length > MAX_ATTACHMENTS_COUNT) {
    return {
      valid: false,
      status: 400,
      error: `Jumlah lampiran melebihi batas maksimal (${MAX_ATTACHMENTS_COUNT} file).`,
    };
  }

  const items: ValidatedAttachment[] = [];
  let totalRawBytes = 0;

  for (const att of attachments) {
    if (!att || typeof att !== 'object') {
      return { valid: false, status: 400, error: 'Struktur item lampiran tidak valid.' };
    }
    const rawMime = typeof att.mimeType === 'string' ? att.mimeType.trim().toLowerCase() : 'application/pdf';
    if (!ALLOWED_ATTACHMENT_MIME_TYPES.has(rawMime)) {
      return {
        valid: false,
        status: 400,
        error: `Tipe file lampiran tidak diizinkan (${rawMime}). Hanya PDF, gambar, DOCX, atau ZIP.`,
      };
    }

    const rawBase64 = typeof att.base64 === 'string'
      ? att.base64.replace(/^data:[^;]+;base64,/, '').replace(/\s+/g, '')
      : '';
    if (!rawBase64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(rawBase64)) {
      return { valid: false, status: 400, error: 'Encoding base64 lampiran tidak valid.' };
    }

    const estimatedRawBytes = Math.floor((rawBase64.length * 3) / 4);
    if (estimatedRawBytes > MAX_SINGLE_ATTACHMENT_RAW_BYTES) {
      return {
        valid: false,
        status: 413,
        error: `Ukuran file "${sanitizeFilename(att.filename)}" melebihi batas maksimal 2 MB per lampiran.`,
      };
    }
    totalRawBytes += estimatedRawBytes;

    items.push({
      filename: sanitizeFilename(att.filename),
      mimeType: rawMime,
      base64: rawBase64,
    });
  }

  return { valid: true, items, totalRawBytes };
}
