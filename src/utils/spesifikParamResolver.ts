/**
 * Smart URL Parameter Resolver with Strict Auto-Correction & Tolerance
 * Specifically tuned for Academic (SKL, Transkrip) & Identity (KTP, KK, NPWP, BPJS-TK, BPJS-K, Foto) documents.
 */

export type ResolvedAkademikDoc = 'all' | 'skl' | 'transkrip' | 'smk-ijazah' | 'smk-transkrip' | null;
export type AcademicViewSelection = 'all' | 'skl' | 'transkrip' | 'smk-ijazah' | 'smk-transkrip';
export type ResolvedIdentitasDoc = 'ktp' | 'npwp' | 'bpjs-tk' | 'bpjs-k' | 'kk' | 'foto' | null;
export type ResolvedPhotoSize = '3x4' | '4x6' | 'setengah-badan' | null;

/**
 * Resolves active academic document strictly from the direct link/URL with smart tolerance & auto-correction.
 */
export function resolveAcademicDocFromUrl(): AcademicViewSelection {
  if (typeof window === 'undefined') return 'all';
  const pathname = window.location.pathname.replace(/^\/+/, '').trim().toLowerCase();
  const params = new URLSearchParams(window.location.search);

  const spesifikVal = params.get('spec') || params.get('spesifik') || params.get('spesifikasi');
  if (spesifikVal) {
    const resolved = resolveAkademikSpesifik(spesifikVal);
    if (resolved) {
      return resolved;
    }
  }

  const docVal = params.get('doc') || params.get('type') || params.get('id') || params.get('p');
  if (docVal) {
    const resolved = resolveAkademikSpesifik(docVal);
    if (resolved) {
      return resolved;
    }
  }

  if (pathname.includes('smk') && (pathname.includes('transkrip') || pathname.includes('trk'))) {
    return 'smk-transkrip';
  }
  if (pathname.includes('smk') || pathname.includes('ijazah')) {
    return 'smk-ijazah';
  }
  if (pathname.includes('transkrip') || pathname.includes('trk')) {
    return 'transkrip';
  }
  if (pathname.includes('skl')) {
    return 'skl';
  }

  return 'all';
}

/**
 * Safely decodes and normalizes raw query parameter values.
 */
export function cleanRawParam(raw: string | null | undefined): string {
  if (!raw) return '';
  try {
    return decodeURIComponent(raw).trim().toLowerCase();
  } catch {
    return raw.trim().toLowerCase();
  }
}

/**
 * Resolves academic document from specific parameter with smart tolerance and auto-correction.
 *
 * Accepted valid forms:
 * - All: "all", "semua", "lengkap"
 * - S1 SKL: "skl", "s1-skl", "skl-s1", "suratketeranganlulus", "surat-keterangan-lulus", "surat keterangan lulus"
 * - S1 Transkrip: "trk", "transkrip", "s1-transkrip", "transkrip-s1", "transkrip-nilai", "transkrip-akademik"
 * - SMK Ijazah: "smk-ijazah", "smk-ijz", "ijazah-smk", "ijazah", "ijz"
 * - SMK Transkrip: "smk-transkrip", "smk-trk", "transkrip-smk", "transkrip-nilai-smk"
 */
export function resolveAkademikSpesifik(rawVal: string | null | undefined): ResolvedAkademikDoc {
  const cleaned = cleanRawParam(rawVal);
  if (!cleaned) return null;

  const compact = cleaned.replace(/[^a-z0-9]/g, '');
  const words = cleaned.split(/[\s\-_\/.]+/).filter(Boolean);

  // 0. All Academic Docs Check
  if (compact === 'all' || compact === 'semua' || compact === 'lengkap') {
    return 'all';
  }

  // 1. SMK Transkrip Check (must precede generic transkrip check)
  if (
    compact === 'smktranskrip' ||
    compact === 'transkripsmk' ||
    compact === 'smktrk' ||
    compact === 'trksmk' ||
    compact === 'transkripnilaismk' ||
    compact === 'smktranskripnilai' ||
    compact === 'nilaismk'
  ) {
    return 'smk-transkrip';
  }
  if (words.includes('smk') && (words.includes('transkrip') || words.includes('trk') || words.includes('nilai'))) {
    return 'smk-transkrip';
  }

  // 2. SMK Ijazah Check
  if (
    compact === 'smkijazah' ||
    compact === 'ijazahsmk' ||
    compact === 'smkijz' ||
    compact === 'ijzsmk' ||
    compact === 'ijazah' ||
    compact === 'ijz' ||
    compact === 'ijazahkelulusan'
  ) {
    return 'smk-ijazah';
  }
  if (words.includes('smk') && (words.includes('ijazah') || words.includes('ijz'))) {
    return 'smk-ijazah';
  }
  if (words.length === 1 && (words[0] === 'ijazah' || words[0] === 'ijz')) {
    return 'smk-ijazah';
  }

  // 3. S1 SKL Check
  if (
    compact === 'skl' ||
    compact === 's1skl' ||
    compact === 'skls1' ||
    compact === 'suratketeranganlulus' ||
    compact === 's1suratketeranganlulus'
  ) {
    return 'skl';
  }

  // Separated words for SKL: All 3 words ('surat', 'keterangan', 'lulus') must be present and NO extra corrupted words
  if (words.length === 3) {
    const requiredSklWords = ['surat', 'keterangan', 'lulus'];
    if (requiredSklWords.every((w) => words.includes(w))) {
      return 'skl';
    }
  }

  // 4. S1 Transkrip Check
  if (
    compact === 'trk' ||
    compact === 's1trk' ||
    compact === 'trks1' ||
    compact === 'transkrip' ||
    compact === 's1transkrip' ||
    compact === 'transkrips1' ||
    compact === 'transkripnilai' ||
    compact === 'transkripakademik' ||
    compact === 'transkripnilaiakademik'
  ) {
    return 'transkrip';
  }

  if (words.length === 1 && words[0] === 'transkrip') {
    return 'transkrip';
  }
  if (
    words.length === 2 &&
    ((words[0] === 'transkrip' && (words[1] === 'nilai' || words[1] === 'akademik' || words[1] === 's1')) ||
      (words[0] === 's1' && (words[1] === 'transkrip' || words[1] === 'trk')))
  ) {
    return 'transkrip';
  }
  if (
    words.length === 3 &&
    words.includes('transkrip') &&
    words.includes('nilai') &&
    (words.includes('akademik') || words.includes('s1'))
  ) {
    return 'transkrip';
  }

  // Reject invalid / unknown / corrupted forms
  return null;
}

/**
 * Resolves identity document from specific parameter with smart tolerance and auto-correction.
 *
 * Accepted valid forms:
 * - KTP: "ktp", "KTP", "kartutandapenduduk", "kartu-tanda-penduduk", "kartu%20tanda%20penduduk", "kartu tanda penduduk"
 * - KK: "kk", "KK", "kartukeluarga", "kartu-keluarga", "kartu%20keluarga", "kartu keluarga"
 * - NPWP: "npwp", "NPWP", "kartunpwp", "kartu-npwp", "kartu%20npwp",
 *         "nomorpokokwajibpajak", "nomor-pokok-wajib-pajak", "nomor%20pokok%20wajib%20pajak",
 *         "kartunomorpokokwajibpajak", "kartu-nomor-pokok-wajib-pajak", "kartu nomor pokok wajib pajak"
 * - BPJS TK: "bpjs-tk", "bpjstk", "bpjs-ketenagakerjaan", "bpjs ketenagakerjaan"
 * - BPJS Kes: "bpjs-k", "bpjsk", "bpjs-kes", "bpjs-kesehatan", "bpjs kesehatan"
 * - Foto: "foto", "pasfoto", "3x4", "4x6", "setengah-badan"
 */
export function resolveIdentitasSpesifik(rawVal: string | null | undefined): ResolvedIdentitasDoc {
  const cleaned = cleanRawParam(rawVal);
  if (!cleaned) return null;

  const compact = cleaned.replace(/[^a-z0-9]/g, '');
  const words = cleaned.split(/[\s\-_\/.]+/).filter(Boolean);

  // 1. KTP
  if (compact === 'ktp' || compact === 'kartutandapenduduk') {
    return 'ktp';
  }
  if (words.length === 1 && words[0] === 'ktp') {
    return 'ktp';
  }
  if (words.length === 3 && words[0] === 'kartu' && words[1] === 'tanda' && words[2] === 'penduduk') {
    return 'ktp';
  }

  // 2. KK
  if (compact === 'kk' || compact === 'kartukeluarga') {
    return 'kk';
  }
  if (words.length === 1 && words[0] === 'kk') {
    return 'kk';
  }
  if (words.length === 2 && words[0] === 'kartu' && words[1] === 'keluarga') {
    return 'kk';
  }

  // 3. NPWP
  if (
    compact === 'npwp' ||
    compact === 'kartunpwp' ||
    compact === 'nomorpokokwajibpajak' ||
    compact === 'kartunomorpokokwajibpajak'
  ) {
    return 'npwp';
  }
  if (words.length === 1 && words[0] === 'npwp') {
    return 'npwp';
  }
  if (words.length === 2 && words.includes('kartu') && words.includes('npwp')) {
    return 'npwp';
  }
  if (
    words.length === 4 &&
    words[0] === 'nomor' &&
    words[1] === 'pokok' &&
    words[2] === 'wajib' &&
    words[3] === 'pajak'
  ) {
    return 'npwp';
  }
  if (
    words.length === 5 &&
    words[0] === 'kartu' &&
    words[1] === 'nomor' &&
    words[2] === 'pokok' &&
    words[3] === 'wajib' &&
    words[4] === 'pajak'
  ) {
    return 'npwp';
  }

  // 3b. BPJS Ketenagakerjaan (bpjs-tk)
  if (
    compact === 'bpjstk' ||
    compact === 'bpjsketenagakerjaan' ||
    compact === 'kartubpjstk' ||
    compact === 'kartubpjsketenagakerjaan' ||
    compact === 'ketenagakerjaan' ||
    compact === 'jamsostek'
  ) {
    return 'bpjs-tk';
  }
  if (
    words.includes('bpjs') &&
    (words.includes('tk') || words.includes('ketenagakerjaan'))
  ) {
    return 'bpjs-tk';
  }

  // 3c. BPJS Kesehatan (bpjs-k)
  if (
    compact === 'bpjsk' ||
    compact === 'bpjskes' ||
    compact === 'bpjskesehatan' ||
    compact === 'kartubpjsk' ||
    compact === 'kartubpjskes' ||
    compact === 'kartubpjskesehatan' ||
    compact === 'kesehatan' ||
    compact === 'jkn' ||
    compact === 'kis'
  ) {
    return 'bpjs-k';
  }
  if (
    words.includes('bpjs') &&
    (words.includes('k') || words.includes('kes') || words.includes('kesehatan'))
  ) {
    return 'bpjs-k';
  }

  // 4. Foto
  if (
    compact === 'foto' ||
    compact === 'pasfoto' ||
    compact === '3x4' ||
    compact === '4x6' ||
    compact === 'setengahbadan' ||
    compact.includes('foto')
  ) {
    return 'foto';
  }

  return null;
}

/**
 * Resolves specific photo dimensions from raw size or doc parameter.
 */
export function resolvePhotoSizeFromParam(rawVal: string | null | undefined): ResolvedPhotoSize {
  const cleaned = cleanRawParam(rawVal);
  if (!cleaned) return null;

  const compact = cleaned.replace(/[^a-z0-9]/g, '');

  if (compact === '3x4' || compact === 'pasfoto3x4' || compact === 'foto3x4') {
    return '3x4';
  }
  if (compact === '4x6' || compact === 'pasfoto4x6' || compact === 'foto4x6') {
    return '4x6';
  }
  if (
    compact === 'sb' ||
    compact === 'setengahbadan' ||
    compact === 'fotosetengahbadan' ||
    compact === 'pasfotosetengahbadan' ||
    compact.includes('setengah')
  ) {
    return 'setengah-badan';
  }

  return null;
}
