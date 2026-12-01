/**
 * ============================================================================
 * PUSAT KONFIGURASI PENAMAAN FILE (SINGLE SOURCE OF TRUTH)
 * ============================================================================
 * Standar penamaan tunggal di seluruh aplikasi (mengikuti pola "cv-opt-alvareza-in.pdf"):
 *   - 100% huruf kecil (lowercase)
 *   - Pemisah wajib tanda hubung "-" (tanpa underscore "_")
 *   - Nama pemilik ringkas hanya kata "alvareza"
 *   - Bagian lain dibuat ringkas, bersih, dan profesional
 *
 * Mencakup:
 *   1. Unduhan Gambar (.jpg) — Single & Batch
 *   2. Unduhan PDF (.pdf) — Single, Lengkap/Gabungan, Signed/ZIP, CV, Surat Lamaran,
 *      Akademik, Identitas, Foto, Portofolio, Sertifikasi, dan Penghargaan
 *   3. Unduhan Arsip (.zip) — Kumpulan JPG & Kumpulan PDF Terpisah
 *   4. Judul Dokumen Full View & Modal Pratinjau (documentTitle)
 *
 * Ubah pola/format di file INI SAJA apabila ingin menyesuaikan format nama file
 * hasil unduhan atau lampiran email di seluruh aplikasi.
 * ============================================================================
 */

export const DIRECT_DOWNLOAD_MODES = ['pdf', 'jpg', 'pdf-zip', 'jpg-zip'] as const;
export type DirectDownloadMode = (typeof DIRECT_DOWNLOAD_MODES)[number];

export const FILENAME_CONFIG = {
  // Identitas pemilik berkas (ringkas: hanya "alvareza", huruf kecil)
  identity: {
    applicantSlug: 'alvareza',
  },

  // Akhiran (suffix) mode warna, kompresi, dan paket ekspor (huruf kecil + tanda hubung "-")
  suffixes: {
    bw: '-bw',
    compressed: '-kompresi',
    signedPdf: '-signed',
    jpgZip: '-jpg',
    pdfZip: '-pdf',
  },

  // Pengaturan khusus per jenis generator PDF & lampiran
  generators: {
    cv: {
      prefix: 'cv',
      defaultPresetCode: 'opt',
    },
    coverLetter: 'surat-lamaran-alvareza.pdf',
    academicMergedBase: 'akademik-alvareza',
    academicItems: {
      skl: 's1-skl-alvareza',
      transkrip: 's1-transkrip-alvareza',
      'smk-ijazah': 'smk-ijazah-alvareza',
      'smk-transkrip': 'smk-transkrip-alvareza',
    } as Record<string, string>,
    identityPacketBase: 'identitas-alvareza',
    photoPacketBase: 'foto-alvareza',
    portfolioBase: 'portofolio-alvareza',
    certificationBase: 'sertifikasi-alvareza',
    awardsBase: 'penghargaan-alvareza',
  },

  // Judul dasar ringkas dokumen untuk Full View & Modal Pratinjau (.pdf / .jpg / .zip)
  fullViewTitles: {
    cvPrefix: 'cv',
    coverLetter: 'surat-lamaran',
    portfolio: 'portofolio',
    certification: 'sertifikasi',
    awards: 'penghargaan',
    academic: {
      all: 'akademik',
      skl: 's1-skl',
      transkrip: 's1-transkrip',
      'smk-ijazah': 'smk-ijazah',
      'smk-transkrip': 'smk-transkrip',
    } as Record<string, string>,
    identity: {
      all: 'identitas',
      ktp: 'ktp',
      npwp: 'npwp',
      'bpjs-tk': 'bpjs-tk',
      'bpjs-k': 'bpjs-k',
      kk: 'kk',
      'pas-foto-setengah-badan': 'pas-foto-setengah-badan',
      'pas-foto-4x6': 'pas-foto-4x6',
      'pas-foto-3x4': 'pas-foto-3x4',
    } as Record<string, string>,
  },
} as const;

// ----------------------------------------------------------------------------
// Helper Dasar Sanitasi Nama File (100% lowercase + pemisah "-")
// ----------------------------------------------------------------------------

export function stripFileExtension(filename: string): string {
  const raw = (filename || '').trim();
  const strippedKnown = raw.replace(/(\.(webp|jpg|jpeg|png|pdf))+$/i, '');
  if (strippedKnown !== raw) return strippedKnown;
  return raw.replace(/\.[^/.]+$/, '');
}

export function sanitizeFilenamePart(raw: string): string {
  return (raw || '')
    .trim()
    .toLowerCase()
    .replace(/alvareza[\s._-]+(hilka[\s._-]+pratama|h[\s._-]+pratama|pratama)/gi, 'alvareza')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function appendOwnerSlugIfMissing(cleanBase: string): string {
  const slug = FILENAME_CONFIG.identity.applicantSlug;
  const safeBase = sanitizeFilenamePart(cleanBase) || 'dokumen';
  const ownerPattern = new RegExp(`(^|-)${slug}(-|$)`, 'i');
  return ownerPattern.test(safeBase) ? safeBase : `${safeBase}-${slug}`;
}

// ----------------------------------------------------------------------------
// 1. FORMAT NAMA FILE FULL VIEW & EXPORT MENU (JPG / PDF / ZIP)
// ----------------------------------------------------------------------------

/**
 * Menghasilkan nama dasar bersih untuk unduhan berkas tunggal (1 item),
 * contoh: "s1-skl-alvareza", "ktp-alvareza", "cv-opt-alvareza-in", "surat-lamaran-alvareza"
 */
export function getExportSingleBaseName(params: {
  itemTitle?: string;
  itemFilename?: string;
  documentTitle: string;
}): string {
  const { itemTitle, itemFilename, documentTitle } = params;
  const cleanTitle = sanitizeFilenamePart(documentTitle);
  const rawFileStem = stripFileExtension(itemFilename || '');
  const cleanFileStem = rawFileStem && !rawFileStem.toLowerCase().startsWith('page-')
    ? sanitizeFilenamePart(rawFileStem)
    : '';
  const cleanItemTitle = sanitizeFilenamePart(itemTitle || '');

  const chosen = cleanFileStem || cleanTitle || cleanItemTitle || 'dokumen';
  return appendOwnerSlugIfMissing(chosen);
}

/**
 * Unduhan 1 Gambar Tunggal (.jpg)
 * Contoh: "npwp-alvareza.jpg" atau "npwp-alvareza-bw.jpg"
 */
export function getExportSingleJpgFilename(params: {
  itemTitle?: string;
  itemFilename?: string;
  documentTitle: string;
  isColorMode?: boolean;
}): string {
  const { isColorMode = true } = params;
  const base = getExportSingleBaseName(params);
  const bw = !isColorMode ? FILENAME_CONFIG.suffixes.bw : '';
  return `${base}${bw}.jpg`;
}

/**
 * Unduhan 1 PDF Tunggal (.pdf)
 * Contoh: "npwp-alvareza.pdf", "npwp-alvareza-bw.pdf", "cv-opt-alvareza-in.pdf"
 */
export function getExportSinglePdfFilename(params: {
  itemTitle?: string;
  itemFilename?: string;
  documentTitle: string;
  isColorMode?: boolean;
}): string {
  const { isColorMode = true } = params;
  const base = getExportSingleBaseName(params);
  const bw = !isColorMode ? FILENAME_CONFIG.suffixes.bw : '';
  return `${base}${bw}.pdf`;
}

/**
 * Nama tiap gambar saat unduh Batch Gambar (.jpg langsung ataupun di dalam JPG .zip)
 * Contoh: "01-cover.jpg", "01-cover-bw.jpg", "01-cv-opt-alvareza-in.jpg"
 */
export function getExportBatchJpgFilename(params: {
  index: number;
  itemFilename: string;
  isColorMode?: boolean;
}): string {
  const { index, itemFilename, isColorMode = true } = params;
  const order = String(index + 1).padStart(2, '0');
  const stem = sanitizeFilenamePart(stripFileExtension(itemFilename)) || `hal-${order}`;
  const bw = !isColorMode ? FILENAME_CONFIG.suffixes.bw : '';
  return `${order}-${stem}${bw}.jpg`;
}

/**
 * Nama base tiap unit PDF di dalam arsip PDF Terpisah (.zip) sebelum diberi akhiran -signed.pdf
 * Contoh input: "01-cover-bw" -> di zip menjadi "01-cover-bw-signed.pdf"
 */
export function getExportBatchPdfSourceName(params: {
  index: number;
  itemFilename: string;
  isColorMode?: boolean;
}): string {
  const { index, itemFilename, isColorMode = true } = params;
  const order = String(index + 1).padStart(2, '0');
  const stem = sanitizeFilenamePart(stripFileExtension(itemFilename)) || `dok-${order}`;
  const bw = !isColorMode ? FILENAME_CONFIG.suffixes.bw : '';
  return `${order}-${stem}${bw}.pdf`;
}

/**
 * Format nama final entry PDF unit individual bertanda tangan digital
 * Contoh: "01-cover-bw-signed.pdf"
 */
export function getSignedUnitPdfFilename(filenameOrBase: string): string {
  const cleanBase = sanitizeFilenamePart(stripFileExtension(filenameOrBase)) || 'dokumen';
  return `${cleanBase}${FILENAME_CONFIG.suffixes.signedPdf}.pdf`;
}

/**
 * Nama file arsip ZIP berisi gambar-gambar JPG terpisah (.zip)
 * Contoh: "portofolio-alvareza-jpg.zip", "akademik-alvareza-bw-jpg.zip", "cv-opt-alvareza-in-jpg.zip"
 */
export function getExportImagesZipFilename(params: {
  documentTitle: string;
  isColorMode?: boolean;
}): string {
  const { documentTitle, isColorMode = true } = params;
  const base = appendOwnerSlugIfMissing(documentTitle || 'dokumen');
  const bw = !isColorMode ? FILENAME_CONFIG.suffixes.bw : '';
  return `${base}${bw}${FILENAME_CONFIG.suffixes.jpgZip}.zip`;
}

/**
 * Nama file arsip ZIP berisi PDF terpisah bertanda tangan digital (.zip)
 * Contoh: "portofolio-alvareza-pdf.zip", "akademik-alvareza-bw-pdf.zip", "cv-opt-alvareza-in-pdf.zip"
 */
export function getExportPdfsZipFilename(params: {
  documentTitle: string;
  isColorMode?: boolean;
}): string {
  const { documentTitle, isColorMode = true } = params;
  const base = appendOwnerSlugIfMissing(documentTitle || 'dokumen');
  const bw = !isColorMode ? FILENAME_CONFIG.suffixes.bw : '';
  return `${base}${bw}${FILENAME_CONFIG.suffixes.pdfZip}.zip`;
}

/**
 * Nama file PDF Lengkap / Gabungan Multi-Halaman (.pdf)
 * Contoh: "portofolio-alvareza.pdf", "akademik-alvareza-bw.pdf", "cv-opt-alvareza-in.pdf"
 */
export function getExportFullPdfFilename(params: {
  documentTitle: string;
  isColorMode?: boolean;
}): string {
  const { documentTitle, isColorMode = true } = params;
  const base = appendOwnerSlugIfMissing(documentTitle || 'dokumen');
  const bw = !isColorMode ? FILENAME_CONFIG.suffixes.bw : '';
  return `${base}${bw}.pdf`;
}

// ----------------------------------------------------------------------------
// 2. FORMAT JUDUL DOKUMEN FULL VIEW & MODAL PRATINJAU
// ----------------------------------------------------------------------------

export function getFullViewCvTitle(
  presetCodeUpper: string,
  language: 'in' | 'en' | 'id' = 'in'
): string {
  const code =
    sanitizeFilenamePart(presetCodeUpper).slice(0, 3) ||
    FILENAME_CONFIG.generators.cv.defaultPresetCode;
  const langCode = language === 'en' ? 'en' : 'in';
  return `${FILENAME_CONFIG.fullViewTitles.cvPrefix}-${code}-${FILENAME_CONFIG.identity.applicantSlug}-${langCode}`;
}

export function getFullViewAcademicTitle(docId: string): string {
  return (
    FILENAME_CONFIG.fullViewTitles.academic[docId] ||
    FILENAME_CONFIG.fullViewTitles.academic.all
  );
}

export function getFullViewIdentityTitle(selectedIds: string[]): string {
  if (selectedIds.length === 1) {
    const id = selectedIds[0];
    if (FILENAME_CONFIG.fullViewTitles.identity[id]) {
      return FILENAME_CONFIG.fullViewTitles.identity[id];
    }
  }
  return FILENAME_CONFIG.fullViewTitles.identity.all;
}

// ----------------------------------------------------------------------------
// 3. FORMAT NAMA FILE PDF GENERATOR & LAMPIRAN EMAIL
// ----------------------------------------------------------------------------

/**
 * Format nama file CV ATS PDF:
 * Contoh: "cv-hrs-alvareza-in.pdf" atau "cv-opt-alvareza-en.pdf"
 */
export function getCvPdfFilename(params: {
  presetCode?: string;
  language?: 'in' | 'en' | 'id';
}): string {
  const code =
    sanitizeFilenamePart(
      params.presetCode || FILENAME_CONFIG.generators.cv.defaultPresetCode
    ).slice(0, 3) || FILENAME_CONFIG.generators.cv.defaultPresetCode;
  const langCode = params.language === 'en' ? 'en' : 'in';
  return `${FILENAME_CONFIG.generators.cv.prefix}-${code}-${FILENAME_CONFIG.identity.applicantSlug}-${langCode}.pdf`;
}

/**
 * Format nama file Surat Lamaran PDF:
 * Default: "surat-lamaran-alvareza.pdf"
 */
export function getCoverLetterPdfFilename(): string {
  return FILENAME_CONFIG.generators.coverLetter;
}

/**
 * Format nama file PDF Akademik satuan:
 * Contoh: "s1-skl-alvareza.pdf" / "s1-skl-alvareza-bw.pdf"
 */
export function getAcademicSinglePdfFilename(params: {
  docId: string;
  isColorPrint?: boolean;
}): string {
  const base =
    FILENAME_CONFIG.generators.academicItems[params.docId] ||
    `${sanitizeFilenamePart(params.docId)}-${FILENAME_CONFIG.identity.applicantSlug}`;
  const bw = params.isColorPrint === false ? FILENAME_CONFIG.suffixes.bw : '';
  return `${base}${bw}.pdf`;
}

/**
 * Format nama file PDF Akademik gabungan:
 * Contoh: "akademik-alvareza.pdf" / "akademik-alvareza-bw.pdf"
 */
export function getAcademicMergedPdfFilename(params: {
  isColorPrint?: boolean;
}): string {
  const bw = params.isColorPrint === false ? FILENAME_CONFIG.suffixes.bw : '';
  return `${FILENAME_CONFIG.generators.academicMergedBase}${bw}.pdf`;
}

/**
 * Format nama file PDF kartu Identitas satuan (KTP / NPWP / KK):
 * Contoh: "ktp-alvareza.pdf" / "ktp-alvareza-bw.pdf"
 */
export function getIdentitySingleCardPdfFilename(params: {
  docId: string;
  isColorPrint?: boolean;
}): string {
  const cleanId = sanitizeFilenamePart(params.docId) || 'identitas';
  const bw = params.isColorPrint === false ? FILENAME_CONFIG.suffixes.bw : '';
  return `${cleanId}-${FILENAME_CONFIG.identity.applicantSlug}${bw}.pdf`;
}

/**
 * Format nama file PDF bundel Identitas:
 * Contoh: "identitas-alvareza.pdf" / "identitas-alvareza-bw.pdf"
 */
export function getIdentityPacketPdfFilename(params: {
  isColorPrint?: boolean;
}): string {
  const bw = params.isColorPrint === false ? FILENAME_CONFIG.suffixes.bw : '';
  return `${FILENAME_CONFIG.generators.identityPacketBase}${bw}.pdf`;
}

/**
 * Format nama file Pas Foto JPG (dari generator identitas):
 * Contoh: "pas-foto-3x4-alvareza.jpg" / "pas-foto-3x4-alvareza-bw.jpg"
 */
export function getPhotoJpgFilename(params: {
  docId: string;
  isColorPrint?: boolean;
}): string {
  const cleanId = sanitizeFilenamePart(params.docId) || 'foto';
  const bw = params.isColorPrint === false ? FILENAME_CONFIG.suffixes.bw : '';
  return `${cleanId}-${FILENAME_CONFIG.identity.applicantSlug}${bw}.jpg`;
}

/**
 * Format nama file PDF bundel Pas Foto:
 * Contoh: "foto-alvareza.pdf" / "foto-alvareza-bw.pdf"
 */
export function getPhotoPacketPdfFilename(params: {
  isColorPrint?: boolean;
}): string {
  const bw = params.isColorPrint === false ? FILENAME_CONFIG.suffixes.bw : '';
  return `${FILENAME_CONFIG.generators.photoPacketBase}${bw}.pdf`;
}

/**
 * Format nama file PDF kompilasi Portofolio:
 * Contoh: "portofolio-alvareza-kompresi.pdf", "portofolio-alvareza-bw-kompresi.pdf", "portofolio-alvareza.pdf"
 */
export function getPortfolioPdfFilename(params: {
  isCompressed?: boolean;
  isColorPrint?: boolean;
}): string {
  const bw = params.isColorPrint === false ? FILENAME_CONFIG.suffixes.bw : '';
  const comp = params.isCompressed ? FILENAME_CONFIG.suffixes.compressed : '';
  return `${FILENAME_CONFIG.generators.portfolioBase}${bw}${comp}.pdf`;
}

/**
 * Format nama file PDF kompilasi Sertifikasi:
 * Contoh: "sertifikasi-alvareza-kompresi.pdf", "sertifikasi-alvareza-bw-kompresi.pdf", "sertifikasi-alvareza.pdf"
 */
export function getCertificationPdfFilename(params: {
  isCompressed?: boolean;
  isColorPrint?: boolean;
}): string {
  const bw = params.isColorPrint === false ? FILENAME_CONFIG.suffixes.bw : '';
  const comp = params.isCompressed ? FILENAME_CONFIG.suffixes.compressed : '';
  return `${FILENAME_CONFIG.generators.certificationBase}${bw}${comp}.pdf`;
}

/**
 * Format nama file PDF kompilasi Penghargaan:
 * Contoh: "penghargaan-alvareza-kompresi.pdf", "penghargaan-alvareza-bw-kompresi.pdf", "penghargaan-alvareza.pdf"
 */
export function getAwardsPdfFilename(params: {
  isCompressed?: boolean;
  isColorPrint?: boolean;
}): string {
  const bw = params.isColorPrint === false ? FILENAME_CONFIG.suffixes.bw : '';
  const comp = params.isCompressed ? FILENAME_CONFIG.suffixes.compressed : '';
  return `${FILENAME_CONFIG.generators.awardsBase}${bw}${comp}.pdf`;
}
