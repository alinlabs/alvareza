import React, { useState, useEffect, useMemo } from 'react';
import {
  Download,
  X,
  Share2,
  Copy,
  CheckCheck,
  QrCode,
  Loader2,
  Moon,
  Sun,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import {
  AcademicDocId,
  ALL_ACADEMIC_DOCS,
  downloadAcademicDocs,
  getAcademicAttachments,
} from '../../data/akademik';
import { useMetaTags } from '../../hooks/useMetaTags';
import { useThemeMode } from '../../hooks/useThemeMode';
import {
  resolveAkademikSpesifik,
  resolveAcademicDocFromUrl,
  type AcademicViewSelection,
} from '../../utils/spesifikParamResolver';
import { FullViewExportMenu, FullViewExportItem } from './menu-export';
import { FullViewQrModal } from './modal-qr';
import { DirectDownloadMode, getFullViewAcademicTitle } from '../../config/config-filename';

export { resolveAcademicDocFromUrl };
export type { AcademicViewSelection };

/**
 * Parses URL flags strictly from the link:
 * - isColor: default FALSE (Hitam Putih / BW), becomes TRUE only if ?cl=true or ?color=true
 * - isCompressed: default TRUE (Kompresi <=1MB), becomes FALSE only if ?q=ori or ?compress=false
 */
export function parseAcademicUrlFlags(): { isColor: boolean; isCompressed: boolean; isOri: boolean } {
  if (typeof window === 'undefined') return { isColor: false, isCompressed: true, isOri: false };
  const params = new URLSearchParams(window.location.search);

  const colorParam = (params.get('cl') || params.get('color') || params.get('c') || params.get('warna') || '')
    .toLowerCase()
    .trim();
  const isColor = colorParam === 'true' || colorParam === '1' || colorParam === 'berwarna';

  const qParam = (params.get('q') || params.get('quality') || '').toLowerCase().trim();
  const oriParam = (params.get('ori') || '').toLowerCase().trim();
  const compressParam = (params.get('compress') || params.get('compressed') || '').toLowerCase().trim();

  const isOri =
    qParam === 'ori' ||
    qParam === 'full' ||
    qParam === 'original' ||
    oriParam === 'true' ||
    oriParam === '1' ||
    compressParam === 'false' ||
    compressParam === '0';

  return { isColor, isCompressed: !isOri, isOri };
}

/**
 * Constructs the canonical shareable URL preserving active link query parameters
 * Standard: https://[domain]/prev?f=a&cl=[true]&spec=[skl/trk/smk-ijz/smk-trk]&q=ori&mode=[dark/light]
 */
export function buildAcademicShareUrl(
  docId: AcademicViewSelection,
  isColor: boolean,
  isOri: boolean,
  mode?: 'dark' | 'light'
): string {
  if (typeof window === 'undefined') return `https://alvareza.my.id/prev?f=a`;
  const origin = window.location.origin;
  const params: string[] = ['f=a'];
  if (isColor) params.push('cl=true');
  if (docId && docId !== 'all') {
    const shortSpec =
      docId === 'transkrip'
        ? 'trk'
        : docId === 'smk-ijazah'
        ? 'smk-ijz'
        : docId === 'smk-transkrip'
        ? 'smk-trk'
        : 'skl';
    params.push(`spec=${shortSpec}`);
  }
  if (isOri) params.push('q=ori');
  if (mode) params.push(`mode=${mode}`);
  const qs = params.length > 0 ? `?${params.join('&')}` : '';
  return `${origin}/prev${qs}`;
}

interface FullPageAcademicViewProps {
  initialDocId?: AcademicViewSelection;
  directDownloadMode?: DirectDownloadMode | null;
}

export const FullPageAcademicView: React.FC<FullPageAcademicViewProps> = ({
  initialDocId,
  directDownloadMode = null,
}) => {
  const [activeDocId, setActiveDocId] = useState<AcademicViewSelection>(() => {
    return initialDocId || resolveAcademicDocFromUrl();
  });

  const [isColor, setIsColor] = useState<boolean>(() => parseAcademicUrlFlags().isColor);
  const [isCompressed, setIsCompressed] = useState<boolean>(() => parseAcademicUrlFlags().isCompressed);
  const isOri = !isCompressed;
  const { isDarkMode, toggleTheme } = useThemeMode();
  const [isDownloading, setIsDownloading] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isShareMenuOpen, setIsShareMenuOpen] = useState(false);
  const [showQrCode, setShowQrCode] = useState(false);

  // Sync activeDocId when initialDocId prop changes from router
  useEffect(() => {
    if (initialDocId) {
      setActiveDocId(initialDocId);
    }
  }, [initialDocId]);

  // Sync URL search params with active docId, color, compression, and mode without page reload
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const url = new URL(window.location.href);
      const cleanPath = url.pathname.replace(/^\/+/, '').trim().toLowerCase();
      const isShort = cleanPath === 'prev' || (!cleanPath.startsWith('preview') && url.searchParams.has('f'));

      if (isShort) {
        url.pathname = '/prev';
        url.searchParams.set('f', 'a');
        url.searchParams.delete('file');
      } else {
        url.pathname = '/preview';
        url.searchParams.set('file', 'akademik');
        url.searchParams.delete('f');
      }

      // Sync spec parameter (omit when 'all' so default cukup akademik menampilkan 4 gambar)
      if (activeDocId && activeDocId !== 'all') {
        const shortSpec =
          activeDocId === 'transkrip'
            ? 'trk'
            : activeDocId === 'smk-ijazah'
            ? 'smk-ijz'
            : activeDocId === 'smk-transkrip'
            ? 'smk-trk'
            : 'skl';
        if (isShort) {
          url.searchParams.set('spec', shortSpec);
          url.searchParams.delete('spesifik');
        } else {
          url.searchParams.set('spesifik', activeDocId);
          url.searchParams.delete('spec');
        }
      } else {
        url.searchParams.delete('spec');
        url.searchParams.delete('spesifik');
        url.searchParams.delete('spesifikasi');
        url.searchParams.delete('doc');
        url.searchParams.delete('type');
      }

      // Sync color parameter (Default BW: omit unless isColor === true)
      if (isColor) {
        if (isShort) {
          url.searchParams.set('cl', 'true');
          url.searchParams.delete('color');
        } else {
          url.searchParams.set('color', 'true');
          url.searchParams.delete('cl');
        }
      } else {
        url.searchParams.delete('cl');
        url.searchParams.delete('color');
        url.searchParams.delete('c');
        url.searchParams.delete('bw');
        url.searchParams.delete('warna');
      }

      // Sync quality/compress parameter (Default Compressed: omit unless isCompressed === false)
      if (!isCompressed) {
        if (isShort) {
          url.searchParams.set('q', 'ori');
          url.searchParams.delete('quality');
        } else {
          url.searchParams.set('quality', 'ori');
          url.searchParams.delete('q');
        }
        url.searchParams.delete('ori');
        url.searchParams.delete('compress');
        url.searchParams.delete('compressed');
      } else {
        url.searchParams.delete('q');
        url.searchParams.delete('quality');
        url.searchParams.delete('ori');
        url.searchParams.delete('compress');
        url.searchParams.delete('compressed');
      }

      // Sync mode parameter (dark / light)
      url.searchParams.set('mode', isDarkMode ? 'dark' : 'light');
      url.searchParams.delete('theme');
      url.searchParams.delete('th');
      url.searchParams.delete('ui');

      window.history.replaceState(null, '', url.toString());
    } catch {}
  }, [activeDocId, isColor, isCompressed, isDarkMode]);

  const displayedDocs = useMemo(() => {
    if (activeDocId === 'all') {
      return ALL_ACADEMIC_DOCS;
    }
    const matched = ALL_ACADEMIC_DOCS.find((d) => d.id === activeDocId);
    return matched ? [matched] : ALL_ACADEMIC_DOCS;
  }, [activeDocId]);

  const displayedDocIds = useMemo<AcademicDocId[]>(
    () => displayedDocs.map((d) => d.id),
    [displayedDocs]
  );

  useEffect(() => {
    const handlePopState = () => {
      const doc = resolveAcademicDocFromUrl();
      const flags = parseAcademicUrlFlags();
      setActiveDocId(doc);
      setIsColor(flags.isColor);
      setIsCompressed(flags.isCompressed);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleCopyLink = async () => {
    if (typeof window === 'undefined') return;
    const shareUrl = buildAcademicShareUrl(activeDocId, isColor, isOri, isDarkMode ? 'dark' : 'light');
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = shareUrl;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  };

  const handleDownloadPdf = async () => {
    setIsDownloading(true);
    try {
      await downloadAcademicDocs(displayedDocIds, {
        isGrayscale: !isColor,
        isCompressed: !isOri,
      });
    } catch (err) {
      console.error('Download error:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  useMetaTags({
    enabled: true,
    isFullPdf: true,
    canonicalPath:
      activeDocId === 'all'
        ? '/preview?file=akademik'
        : `/preview?file=akademik&spesifik=${activeDocId}`,
    language: 'in',
  });

  const exportItems: FullViewExportItem[] = useMemo(() => {
    return displayedDocs.map((doc) => ({
      id: doc.id,
      title: doc.title,
      src: doc.url,
      filename: doc.url.split('/').pop() || `${doc.id}.webp`,
      isPortrait: true,
    }));
  }, [displayedDocs]);

  const shareUrl = buildAcademicShareUrl(activeDocId, isColor, isOri, isDarkMode ? 'dark' : 'light');

  const headerSubtitle = useMemo(() => {
    switch (activeDocId) {
      case 'skl':
        return 'SKL S1 - Digital Profile';
      case 'transkrip':
        return 'Transkrip S1 - Digital Profile';
      case 'smk-ijazah':
        return 'Ijazah SMK - Digital Profile';
      case 'smk-transkrip':
        return 'Transkrip SMK - Digital Profile';
      case 'all':
      default:
        return 'Berkas Akademik (S1 & SMK) - Digital Profile';
    }
  }, [activeDocId]);

  const documentTitle = useMemo(() => getFullViewAcademicTitle(activeDocId), [activeDocId]);

  const qrTitleLabel =
    activeDocId === 'all'
      ? 'Berkas Akademik (S1 & SMK)'
      : displayedDocs[0]?.title || 'Dokumen Akademik';

  return (
    <div
      className={`h-screen ${
        isDarkMode
          ? 'bg-slate-950 text-slate-100 selection:bg-blue-900 selection:text-white'
          : 'bg-slate-200 text-slate-900 selection:bg-blue-100 selection:text-slate-900'
      } flex flex-col font-sans w-full overflow-hidden`}
    >
      {/* Top Header Bar */}
      <header
        className={`sticky top-0 z-50 shrink-0 px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2 shadow-xs w-full transition-colors ${
          isDarkMode
            ? 'bg-slate-900/95 border-b border-slate-800 text-slate-100 backdrop-blur-md'
            : 'bg-white border-b border-slate-200 text-slate-900'
        }`}
      >
        {/* Left Section: Name & Document Title */}
        <div className="flex flex-col min-w-0">
          <h1
            className={`text-sm sm:text-base font-bold truncate leading-tight ${
              isDarkMode ? 'text-slate-100' : 'text-slate-900'
            }`}
          >
            Alvareza H. Pratama
          </h1>
          <p
            className={`text-[10px] sm:text-xs font-medium truncate leading-tight ${
              isDarkMode ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            {headerSubtitle}
          </p>
        </div>

        {/* Right Section: Theme Toggle | Share Card */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 relative">
          {/* Theme Toggle Button */}
          <button
            type="button"
            onClick={toggleTheme}
            className={`p-2 rounded-xl transition-all cursor-pointer border flex items-center justify-center ${
              isDarkMode
                ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-white'
                : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
            }`}
            title={isDarkMode ? 'Ganti ke Mode Terang (mode=light)' : 'Ganti ke Mode Gelap (mode=dark)'}
            aria-label="Toggle dark mode"
          >
            {isDarkMode ? (
              <Sun className="w-4 h-4 text-white" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>

          {/* Share & Export Dropdown 2-Layer Menu */}
          <FullViewExportMenu
            documentCategory="academic"
            documentTitle={documentTitle}
            shareableUrl={shareUrl}
            isDarkMode={isDarkMode}
            isColorMode={isColor}
            isCompressedMode={isCompressed}
            items={exportItems}
            autoDownloadMode={directDownloadMode}
            onOpenQrCode={() => setShowQrCode(true)}
            onBuildCompletePdf={async (onProgress) => {
              onProgress(
                1,
                1,
                `Menyusun dokumen PDF ${
                  activeDocId === 'all' ? 'Akademik Lengkap' : displayedDocs[0]?.title || 'Akademik'
                }...`
              );
              const atts = await getAcademicAttachments(displayedDocIds, {
                isGrayscale: !isColor,
                isCompressed,
              });
              if (atts && atts[0]?.base64) {
                return atts[0].base64;
              }
              throw new Error('Gagal menghasilkan dokumen PDF Akademik');
            }}
          />
        </div>
      </header>

      {/* Main Full-Page View */}
      <main
        className={`flex-1 overflow-y-auto ${
          isDarkMode ? 'bg-slate-950' : 'bg-slate-200'
        } px-3 sm:px-8 py-6 flex flex-col items-center justify-start w-full relative transition-colors`}
      >
        <div className="flex flex-col gap-6 sm:gap-8 items-center w-full max-w-4xl my-auto py-2">
          {displayedDocs.map((doc) => (
            <div
              key={doc.id}
              className={`w-full bg-white rounded-xl overflow-hidden transition-all duration-200 ${
                isDarkMode
                  ? 'shadow-2xl shadow-blue-950/40 border border-slate-800'
                  : 'shadow-xl border border-slate-300'
              }`}
            >
              <img
                src={doc.url}
                alt={doc.title}
                className={`w-full h-auto block select-none ${!isColor ? 'grayscale contrast-105' : ''}`}
                loading="eager"
                decoding="async"
              />
            </div>
          ))}
        </div>
      </main>

      {/* QR Code Modal */}
      <FullViewQrModal
        isOpen={showQrCode}
        onClose={() => setShowQrCode(false)}
        title={`QR Code - ${qrTitleLabel}`}
        description={`Pindai kode untuk mengakses berkas digital resmi ${qrTitleLabel}`}
        shareableUrl={shareUrl}
        isDarkMode={isDarkMode}
      />
    </div>
  );
};

export const AcademicView = FullPageAcademicView;
