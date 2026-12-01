/**
 * menu-export.tsx
 * Komponen Dropdown Menu Berbagi & Ekspor 2-Layer untuk Seluruh Halaman Full View.
 *
 * Layer 1: QR Code, Salin Link, Unduh (dengan transisi ke Layer 2)
 * Layer 2:
 *  - Jika 1 Berkas / Gambar Tunggal: Hanya "Gambar Asli" (.JPG) & "PDF" (.PDF berkredensial) tanpa ZIP.
 *  - Jika > 1 Berkas: "Gambar Asli" (.JPG), "PDF Lengkap" (.PDF), "Gambar Terpisah" (.ZIP), dan "PDF Terpisah" (.ZIP).
 * Mendukung Direct-Link Auto-Download (?download=pdf | jpg | pdf-zip | jpg-zip) jika URL Full View valid.
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  Share2,
  QrCode,
  Copy,
  CheckCheck,
  Download,
  ArrowLeft,
  FileText,
  Images,
  Loader2,
  FolderArchive,
} from 'lucide-react';
import { useDownloadEngine, DocumentExportItem } from '../../utils/export/useDownloadEngine';
import { DirectDownloadMode } from '../../config/config-filename';

export type FullViewExportItem = DocumentExportItem;

export interface FullViewExportMenuProps {
  documentCategory?: 'awards' | 'certification' | 'portfolio' | 'academic' | 'identity' | 'cv';
  documentTitle: string;
  shareableUrl: string;
  isDarkMode: boolean;
  isColorMode?: boolean;
  isCompressedMode?: boolean;
  items: FullViewExportItem[];
  itemsReady?: boolean;
  autoDownloadMode?: DirectDownloadMode | null;
  onOpenQrCode: () => void;
  // Handler kustom untuk PDF Lengkap/Tunggal jika sudah ada builder khusus
  onBuildCompletePdf?: (
    onProgress: (current: number, total: number, title: string) => void
  ) => Promise<Uint8Array | string>;
}

export const FullViewExportMenu: React.FC<FullViewExportMenuProps> = ({
  documentCategory,
  documentTitle,
  shareableUrl,
  isDarkMode,
  isColorMode = true,
  isCompressedMode = true,
  items,
  itemsReady = true,
  autoDownloadMode = null,
  onOpenQrCode,
  onBuildCompletePdf,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [currentLayer, setCurrentLayer] = useState<'main' | 'download'>('main');
  const [isCopied, setIsCopied] = useState<boolean>(false);

  // Ref container untuk mendeteksi klik di luar menu popup
  const menuContainerRef = useRef<HTMLDivElement>(null);
  // Penanda agar direct-link auto-download hanya berjalan sekali per URL
  const triggeredDownloadKeyRef = useRef<string | null>(null);

  const {
    isSingleItem,
    isProcessing,
    processingType,
    progressStatus,
    progressPercent,
    resetState,
    handleDownloadSingleImage,
    handleDownloadSinglePdf,
    handleDownloadImagesNonZip,
    handleDownloadFullPdf,
    handleDownloadImagesZip,
    handleDownloadPdfsZip,
    triggerDirectDownload,
  } = useDownloadEngine({
    documentCategory,
    documentTitle,
    items,
    isColorMode,
    isCompressedMode,
    onBuildCompletePdf,
    onFinish: () => {
      setIsOpen(false);
      setCurrentLayer('main');
    },
  });

  // Eksekusi Direct-Link Auto-Download saat halaman Full View valid & aset sudah siap
  useEffect(() => {
    if (!autoDownloadMode || !itemsReady || items.length === 0) return;

    const currentRouteKey = `${documentCategory || documentTitle}|${autoDownloadMode}`;

    if (triggeredDownloadKeyRef.current === currentRouteKey) return;
    triggeredDownloadKeyRef.current = currentRouteKey;

    setIsOpen(true);
    setCurrentLayer('download');
    void triggerDirectDownload(autoDownloadMode);
  }, [autoDownloadMode, itemsReady, items.length, documentCategory, documentTitle, triggerDirectDownload]);

  // Auto close saat klik di luar menu popup atau tekan tombol Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        if (!isProcessing) {
          setIsOpen(false);
          setCurrentLayer('main');
          resetState();
        }
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isProcessing) {
        setIsOpen(false);
        setCurrentLayer('main');
        resetState();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isProcessing]);

  const handleClose = () => {
    if (isProcessing) return; // Mencegah penutupan tidak sengaja saat sedang memproses
    setIsOpen(false);
    setCurrentLayer('main');
    resetState();
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareableUrl);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
      handleClose();
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = shareableUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
      handleClose();
    }
  };

  return (
    <div ref={menuContainerRef} className="relative">
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => {
          if (isOpen) {
            handleClose();
          } else {
            setIsOpen(true);
            setCurrentLayer('main');
          }
        }}
        className={`p-2 rounded-xl transition-colors border cursor-pointer flex items-center justify-center ${
          isDarkMode
            ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-white'
            : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
        }`}
        title="Bagikan & Unduh Dokumen"
        aria-label="Bagikan Dokumen"
      >
        <Share2 className="w-4 h-4" />
      </button>

      {/* Dropdown Menu Overlay & Backdrop */}
      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={handleClose} />

          <div
            className={`absolute right-0 top-full mt-2 rounded-2xl shadow-xl border p-2 z-50 transition-all duration-200 animate-in fade-in zoom-in-95 ${
              currentLayer === 'main' ? 'w-36 sm:w-40' : 'w-56 sm:w-60'
            } ${
              isDarkMode
                ? 'bg-slate-900 text-slate-100 border-slate-800 shadow-slate-950/80'
                : 'bg-white text-slate-900 border-slate-200'
            }`}
          >
            {/* LAYER 1: Menu Utama */}
            {currentLayer === 'main' && (
              <div className="space-y-0.5">
                {/* QR Code Option */}
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    onOpenQrCode();
                  }}
                  className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer text-left ${
                    isDarkMode
                      ? 'hover:bg-slate-800 text-slate-200'
                      : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <QrCode className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>QR Code</span>
                </button>

                {/* Copy Link Option */}
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className={`w-full flex items-center p-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer text-left ${
                    isDarkMode
                      ? 'hover:bg-slate-800 text-slate-200'
                      : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {isCopied ? (
                      <CheckCheck className="w-4 h-4 text-green-500 shrink-0" />
                    ) : (
                      <Copy className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <span>{isCopied ? 'Tersalin!' : 'Salin Link'}</span>
                  </div>
                </button>

                {/* Download Navigation Button -> Enters Layer 2 */}
                <button
                  type="button"
                  onClick={() => setCurrentLayer('download')}
                  className={`w-full flex items-center p-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer text-left ${
                    isDarkMode
                      ? 'hover:bg-slate-800 text-slate-200'
                      : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Download className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>Unduh</span>
                  </div>
                </button>
              </div>
            )}

            {/* LAYER 2: Submenu Unduh */}
            {currentLayer === 'download' && (
              <div className="space-y-1">
                {/* Header Submenu with Back Button */}
                <div
                  className={`flex items-center justify-between pb-2 mb-1 border-b px-1 ${
                    isDarkMode ? 'border-slate-800 text-slate-200' : 'border-slate-100 text-slate-700'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (!isProcessing) setCurrentLayer('main');
                    }}
                    disabled={isProcessing}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      isProcessing
                        ? 'opacity-40 cursor-not-allowed'
                        : isDarkMode
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Kembali</span>
                  </button>
                  <span className="text-[11px] font-medium text-slate-400">
                    {isSingleItem ? 'Unduh Berkas' : 'Pilihan Unduh'}
                  </span>
                </div>

                {/* KONDISI 1: BERKAS TUNGGAL (HANYA 1 GAMBAR / 1 FILE DITAMPILKAN) */}
                {isSingleItem ? (
                  <>
                    {/* Opsi 1: Gambar Asli (.JPG) langsung tanpa ZIP -> Icon & Badge BIRU */}
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={handleDownloadSingleImage}
                      className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-left transition-colors cursor-pointer ${
                        isProcessing && processingType !== 'single_image'
                          ? 'opacity-40 cursor-not-allowed'
                          : isDarkMode
                          ? 'hover:bg-slate-800 text-slate-200'
                          : 'hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-500 shrink-0">
                        <Images className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1 flex items-center justify-between">
                        <span className="text-xs font-semibold truncate">Gambar Asli</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 font-bold shrink-0 ml-1">
                          .JPG
                        </span>
                      </div>
                    </button>

                    {/* Opsi 2: PDF (.PDF) -> Icon & Badge MERAH (Tanpa Shield) */}
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={handleDownloadSinglePdf}
                      className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-left transition-colors cursor-pointer ${
                        isProcessing && processingType !== 'single_pdf'
                          ? 'opacity-40 cursor-not-allowed'
                          : isDarkMode
                          ? 'hover:bg-slate-800 text-slate-200'
                          : 'hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-500 dark:text-rose-400 shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1 flex items-center justify-between">
                        <span className="text-xs font-semibold truncate">PDF</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 font-bold shrink-0 ml-1">
                          .PDF
                        </span>
                      </div>
                    </button>
                  </>
                ) : (
                  /* KONDISI 2: BANYAK BERKAS (> 1 FILE / MULTI-HALAMAN) */
                  <>
                    {/* Opsi 1: Gambar Asli (.JPG) -> Icon Gambar & Badge BIRU */}
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={handleDownloadImagesNonZip}
                      className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-left transition-colors cursor-pointer ${
                        isProcessing && processingType !== 'images_non_zip'
                          ? 'opacity-40 cursor-not-allowed'
                          : isDarkMode
                          ? 'hover:bg-slate-800 text-slate-200'
                          : 'hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-500 shrink-0">
                        <Images className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1 flex items-center justify-between">
                        <span className="text-xs font-semibold truncate">Gambar Asli</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 font-bold shrink-0 ml-1">
                          .JPG
                        </span>
                      </div>
                    </button>

                    {/* Opsi 2: PDF Lengkap (.PDF) -> Di bawah Gambar Asli, Icon & Badge MERAH (Tanpa Shield) */}
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={handleDownloadFullPdf}
                      className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-left transition-colors cursor-pointer ${
                        isProcessing && processingType !== 'full_pdf'
                          ? 'opacity-40 cursor-not-allowed'
                          : isDarkMode
                          ? 'hover:bg-slate-800 text-slate-200'
                          : 'hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-500 dark:text-rose-400 shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1 flex items-center justify-between">
                        <span className="text-xs font-semibold truncate">PDF Lengkap</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 font-bold shrink-0 ml-1">
                          .PDF
                        </span>
                      </div>
                    </button>

                    {/* Opsi 3: Gambar Terpisah (.ZIP) -> Icon Folder Archive & Badge KUNING / AMBER */}
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={handleDownloadImagesZip}
                      className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-left transition-colors cursor-pointer ${
                        isProcessing && processingType !== 'images_zip'
                          ? 'opacity-40 cursor-not-allowed'
                          : isDarkMode
                          ? 'hover:bg-slate-800 text-slate-200'
                          : 'hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-500 dark:text-amber-400 shrink-0">
                        <FolderArchive className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1 flex items-center justify-between">
                        <span className="text-xs font-semibold truncate">Gambar Terpisah</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 font-bold shrink-0 ml-1">
                          .ZIP
                        </span>
                      </div>
                    </button>

                    {/* Opsi 4: PDF Terpisah (.ZIP) -> Icon Folder Archive (resleting) & Badge KUNING / AMBER (Tanpa Shield) */}
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={handleDownloadPdfsZip}
                      className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-left transition-colors cursor-pointer ${
                        isProcessing && processingType !== 'pdfs_zip'
                          ? 'opacity-40 cursor-not-allowed'
                          : isDarkMode
                          ? 'hover:bg-slate-800 text-slate-200'
                          : 'hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-500 dark:text-amber-400 shrink-0">
                        <FolderArchive className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1 flex items-center justify-between">
                        <span className="text-xs font-semibold truncate">PDF Terpisah</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 font-bold shrink-0 ml-1">
                          .ZIP
                        </span>
                      </div>
                    </button>
                  </>
                )}

                {/* Progress & Status Box */}
                {isProcessing && (
                  <div
                    className={`mt-2 p-2 rounded-xl border ${
                      isDarkMode ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500 shrink-0" />
                      <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 truncate">
                        {progressStatus || 'Memproses...'}
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default FullViewExportMenu;
