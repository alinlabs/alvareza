import {
  GasAccountConfig,
  GasSendMode,
  GasSendHistoryItem,
  GasSendResponse,
  GasEmailPayload,
  INITIAL_6_GAS_ACCOUNTS,
} from '../types/gasSender';
import { formatEmailBodyToHtml } from '../utils/google-apps-script/generator';

const STORAGE_ACCOUNTS_KEY = 'digitalprofile_gas_accounts_v1';
const STORAGE_MODE_KEY = 'digitalprofile_gas_mode_v1';
const STORAGE_MANUAL_ID_KEY = 'digitalprofile_gas_manual_id_v1';
const STORAGE_ROTATION_INDEX_KEY = 'digitalprofile_gas_rotation_index_v1';
const STORAGE_HISTORY_KEY = 'digitalprofile_gas_sent_history_v1';

export class GasSenderService {
  /**
   * Get all 6 accounts from localStorage or initial defaults
   */
  static getAccounts(): GasAccountConfig[] {
    if (typeof window === 'undefined') return INITIAL_6_GAS_ACCOUNTS;

    try {
      const stored = localStorage.getItem(STORAGE_ACCOUNTS_KEY);
      if (!stored) {
        // Save initial defaults
        localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify(INITIAL_6_GAS_ACCOUNTS));
        return INITIAL_6_GAS_ACCOUNTS;
      }
      const parsed: GasAccountConfig[] = JSON.parse(stored);

      let needsSave = false;
      // Merge with INITIAL_6_GAS_ACCOUNTS to preserve all 6 preset email addresses
      const merged = INITIAL_6_GAS_ACCOUNTS.map((initAcc) => {
        const found = parsed.find((p) => p.email === initAcc.email || p.id === initAcc.id);
        if (found) {
          const effectiveUrl = found.webAppUrl || initAcc.webAppUrl || '';
          const wasMissingUrl = !found.webAppUrl || found.webAppUrl.trim().length === 0;
          const isActive = effectiveUrl
            ? (wasMissingUrl ? true : (found.isActive !== undefined ? found.isActive : true))
            : false;

          if (wasMissingUrl && effectiveUrl) {
            needsSave = true;
          }

          return {
            ...initAcc,
            webAppUrl: effectiveUrl,
            isActive,
            totalSent: found.totalSent || 0,
            lastSentAt: found.lastSentAt,
            status: (effectiveUrl ? (found.status && found.status !== 'needs_url' ? found.status : 'ready') : 'needs_url') as GasAccountConfig['status'],
            lastError: found.lastError,
          };
        }
        return initAcc;
      });

      if (needsSave) {
        localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify(merged));
      }

      return merged;
    } catch {
      return INITIAL_6_GAS_ACCOUNTS;
    }
  }

  /**
   * Save accounts to localStorage
   */
  static saveAccounts(accounts: GasAccountConfig[]): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify(accounts));
    } catch (e) {
      console.error('Failed to save GAS accounts to storage:', e);
    }
  }

  /**
   * Update Web App URL for a specific account
   */
  static updateAccountUrl(id: string, url: string): GasAccountConfig[] {
    const cleanUrl = url.trim();
    const accounts = this.getAccounts();
    const updated = accounts.map((acc) => {
      if (acc.id === id) {
        return {
          ...acc,
          webAppUrl: cleanUrl,
          status: cleanUrl ? ('ready' as const) : ('needs_url' as const),
          lastError: undefined,
        };
      }
      return acc;
    });
    this.saveAccounts(updated);
    return updated;
  }

  /**
   * Get current send mode (rotate vs manual)
   */
  static getSendMode(): GasSendMode {
    if (typeof window === 'undefined') return 'rotate';
    try {
      const mode = localStorage.getItem(STORAGE_MODE_KEY);
      return mode === 'manual' ? 'manual' : 'rotate';
    } catch {
      return 'rotate';
    }
  }

  /**
   * Set send mode
   */
  static setSendMode(mode: GasSendMode): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_MODE_KEY, mode);
  }

  /**
   * Get selected manual account ID
   */
  static getManualAccountId(): string {
    if (typeof window === 'undefined') return 'halo';
    return localStorage.getItem(STORAGE_MANUAL_ID_KEY) || 'halo';
  }

  /**
   * Set selected manual account ID
   */
  static setManualAccountId(id: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_MANUAL_ID_KEY, id);
  }

  /**
   * Get current rotation index
   */
  static getRotationIndex(): number {
    if (typeof window === 'undefined') return 0;
    try {
      const idx = parseInt(localStorage.getItem(STORAGE_ROTATION_INDEX_KEY) || '0', 10);
      return isNaN(idx) ? 0 : idx;
    } catch {
      return 0;
    }
  }

  /**
   * Advance rotation index to next active configured account
   */
  static advanceRotationIndex(currentIndex: number, totalAccounts: number): void {
    if (typeof window === 'undefined') return;
    const nextIdx = (currentIndex + 1) % Math.max(1, totalAccounts);
    localStorage.setItem(STORAGE_ROTATION_INDEX_KEY, nextIdx.toString());
  }

  /**
   * Get accurate total sent count for an account (combining totalSent with actual history records)
   */
  static getAccountSentCount(account: GasAccountConfig, history?: GasSendHistoryItem[]): number {
    const items = history || this.getHistory();
    const historyCount = items.filter(
      (h) =>
        h.status === 'success' &&
        (h.senderAccountId === account.id ||
          (h.senderEmail && h.senderEmail.toLowerCase() === account.email.toLowerCase()))
    ).length;
    return Math.max(account.totalSent || 0, historyCount);
  }

  /**
   * Resolve which account should be used for sending next.
   * Ensures intelligent load balancing: Always prioritizes equalizing accounts that have sent fewer emails,
   * and once balanced, rotates sequentially in order (halo -> work -> career -> business -> studio -> alinlabs).
   */
  static getNextSenderAccount(): {
    account: GasAccountConfig;
    index: number;
    mode: GasSendMode;
    totalConfigured: number;
  } | null {
    const accounts = this.getAccounts();
    const mode = this.getSendMode();
    const configuredAccounts = accounts.filter(
      (a) => a.isActive && a.webAppUrl && a.webAppUrl.trim().length > 10
    );

    if (configuredAccounts.length === 0) {
      // Return the first account even if unconfigured, with status needs_url
      return {
        account: accounts[0],
        index: 0,
        mode,
        totalConfigured: 0,
      };
    }

    if (mode === 'manual') {
      const manualId = this.getManualAccountId();
      const matched = configuredAccounts.find((a) => a.id === manualId) || configuredAccounts[0];
      const idx = accounts.findIndex((a) => a.id === matched.id);
      return {
        account: matched,
        index: idx >= 0 ? idx : 0,
        mode,
        totalConfigured: configuredAccounts.length,
      };
    }

    // ROTATE MODE: Intelligent Load-Balancing & Equalization Engine
    const history = this.getHistory();

    const accountStats = configuredAccounts.map((acc) => {
      const sentCount = this.getAccountSentCount(acc, history);
      const originalIndex = accounts.findIndex((a) => a.id === acc.id);

      // Determine latest sent timestamp from account or history
      let lastSentTs = acc.lastSentAt ? new Date(acc.lastSentAt).getTime() : 0;
      if (!lastSentTs) {
        const lastHist = history.find(
          (h) =>
            h.status === 'success' &&
            (h.senderAccountId === acc.id ||
              (h.senderEmail && h.senderEmail.toLowerCase() === acc.email.toLowerCase()))
        );
        if (lastHist && lastHist.timestamp) {
          lastSentTs = new Date(lastHist.timestamp).getTime();
        }
      }

      return {
        account: acc,
        index: originalIndex >= 0 ? originalIndex : 0,
        sentCount,
        lastSentTs: isNaN(lastSentTs) ? 0 : lastSentTs,
      };
    });

    const maxSent = Math.max(...accountStats.map((s) => s.sentCount));
    const minSent = Math.min(...accountStats.map((s) => s.sentCount));

    // Case 1: Imbalance detected (minSent < maxSent)
    // Always prioritize equalizing the accounts with the lowest sent count first
    if (minSent < maxSent) {
      const leastSentAccounts = accountStats.filter((s) => s.sentCount === minSent);

      // Sort by:
      // 1. Least recently used (earliest timestamp first; 0 / never sent comes first)
      // 2. Default list order (halo -> work -> career -> business -> studio -> alinlabs)
      leastSentAccounts.sort((a, b) => {
        if (a.lastSentTs !== b.lastSentTs) {
          return a.lastSentTs - b.lastSentTs;
        }
        return a.index - b.index;
      });

      const chosen = leastSentAccounts[0];
      return {
        account: chosen.account,
        index: chosen.index,
        mode,
        totalConfigured: configuredAccounts.length,
      };
    }

    // Case 2: Balanced state (minSent === maxSent)
    // Rotate sequentially from top to bottom based on least recently sent (earliest timestamp)
    accountStats.sort((a, b) => {
      if (a.lastSentTs !== b.lastSentTs) {
        return a.lastSentTs - b.lastSentTs;
      }
      return a.index - b.index;
    });

    const chosen = accountStats[0];
    return {
      account: chosen.account,
      index: chosen.index,
      mode,
      totalConfigured: configuredAccounts.length,
    };
  }

  private static readonly GAS_URL_REGEX =
    /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{40,}\/exec$/;
  private static readonly EMAIL_REGEX =
    /^[^\s@<>(),;:"\\]+@[^\s@<>(),;:"\\]+\.[A-Za-z]{2,}$/;
  private static readonly MAX_PAYLOAD_BYTES = 3_950_000;
  private static readonly MAX_ATTACHMENTS = 10;
  private static readonly MAX_SINGLE_ATTACHMENT_BYTES = 2_000_000;
  private static readonly ALLOWED_MIME_TYPES = new Set([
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

  /**
   * Test connection to a GAS Web App URL
   */
  static async testConnection(webAppUrl: string): Promise<{ success: boolean; message: string }> {
    const cleanUrl = (webAppUrl || '').trim();
    if (!cleanUrl || !this.GAS_URL_REGEX.test(cleanUrl)) {
      return {
        success: false,
        message: 'URL Google Apps Script tidak valid. Format wajib https://script.google.com/macros/s/.../exec',
      };
    }

    try {
      // Try through backend proxy first to bypass browser CORS and get verifiable JSON response
      const res = await fetch('/api/test-gas-account', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ webAppUrl: cleanUrl }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json();
        if (res.ok && data.success) {
          return {
            success: true,
            message: data.message || 'Koneksi ke Google Apps Script berhasil terverifikasi!',
          };
        }
        return {
          success: false,
          message: data.error || `Gagal menguji koneksi (HTTP ${res.status}).`,
        };
      }

      // Only fallback when proxy endpoint itself is missing (static hosting 404)
      if (res.status === 404) {
        await fetch(cleanUrl, {
          method: 'GET',
          mode: 'no-cors',
        });
        return {
          success: true,
          message: 'Endpoint dijangkau browser via mode no-cors (respons tidak dapat dibaca/diverifikasi).',
        };
      }

      return {
        success: false,
        message: `Proxy API mengembalikan status HTTP ${res.status}.`,
      };
    } catch (err: any) {
      return {
        success: false,
        message: `Gagal menghubungi GAS: ${err?.message || 'Pastikan Web App disetel ke "Anyone"'}`,
      };
    }
  }

  /**
   * Send Email using Google Apps Script (via Backend Proxy to avoid CORS + redirect issues)
   */
  static async sendEmail(
    payload: GasEmailPayload,
    account: GasAccountConfig,
    options?: { autoAdvanceRotation?: boolean }
  ): Promise<GasSendResponse> {
    const targetGasUrl = (payload.gasUrl || account.webAppUrl || '').trim();

    if (!targetGasUrl || !this.GAS_URL_REGEX.test(targetGasUrl)) {
      return {
        success: false,
        error: `URL Google Apps Script untuk email ${account.email} tidak valid atau belum dikonfigurasi.`,
        accountId: account.id,
        senderEmail: account.email,
      };
    }

    const plainBody = (payload.body || payload.bodyText || payload.bodyHtml || '').trim();
    const formattedHtml = (payload.bodyHtml && typeof payload.bodyHtml === 'string' && payload.bodyHtml.trim().length > 0)
      ? payload.bodyHtml.trim()
      : formatEmailBodyToHtml(plainBody);

    const cleanSubject = (payload.subject || 'Lamaran Pekerjaan - Alvareza Hilka Pratama')
      .replace(/[\r\n\0]+/g, ' ')
      .trim()
      .slice(0, 200);
    const senderName = (payload.senderName && payload.senderName !== 'Lamaran Kerja Alvareza')
      ? payload.senderName.replace(/[\r\n\0]+/g, ' ').trim().slice(0, 100)
      : 'Alvareza Hilka Pratama';

    const validateList = (raw: string | undefined, required: boolean): { ok: boolean; joined: string; error?: string } => {
      const parts = (raw || '')
        .split(/[,;]+/)
        .map((e) => e.trim())
        .filter(Boolean);
      if (required && parts.length === 0) {
        return { ok: false, joined: '', error: 'Alamat email tujuan penerima (HRD) wajib diisi.' };
      }
      if (parts.length > 10) {
        return { ok: false, joined: '', error: 'Jumlah email penerima melebihi batas maksimal (10).' };
      }
      for (const addr of parts) {
        if (addr.length > 254 || !this.EMAIL_REGEX.test(addr)) {
          return { ok: false, joined: '', error: `Format alamat email tidak valid: ${addr}` };
        }
      }
      return { ok: true, joined: parts.join(', ') };
    };

    const targetCheck = validateList(payload.targetEmail, true);
    if (!targetCheck.ok) {
      return { success: false, error: targetCheck.error, accountId: account.id, senderEmail: account.email };
    }
    const ccCheck = validateList(payload.cc, false);
    if (!ccCheck.ok) {
      return { success: false, error: ccCheck.error, accountId: account.id, senderEmail: account.email };
    }
    const bccCheck = validateList(payload.bcc, false);
    if (!bccCheck.ok) {
      return { success: false, error: bccCheck.error, accountId: account.id, senderEmail: account.email };
    }

    const cleanTargetEmail = targetCheck.joined;
    const cleanCc = ccCheck.joined;
    const cleanBcc = bccCheck.joined;

    const rawAttachments = payload.attachments || [];
    if (rawAttachments.length > this.MAX_ATTACHMENTS) {
      return {
        success: false,
        error: `Jumlah lampiran (${rawAttachments.length}) melebihi batas maksimal ${this.MAX_ATTACHMENTS} file.`,
        accountId: account.id,
        senderEmail: account.email,
      };
    }

    for (const att of rawAttachments) {
      const mime = (att.mimeType || 'application/pdf').toLowerCase().trim();
      if (!this.ALLOWED_MIME_TYPES.has(mime)) {
        return {
          success: false,
          error: `Tipe lampiran "${att.filename}" (${mime}) tidak diizinkan.`,
          accountId: account.id,
          senderEmail: account.email,
        };
      }
      const cleanB64 = (att.base64 || '').replace(/^data:[^;]+;base64,/, '').replace(/\s+/g, '');
      const decodedBytes = Math.floor((cleanB64.length * 3) / 4);
      if (decodedBytes > this.MAX_SINGLE_ATTACHMENT_BYTES) {
        return {
          success: false,
          error: `Ukuran lampiran "${att.filename}" melebihi batas 2 MB. Aktifkan mode kompresi atau kurangi lampiran.`,
          accountId: account.id,
          senderEmail: account.email,
        };
      }
    }

    const proxyBodyString = JSON.stringify({
      gasUrl: targetGasUrl,
      targetEmail: cleanTargetEmail,
      subject: cleanSubject,
      body: plainBody,
      bodyText: plainBody,
      bodyHtml: formattedHtml,
      senderName,
      cc: cleanCc,
      bcc: cleanBcc,
      attachments: rawAttachments,
      accountId: account.id,
      senderEmail: account.email,
    });

    if (new Blob([proxyBodyString]).size > this.MAX_PAYLOAD_BYTES) {
      return {
        success: false,
        error: 'Total ukuran email dan seluruh lampiran melebihi batas server 4 MB. Aktifkan opsi kompresi atau kurangi jumlah lampiran.',
        accountId: account.id,
        senderEmail: account.email,
      };
    }

    let sendSucceeded = false;
    let isUnverifiedFallback = false;
    let successMessage = '';
    let lastErrorMessage = '';
    let canFallbackToDirect = false;

    // STRATEGY 1: Send through Backend Proxy (/api/send-email-gas)
    try {
      const response = await fetch('/api/send-email-gas', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
        },
        body: proxyBodyString,
      });

      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const responseData = await response.json();
        if (response.ok && responseData && responseData.success) {
          sendSucceeded = true;
          successMessage = responseData.message || `Email lamaran berhasil dikirim menggunakan akun ${account.email}!`;
        } else {
          // Real structured server rejection (400/401/403/413/429/5xx): DO NOT mask with no-cors fallback!
          lastErrorMessage = responseData?.error || responseData?.message || `Server proxy menolak permintaan (HTTP ${response.status})`;
        }
      } else if (response.status === 404 || response.status === 405) {
        // Static-only environment without /api proxy
        canFallbackToDirect = true;
      } else {
        lastErrorMessage = `Server proxy mengembalikan respons tidak valid (HTTP ${response.status}).`;
      }
    } catch (proxyErr: any) {
      // Only allow direct fallback if local proxy endpoint could not be reached
      console.warn('[GAS Sender] Proxy network error, mengecek fallback:', proxyErr?.message);
      lastErrorMessage = `Gagal menghubungi server proxy: ${proxyErr?.message || 'Koneksi terputus'}`;
      canFallbackToDirect = true;
    }

    // STRATEGY 2: Fallback Direct browser dispatch ONLY when proxy is unavailable (not on 400/401/403/413/429 errors)
    if (!sendSucceeded && canFallbackToDirect) {
      try {
        const directPayload = JSON.stringify({
          targetEmail: cleanTargetEmail,
          subject: cleanSubject,
          body: plainBody,
          bodyText: plainBody,
          bodyHtml: formattedHtml,
          senderName,
          cc: cleanCc,
          bcc: cleanBcc,
          attachments: rawAttachments,
        });

        await fetch(targetGasUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'text/plain;charset=utf-8',
          },
          body: directPayload,
          mode: 'no-cors',
        });

        sendSucceeded = true;
        isUnverifiedFallback = true;
        successMessage = `Permintaan dikirim via jalur fallback (${account.email}) — status pengiriman belum terverifikasi. Periksa folder Terkirim & kuota GAS.`;
      } catch (directErr: any) {
        console.error('[GAS Sender] Direct GAS dispatch error:', directErr);
        lastErrorMessage = lastErrorMessage || `Gagal mengirim ke Google Apps Script: ${directErr?.message || 'Koneksi gagal'}`;
      }
    }

    const effectiveAttachmentNames = payload.attachmentNames && payload.attachmentNames.length > 0
      ? payload.attachmentNames
      : (payload.attachments?.map((a) => a.filename) || []);

    if (sendSucceeded) {
      // Record history and update statistics
      this.recordSendSuccess(account.id, {
        targetEmail: payload.targetEmail,
        companyName: payload.companyName || '',
        jobTitle: payload.jobTitle || '',
        subject: cleanSubject,
        senderEmail: account.email,
        senderAccountId: account.id,
        hasAttachment: !!(payload.attachments && payload.attachments.length > 0),
        attachmentName: payload.attachments?.[0]?.filename,
        isCoverLetterActive: payload.isCoverLetterActive,
        coverLetterDate: payload.coverLetterDate,
        isCoverLetterDateAuto: payload.isCoverLetterDateAuto,
        coverLetterCity: payload.coverLetterCity,
        isCoverLetterCityActive: payload.isCoverLetterCityActive,
        coverLetterTextAlign: payload.coverLetterTextAlign,
        cvDesignPreset: payload.cvDesignPreset,
        cvContentType: payload.cvContentType,
        cvHeaderColor: payload.cvHeaderColor,
        cvTextAlign: payload.cvTextAlign,
        selectedIdentityIds: payload.selectedIdentityIds,
        isIdentityColorPrint: payload.isIdentityColorPrint,
        isIdentitySeparatePhotoPrint: payload.isIdentitySeparatePhotoPrint,
        isIdentityPhotoAsJpg: payload.isIdentityPhotoAsJpg,
        isIdentityCompressed: payload.isIdentityCompressed,
        selectedAcademicIds: payload.selectedAcademicIds,
        isColorPrint: payload.isColorPrint,
        isAcademicGrayscale: payload.isAcademicGrayscale,
        isAcademicCompressed: payload.isAcademicCompressed,
        selectedPortfolioSlideIds: payload.selectedPortfolioSlideIds,
        isPortfolioCompressed: payload.isPortfolioCompressed,
        isPortfolioGrayscale: payload.isPortfolioGrayscale,
        selectedCertIds: payload.selectedCertIds,
        isCertsCompressed: payload.isCertsCompressed,
        isCertsGrayscale: payload.isCertsGrayscale,
        selectedAwardIds: payload.selectedAwardIds,
        isAwardsCompressed: payload.isAwardsCompressed,
        isAwardsGrayscale: payload.isAwardsGrayscale,
        customAttachmentNames: payload.customAttachmentNames,
        presetKey: payload.presetKey,
        language: payload.language,
        emailBody: plainBody,
        jobDesk: payload.jobDesk,
        kualifikasi: payload.kualifikasi,
      });

      // Advance rotation if rotate mode
      if (options?.autoAdvanceRotation !== false && this.getSendMode() === 'rotate') {
        const accounts = this.getAccounts();
        const currentIdx = accounts.findIndex((a) => a.id === account.id);
        if (currentIdx >= 0) {
          this.advanceRotationIndex(currentIdx, accounts.length);
        }
      }

      return {
        success: true,
        unverified: isUnverifiedFallback || undefined,
        message: successMessage,
        senderEmail: account.email,
        accountId: account.id,
        quotaWarning: isUnverifiedFallback
          ? 'Dikirim via jalur fallback tanpa pembacaan respons server. Harap cek folder Terkirim.'
          : undefined,
      };
    }

    // Both strategies failed
    const finalError = lastErrorMessage || 'Gagal mengirim email. Periksa deployment Google Apps Script Anda.';
    this.recordSendFailure(account.id, finalError, {
      targetEmail: payload.targetEmail,
      companyName: payload.companyName || '',
      jobTitle: payload.jobTitle || '',
      subject: cleanSubject,
      senderEmail: account.email,
      senderAccountId: account.id,
      hasAttachment: !!(payload.attachments && payload.attachments.length > 0),
      attachmentName: payload.attachments?.[0]?.filename,
      attachmentNames: effectiveAttachmentNames,
      isCoverLetterActive: payload.isCoverLetterActive,
      cvDesignPreset: payload.cvDesignPreset,
      cvContentType: payload.cvContentType,
      selectedIdentityIds: payload.selectedIdentityIds,
      isIdentityColorPrint: payload.isIdentityColorPrint,
      isIdentitySeparatePhotoPrint: payload.isIdentitySeparatePhotoPrint,
      selectedAcademicIds: payload.selectedAcademicIds,
      isColorPrint: payload.isColorPrint,
      selectedPortfolioSlideIds: payload.selectedPortfolioSlideIds,
      isPortfolioCompressed: payload.isPortfolioCompressed,
      selectedCertIds: payload.selectedCertIds,
      selectedAwardIds: payload.selectedAwardIds,
      customAttachmentNames: payload.customAttachmentNames,
      presetKey: payload.presetKey,
      language: payload.language,
      emailBody: plainBody,
    });

    return {
      success: false,
      error: finalError,
      accountId: account.id,
      senderEmail: account.email,
    };
  }

  /**
   * Record a successful email transmission
   */
  static recordSendSuccess(
    accountId: string,
    details: Omit<GasSendHistoryItem, 'id' | 'timestamp' | 'status'>
  ): void {
    if (typeof window === 'undefined') return;

    const accounts = this.getAccounts();
    const updatedAccounts = accounts.map((acc) => {
      if (acc.id === accountId) {
        return {
          ...acc,
          totalSent: (acc.totalSent || 0) + 1,
          lastSentAt: new Date().toISOString(),
          status: 'ready' as const,
          lastError: undefined,
        };
      }
      return acc;
    });
    this.saveAccounts(updatedAccounts);

    // Save into history
    const historyItem: GasSendHistoryItem = {
      id: 'hist_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      timestamp: new Date().toISOString(),
      status: 'success',
      ...details,
    };
    this.addHistoryItem(historyItem);
  }

  /**
   * Record a failed email attempt
   */
  static recordSendFailure(
    accountId: string,
    errorMsg: string,
    details?: Partial<GasSendHistoryItem>
  ): void {
    if (typeof window === 'undefined') return;

    const accounts = this.getAccounts();
    const updatedAccounts = accounts.map((acc) => {
      if (acc.id === accountId) {
        return {
          ...acc,
          status: 'error' as const,
          lastError: errorMsg,
        };
      }
      return acc;
    });
    this.saveAccounts(updatedAccounts);

    if (details?.targetEmail) {
      const historyItem: GasSendHistoryItem = {
        id: 'hist_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
        timestamp: new Date().toISOString(),
        status: 'failed',
        errorMessage: errorMsg,
        targetEmail: details.targetEmail || '',
        companyName: details.companyName || '',
        jobTitle: details.jobTitle || '',
        subject: details.subject || '',
        senderEmail: details.senderEmail || '',
        senderAccountId: accountId,
        hasAttachment: !!details.hasAttachment,
        attachmentName: details.attachmentName,
        attachmentNames: details.attachmentNames,
        isCoverLetterActive: details.isCoverLetterActive,
        coverLetterDate: details.coverLetterDate,
        isCoverLetterDateAuto: details.isCoverLetterDateAuto,
        coverLetterCity: details.coverLetterCity,
        isCoverLetterCityActive: details.isCoverLetterCityActive,
        coverLetterTextAlign: details.coverLetterTextAlign,
        cvDesignPreset: details.cvDesignPreset,
        cvContentType: details.cvContentType,
        cvHeaderColor: details.cvHeaderColor,
        cvTextAlign: details.cvTextAlign,
        selectedIdentityIds: details.selectedIdentityIds,
        isIdentityColorPrint: details.isIdentityColorPrint,
        isIdentitySeparatePhotoPrint: details.isIdentitySeparatePhotoPrint,
        isIdentityPhotoAsJpg: details.isIdentityPhotoAsJpg,
        isIdentityCompressed: details.isIdentityCompressed,
        selectedAcademicIds: details.selectedAcademicIds,
        isColorPrint: details.isColorPrint,
        isAcademicGrayscale: details.isAcademicGrayscale,
        isAcademicCompressed: details.isAcademicCompressed,
        selectedPortfolioSlideIds: details.selectedPortfolioSlideIds,
        isPortfolioCompressed: details.isPortfolioCompressed,
        isPortfolioGrayscale: details.isPortfolioGrayscale,
        selectedCertIds: details.selectedCertIds,
        isCertsCompressed: details.isCertsCompressed,
        isCertsGrayscale: details.isCertsGrayscale,
        selectedAwardIds: details.selectedAwardIds,
        isAwardsCompressed: details.isAwardsCompressed,
        isAwardsGrayscale: details.isAwardsGrayscale,
        customAttachmentNames: details.customAttachmentNames,
        presetKey: details.presetKey,
        language: details.language,
        emailBody: details.emailBody,
        jobDesk: details.jobDesk,
        kualifikasi: details.kualifikasi,
      };
      this.addHistoryItem(historyItem);
    }
  }

  /**
   * Get total storage size used by history in bytes
   */
  static getHistorySizeInBytes(): number {
    if (typeof window === 'undefined') return 0;
    try {
      const stored = localStorage.getItem(STORAGE_HISTORY_KEY);
      return stored ? new Blob([stored]).size : 0;
    } catch {
      return 0;
    }
  }

  /**
   * Get sending history
   */
  static getHistory(): GasSendHistoryItem[] {
    if (typeof window === 'undefined') return [];
    try {
      const stored = localStorage.getItem(STORAGE_HISTORY_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  /**
   * Add history item
   */
  static addHistoryItem(item: GasSendHistoryItem): void {
    if (typeof window === 'undefined') return;
    try {
      const current = this.getHistory();
      const updated = [item, ...current].slice(0, 50); // keep last 50
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save history:', e);
    }
  }

  /**
   * Update single history item
   */
  static updateHistoryItem(updatedItem: GasSendHistoryItem): void {
    if (typeof window === 'undefined') return;
    try {
      const current = this.getHistory();
      const updated = current.map((item) => (item.id === updatedItem.id ? updatedItem : item));
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to update history item:', e);
    }
  }

  /**
   * Delete single history item
   */
  static deleteHistoryItem(id: string): void {
    if (typeof window === 'undefined') return;
    try {
      const current = this.getHistory();
      const updated = current.filter((item) => item.id !== id);
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to delete history item:', e);
    }
  }

  /**
   * Clear history
   */
  static clearHistory(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_HISTORY_KEY);
  }
}
