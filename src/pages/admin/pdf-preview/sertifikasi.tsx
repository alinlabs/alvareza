import React, { useMemo } from 'react';
import {
  X,
} from 'lucide-react';
import {
  ALL_CERTIFICATES_LIST,
  buildCertificatesCompilationPdf,
} from '../../../utils/pdf-engine/portofolio';
import { useScrollLock } from '../../../utils/scrollLock';
import { PreviewDownloadDropdown } from './preview-download-dropdown';
import { DocumentExportItem } from '../../../utils/export/useDownloadEngine';
import { FILENAME_CONFIG } from '../../../config/config-filename';

export interface ModalSertifikasiPreviewProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCertIds?: string[];
  presetKey?: string;
  isCertsGrayscale?: boolean;
  isCertsCompressed?: boolean;
}

export const ModalSertifikasiPreview: React.FC<ModalSertifikasiPreviewProps> = ({
  isOpen,
  onClose,
  selectedCertIds = [],
  presetKey = 'optimal',
  isCertsGrayscale = false,
  isCertsCompressed = true,
}) => {
  useScrollLock(isOpen, 'modal-sertifikasi-preview');

  // Pratinjau MURNI hanya menampilkan berkas sertifikat yang terpilih sesuai urutan klik
  const displayCerts = selectedCertIds.length > 0
    ? selectedCertIds
        .map((id) => ALL_CERTIFICATES_LIST.find((c) => c.id === id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c))
    : ALL_CERTIFICATES_LIST;

  // Menghitung total halaman (termasuk sertifikat multi-halaman seperti HR MICP & Akuntansi)
  const totalCertPages = displayCerts.reduce((acc, c) => acc + (c.filenames?.length || 1), 0);

  // Meratakan daftar berkas gambar yang akan ditampilkan
  const flatCertPages = displayCerts.flatMap((cert) => {
    const fileList = cert.filenames && cert.filenames.length > 0 ? cert.filenames : [cert.filename];
    return fileList.map((filename, idx) => ({
      id: fileList.length > 1 ? `${cert.id}-${idx}` : cert.id,
      title: `${cert.title}${fileList.length > 1 ? ` (Halaman ${idx + 1})` : ''}`,
      filename,
      isPortrait: Boolean(cert.isPortrait),
    }));
  });

  const exportItems: DocumentExportItem[] = useMemo(() => {
    return flatCertPages.map((page) => ({
      id: page.id,
      title: page.title,
      src: `/sertifikasi/${page.filename}`,
      filename: page.filename,
      isPortrait: page.isPortrait,
    }));
  }, [flatCertPages]);

  if (!isOpen) return null;

  return (
    <div
      id="modal-certs-backdrop"
      className="fixed inset-0 z-50 bg-slate-950/30 dark:bg-slate-950/70 backdrop-blur-md w-full h-full min-h-[100dvh] flex flex-col justify-end sm:justify-center sm:items-center p-0 sm:p-4 pt-[60px] sm:pt-0 overflow-hidden"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* DESKTOP MODAL */}
      <div className="hidden sm:flex bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-2xl max-w-4xl w-full h-[90vh] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex-col pointer-events-auto transition-all animate-in fade-in zoom-in-95">
        {/* Header Bar */}
        <div className="bg-slate-50/80 dark:bg-slate-900/90 text-slate-900 dark:text-slate-100 px-5 py-3 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div className="flex flex-col">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-tight">
              PDF Preview - Sertifikasi
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {totalCertPages} Halaman • {isCertsGrayscale ? 'Hitam Putih' : 'Berwarna'}{isCertsCompressed ? ' • Kompresi' : ''}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <PreviewDownloadDropdown
              documentCategory="certification"
              documentTitle={FILENAME_CONFIG.fullViewTitles.certification}
              items={exportItems}
              isColorMode={!isCertsGrayscale}
              isCompressedMode={isCertsCompressed}
              onBuildCompletePdf={async (onProgress) => {
                const attachment = await buildCertificatesCompilationPdf({
                  preset: presetKey,
                  selectedCertIds: displayCerts.map((c) => c.id),
                  isGrayscale: isCertsGrayscale,
                  isCompressed: isCertsCompressed,
                  onProgress,
                });
                return attachment?.base64 || '';
              }}
            />

            <button
              type="button"
              onClick={onClose}
              title="Tutup Pratinjau & Kembali ke Lamar Kerja"
              aria-label="Tutup"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body: MURNI GAMBAR LEMBARAN KERTAS SELEBAR MODE CV - TANPA CARD WRAPPER / TEKS */}
        <div className="flex-1 bg-slate-100/80 dark:bg-slate-950/80 p-4 sm:p-8 overflow-y-auto relative flex flex-col items-center w-full h-full">
          <div className="w-full max-w-2xl flex flex-col items-center space-y-6 pb-6">
            {flatCertPages.map((page) => {
              const imageSrc = encodeURI(`/sertifikasi/${page.filename}`);

              return (
                <div
                  key={page.id}
                  className="bg-white shadow-lg rounded-sm border border-slate-200/90 dark:border-slate-800 w-full overflow-hidden transition-all duration-200"
                >
                  <img
                    src={imageSrc}
                    crossOrigin="anonymous"
                    alt={page.title}
                    className={`w-full h-auto block select-none ${isCertsGrayscale ? 'grayscale' : ''}`}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/sertifikasi/six-sigma.webp';
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* MOBILE BOTTOM SHEET */}
      <div className="sm:hidden w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-t-3xl shadow-2xl border-t border-slate-200 dark:border-slate-800 max-h-[calc(100vh-60px)] h-[calc(100vh-60px)] flex flex-col overflow-hidden transition-transform duration-300 animate-in slide-in-from-bottom">
        <div className="bg-slate-50/80 dark:bg-slate-900/90 text-slate-900 dark:text-slate-100 px-4 py-2.5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0 relative">
          <div className="flex flex-col">
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-tight">
              Sertifikasi
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {totalCertPages} Halaman • {isCertsGrayscale ? 'Hitam Putih' : 'Berwarna'}{isCertsCompressed ? ' • Kompresi' : ''}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <PreviewDownloadDropdown
              documentCategory="certification"
              documentTitle={FILENAME_CONFIG.fullViewTitles.certification}
              items={exportItems}
              isColorMode={!isCertsGrayscale}
              isCompressedMode={isCertsCompressed}
              buttonClassName="p-1.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              onBuildCompletePdf={async (onProgress) => {
                const attachment = await buildCertificatesCompilationPdf({
                  preset: presetKey,
                  selectedCertIds: displayCerts.map((c) => c.id),
                  isGrayscale: isCertsGrayscale,
                  isCompressed: isCertsCompressed,
                  onProgress,
                });
                return attachment?.base64 || '';
              }}
            />

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mobile Body: Murni gambar lembar kertas sertifikat scroll ke bawah */}
        <div className="flex-1 bg-slate-100/80 dark:bg-slate-950/80 p-3 overflow-y-auto relative flex flex-col items-center w-full h-full">
          <div className="w-full flex flex-col items-center space-y-4 pb-4">
            {flatCertPages.map((page) => {
              const imageSrc = encodeURI(`/sertifikasi/${page.filename}`);

              return (
                <div
                  key={page.id}
                  className="bg-white shadow-md rounded-sm border border-slate-200/90 dark:border-slate-800 w-full overflow-hidden"
                >
                  <img
                    src={imageSrc}
                    crossOrigin="anonymous"
                    alt={page.title}
                    className={`w-full h-auto block select-none ${isCertsGrayscale ? 'grayscale' : ''}`}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/sertifikasi/six-sigma.webp';
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
