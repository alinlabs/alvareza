import { PDFDocument } from 'pdf-lib';
import { GasAttachment } from '../../types/gasSender';
import { signPdfBuffer } from '../../utils/crypto/pdfDigitalSigner';
import { getItemIssuerCredentials, getMasterDossierCredentials } from '../../config/config-esign';
import {
  getAcademicMergedPdfFilename,
  getAcademicSinglePdfFilename,
} from '../../config/config-filename';

export type AcademicDocId = 'skl' | 'transkrip' | 'smk-ijazah' | 'smk-transkrip';

export interface AcademicDocItem {
  id: AcademicDocId;
  title: string;
  subtitle: string;
  filename: string;
  filenameBw: string;
  url: string;
  urlBw: string;
}

export const ALL_ACADEMIC_DOCS: AcademicDocItem[] = [
  {
    id: 'skl',
    title: 'SKL S1',
    subtitle: 'Surat Keterangan Lulus (S1) Resmi STIE Wikara',
    filename: getAcademicSinglePdfFilename({ docId: 'skl', isColorPrint: true }),
    filenameBw: getAcademicSinglePdfFilename({ docId: 'skl', isColorPrint: false }),
    url: '/akademik/s1-skl.webp',
    urlBw: '/akademik/s1-skl.webp',
  },
  {
    id: 'transkrip',
    title: 'Transkrip S1',
    subtitle: 'Transkrip Nilai Akademik Resmi S1 (IPK 3,63 • Dengan Pujian)',
    filename: getAcademicSinglePdfFilename({ docId: 'transkrip', isColorPrint: true }),
    filenameBw: getAcademicSinglePdfFilename({ docId: 'transkrip', isColorPrint: false }),
    url: '/akademik/s1-transkrip.webp',
    urlBw: '/akademik/s1-transkrip.webp',
  },
  {
    id: 'smk-ijazah',
    title: 'Ijazah SMK',
    subtitle: 'Ijazah Resmi SMK Negeri Kiarapedes (Akuntansi)',
    filename: getAcademicSinglePdfFilename({ docId: 'smk-ijazah', isColorPrint: true }),
    filenameBw: getAcademicSinglePdfFilename({ docId: 'smk-ijazah', isColorPrint: false }),
    url: '/akademik/smk-ijazah.webp',
    urlBw: '/akademik/smk-ijazah.webp',
  },
  {
    id: 'smk-transkrip',
    title: 'Transkrip SMK',
    subtitle: 'Transkrip Nilai Resmi SMK Negeri Kiarapedes (Akuntansi)',
    filename: getAcademicSinglePdfFilename({ docId: 'smk-transkrip', isColorPrint: true }),
    filenameBw: getAcademicSinglePdfFilename({ docId: 'smk-transkrip', isColorPrint: false }),
    url: '/akademik/smk-transkrip.webp',
    urlBw: '/akademik/smk-transkrip.webp',
  },
];

export type AcademicOptions =
  | boolean
  | {
      isColorPrint?: boolean;
      isGrayscale?: boolean;
      isCompressed?: boolean;
    };

export function resolveAcademicOptions(opts?: AcademicOptions): {
  isGrayscale: boolean;
  isCompressed: boolean;
  isColorPrint: boolean;
} {
  if (typeof opts === 'boolean') {
    return {
      isGrayscale: !opts,
      isCompressed: true,
      isColorPrint: opts,
    };
  }
  const isGrayscale =
    opts?.isGrayscale !== undefined
      ? opts.isGrayscale
      : opts?.isColorPrint !== undefined
      ? !opts.isColorPrint
      : false; // Default OFF = Berwarna

  const isCompressed = opts?.isCompressed !== undefined ? opts.isCompressed : true; // Default ON = Kompresi

  return {
    isGrayscale,
    isCompressed,
    isColorPrint: !isGrayscale,
  };
}

/**
 * Loads an image from URL and returns a JPEG Uint8Array buffer (with optional grayscale and compression applied)
 */
async function getJpgBytesFromImageUrl(
  imageUrl: string,
  isGrayscale: boolean = false,
  isCompressed: boolean = true
): Promise<Uint8Array> {
  if (typeof window === 'undefined') {
    const res = await fetch(imageUrl);
    const buf = await res.arrayBuffer();
    return new Uint8Array(buf);
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const naturalW = img.naturalWidth || img.width || 1240;
        const naturalH = img.naturalHeight || img.height || 1754;

        let targetWidth = naturalW;
        let targetHeight = naturalH;

        if (isCompressed) {
          const maxDim = 1200;
          if (targetWidth > maxDim || targetHeight > maxDim) {
            if (targetWidth > targetHeight) {
              targetHeight = Math.round((targetHeight * maxDim) / targetWidth);
              targetWidth = maxDim;
            } else {
              targetWidth = Math.round((targetWidth * maxDim) / targetHeight);
              targetHeight = maxDim;
            }
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context not available'));
          return;
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        if (isGrayscale) {
          const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imgData.data;
          for (let i = 0; i < data.length; i += 4) {
            const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            data[i] = gray;
            data[i + 1] = gray;
            data[i + 2] = gray;
          }
          ctx.putImageData(imgData, 0, 0);
        }

        const quality = isCompressed ? 0.65 : 0.85;
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        const base64Data = dataUrl.split(',')[1];
        const binaryStr = atob(base64Data);
        const len = binaryStr.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryStr.charCodeAt(i);
        }
        resolve(bytes);
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = (err) => reject(err);
    img.src = imageUrl;
  });
}

/**
 * Fetch a single academic document from /akademik/ (.webp) and return as lightweight PDF GasAttachment with digital signature.
 */
export async function getAcademicAttachment(
  docId: string,
  optionsOrColorPrint: AcademicOptions = false
): Promise<GasAttachment | null> {
  const doc = ALL_ACADEMIC_DOCS.find((d) => d.id === docId);
  if (!doc) return null;

  const { isGrayscale, isCompressed } = resolveAcademicOptions(optionsOrColorPrint);
  const targetFilename = getAcademicSinglePdfFilename({
    docId: doc.id,
    isColorPrint: !isGrayscale,
  });

  try {
    const jpgBytes = await getJpgBytesFromImageUrl(doc.url, isGrayscale, isCompressed);

    const pdfDoc = await PDFDocument.create();
    const embeddedImg = await pdfDoc.embedJpg(jpgBytes);

    const imgWidth = embeddedImg.width;
    const imgHeight = embeddedImg.height;

    let pageWidth = 595.28;
    let pageHeight = 841.89;
    if (imgWidth > imgHeight) {
      pageWidth = 841.89;
      pageHeight = 595.28;
    }

    const page = pdfDoc.addPage([pageWidth, pageHeight]);
    const scale = Math.min(pageWidth / imgWidth, pageHeight / imgHeight);
    const drawWidth = imgWidth * scale;
    const drawHeight = imgHeight * scale;
    const x = (pageWidth - drawWidth) / 2;
    const y = (pageHeight - drawHeight) / 2;

    page.drawImage(embeddedImg, {
      x,
      y,
      width: drawWidth,
      height: drawHeight,
    });

    const unsignedPdfBytes = await pdfDoc.save({ useObjectStreams: true });

    let signedPdfBytes = unsignedPdfBytes;
    try {
      const issuerCreds = getItemIssuerCredentials(doc.id, doc.filename, doc.title);
      signedPdfBytes = await signPdfBuffer(unsignedPdfBytes, {
        level: 'UNIT_CREDENTIAL',
        title: `${doc.title} - Alvareza Hilka Pratama`,
        author: issuerCreds.signer.commonName,
        subject: issuerCreds.reason,
        keywords: [
          'Digital Profile',
          doc.title,
          issuerCreds.authority.commonName,
          issuerCreds.signer.commonName,
          'Verified Unit Credential',
          'PAdES',
        ],
        reason: issuerCreds.reason,
        authorityProfile: issuerCreds.authority,
        signerProfile: issuerCreds.signer,
      });
    } catch (err) {
      console.warn(`Gagal menandatangani PDF akademik (${docId}) secara digital:`, err);
    }

    let binary = '';
    const len = signedPdfBytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(signedPdfBytes[i]);
    }
    const base64 = btoa(binary);

    return {
      filename: targetFilename,
      mimeType: 'application/pdf',
      base64,
      sizeBytes: signedPdfBytes.byteLength,
    };
  } catch (err) {
    console.error(`Failed to generate academic PDF attachment (${docId}):`, err);
    return null;
  }
}

/**
 * Merge selected academic documents in exact selection order into a lightweight single PDF with digital signature.
 */
export async function getMergedAcademicAttachment(
  optionsOrColorPrint: AcademicOptions = false,
  docIds: string[] = ['skl', 'transkrip']
): Promise<GasAttachment | null> {
  const { isGrayscale, isCompressed } = resolveAcademicOptions(optionsOrColorPrint);

  const docsToMerge = docIds
    .map((id) => ALL_ACADEMIC_DOCS.find((d) => d.id === id))
    .filter((d): d is AcademicDocItem => Boolean(d));

  if (docsToMerge.length === 0) return null;
  if (docsToMerge.length === 1) {
    return getAcademicAttachment(docsToMerge[0].id, optionsOrColorPrint);
  }

  try {
    const jpgList = await Promise.all(
      docsToMerge.map((doc) => getJpgBytesFromImageUrl(doc.url, isGrayscale, isCompressed))
    );

    const pdfDoc = await PDFDocument.create();

    for (const jpgBytes of jpgList) {
      const embeddedImg = await pdfDoc.embedJpg(jpgBytes);
      let pw = 595.28;
      let ph = 841.89;
      if (embeddedImg.width > embeddedImg.height) {
        pw = 841.89;
        ph = 595.28;
      }
      const page = pdfDoc.addPage([pw, ph]);
      const scale = Math.min(pw / embeddedImg.width, ph / embeddedImg.height);
      const w = embeddedImg.width * scale;
      const h = embeddedImg.height * scale;
      page.drawImage(embeddedImg, {
        x: (pw - w) / 2,
        y: (ph - h) / 2,
        width: w,
        height: h,
      });
    }

    const unsignedPdfBytes = await pdfDoc.save({ useObjectStreams: true });

    let signedPdfBytes = unsignedPdfBytes;
    try {
      const masterCreds = getMasterDossierCredentials('academic', 'Dokumen Kompilasi Berkas Akademik Resmi');
      signedPdfBytes = await signPdfBuffer(unsignedPdfBytes, {
        level: 'MASTER_DOSSIER',
        title: 'Kompilasi Berkas Akademik Resmi - Alvareza Hilka Pratama',
        author: masterCreds.signer.commonName,
        subject: masterCreds.reason,
        keywords: [
          'Digital Profile',
          'Berkas Akademik',
          ...docsToMerge.map((d) => d.title),
          masterCreds.authority.commonName,
          masterCreds.signer.commonName,
          'Master Dossier Verification',
          'PAdES',
        ],
        reason: masterCreds.reason,
        authorityProfile: masterCreds.authority,
        signerProfile: masterCreds.signer,
      });
    } catch (err) {
      console.warn('Gagal menandatangani PDF kompilasi akademik secara digital:', err);
    }

    let binary = '';
    const len = signedPdfBytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(signedPdfBytes[i]);
    }
    const base64 = btoa(binary);

    return {
      filename: getAcademicMergedPdfFilename({ isColorPrint: !isGrayscale }),
      mimeType: 'application/pdf',
      base64,
      sizeBytes: signedPdfBytes.byteLength,
    };
  } catch (err) {
    console.error('Failed to merge academic PDFs:', err);
    return null;
  }
}

/**
 * Resolves academic attachments based on selection and options:
 * - 1 document selected -> individual signed PDF
 * - 2+ documents selected -> merged multi-page signed PDF in exact selection order
 */
export async function getAcademicAttachments(
  docIds: string[],
  optionsOrColorPrint: AcademicOptions = false
): Promise<GasAttachment[]> {
  if (!docIds || docIds.length === 0) return [];

  const validDocIds = docIds.filter((id) => ALL_ACADEMIC_DOCS.some((d) => d.id === id));
  if (validDocIds.length === 0) return [];

  if (validDocIds.length > 1) {
    const merged = await getMergedAcademicAttachment(optionsOrColorPrint, validDocIds);
    if (merged) return [merged];
  }

  const attachments: GasAttachment[] = [];
  for (const docId of validDocIds) {
    const att = await getAcademicAttachment(docId, optionsOrColorPrint);
    if (att) {
      attachments.push(att);
    }
  }
  return attachments;
}

/**
 * Download selected academic document(s) as lightweight PDF:
 */
export async function downloadAcademicDocs(
  docIds: string[],
  optionsOrColorPrint: AcademicOptions = false
): Promise<void> {
  if (!docIds || docIds.length === 0) return;

  const validDocIds = docIds.filter((id) => ALL_ACADEMIC_DOCS.some((d) => d.id === id));
  if (validDocIds.length === 0) return;

  const { isGrayscale } = resolveAcademicOptions(optionsOrColorPrint);

  if (validDocIds.length > 1) {
    const merged = await getMergedAcademicAttachment(optionsOrColorPrint, validDocIds);
    if (merged) {
      triggerDownloadBase64Pdf(
        merged.base64,
        merged.filename || getAcademicMergedPdfFilename({ isColorPrint: !isGrayscale })
      );
      return;
    }
  }

  for (const docId of validDocIds) {
    const att = await getAcademicAttachment(docId, optionsOrColorPrint);
    if (att) {
      triggerDownloadBase64Pdf(att.base64, att.filename);
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
  }
}

function triggerDownloadBase64Pdf(base64: string, filename: string) {
  const byteCharacters = atob(base64);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
