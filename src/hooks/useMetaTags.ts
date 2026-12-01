import { useEffect } from 'react';

export interface MetaTagsConfig {
  enabled?: boolean;
  isFullPdf?: boolean;
  pageType?: 'home' | 'admin' | 'cv' | 'portfolio' | 'certifications' | 'academic' | 'awards';
  presetCode?: string;
  presetTitle?: string;
  canonicalPath?: string;
  language?: 'in' | 'en' | 'id';
}

/**
 * Custom hook to dynamically update document title, description,
 * OpenGraph, Twitter Card, and canonical metadata tags.
 */
export const useMetaTags = ({
  enabled = true,
  isFullPdf = false,
  pageType,
  presetCode,
  presetTitle,
  canonicalPath,
  language = 'in',
}: MetaTagsConfig) => {
  useEffect(() => {
    if (!enabled) return;
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const rawOrigin = window.location.origin;
    const origin =
      rawOrigin === 'https://www.alvareza.my.id' || rawOrigin === 'http://www.alvareza.my.id'
        ? 'https://alvareza.my.id'
        : rawOrigin;
    const fallbackBaseUrl = 'https://alvareza.my.id';
    let absoluteImageUrl = `${fallbackBaseUrl}/gambar/metatag.webp`;

    const normalizedPath = (canonicalPath || '').toLowerCase();
    const isAdmin =
      pageType === 'admin' ||
      normalizedPath.includes('admin') ||
      normalizedPath.includes('tools') ||
      normalizedPath.includes('pg=adm') ||
      (normalizedPath.includes('search') && normalizedPath.includes('admin')) ||
      (normalizedPath.includes('sr') && normalizedPath.includes('adm'));
    const isAcademic =
      pageType === 'academic' ||
      normalizedPath.includes('akademik') ||
      normalizedPath.includes('f=a') ||
      normalizedPath.includes('skl') ||
      normalizedPath.includes('transkrip') ||
      normalizedPath.includes('trk') ||
      normalizedPath.includes('ijazah') ||
      normalizedPath.includes('ijz');
    const isPortfolio =
      pageType === 'portfolio' ||
      normalizedPath.includes('portofolio') ||
      normalizedPath.includes('portfolio') ||
      normalizedPath.includes('f=p');
    const isCertification =
      pageType === 'certifications' ||
      normalizedPath.includes('sertifikasi') ||
      normalizedPath.includes('sertifikat') ||
      normalizedPath.includes('certification') ||
      normalizedPath.includes('f=s');

    const isAwards =
      pageType === 'awards' ||
      normalizedPath.includes('penghargaan') ||
      normalizedPath.includes('award') ||
      normalizedPath.includes('f=awd');

    const isIdentity =
      normalizedPath.includes('identitas') ||
      normalizedPath.includes('f=id') ||
      normalizedPath.includes('f=ft') ||
      normalizedPath.includes('foto') ||
      normalizedPath.includes('ktp') ||
      normalizedPath.includes('npwp') ||
      normalizedPath.includes('bpjs') ||
      normalizedPath.includes('kk');

    let title = isAdmin ? 'Digital Profile' : 'Alvareza Hilka Pratama';
    let description = isAdmin
      ? (language === 'en'
          ? 'Digital Profile ATS Resume Builder & Job Application Dispatcher Workspace.'
          : 'Workspace Digital Profile: ATS CV Builder dan sistem pengiriman lamaran email terdistribusi.')
      : (language === 'en'
          ? 'Professional ATS-Friendly CV & Portfolio Platform. Customize specific job role presets, adjust layout and theme, and instantly download HR-ready PDF resumes.'
          : 'Platform CV ATS-Friendly & Portfolio Professional. Kustomisasi preset peran kerja spesifik, sesuaikan tata letak dan tema, lalu unduh resume PDF siap kirim ke HRD instan.');

    let ogType = isFullPdf ? 'profile' : 'website';

    if (isAcademic) {
      const isSmkTranskrip =
        normalizedPath.includes('smk-transkrip') || normalizedPath.includes('smk-trk');
      const isSmkIjazah =
        normalizedPath.includes('smk-ijazah') ||
        normalizedPath.includes('smk-ijz') ||
        (normalizedPath.includes('smk') && !isSmkTranskrip) ||
        normalizedPath.includes('ijazah');
      const isS1Transkrip =
        !isSmkTranskrip &&
        (normalizedPath.includes('transkrip') || normalizedPath.includes('trk'));
      const isS1Skl = normalizedPath.includes('skl');

      ogType = 'website';
      if (isSmkTranskrip) {
        title =
          language === 'en'
            ? 'Official Vocational School Transcript (SMKN Kiarapedes) — Alvareza Hilka Pratama'
            : 'Transkrip Nilai SMK Resmi (SMKN Kiarapedes) — Alvareza Hilka Pratama';
        description =
          language === 'en'
            ? 'Official Vocational High School (SMK Negeri Kiarapedes - Accounting) Academic Transcript of Alvareza Hilka Pratama.'
            : 'Daftar Nilai & Transkrip Nilai resmi SMK Negeri Kiarapedes (Akuntansi) - Alvareza Hilka Pratama.';
      } else if (isSmkIjazah) {
        title =
          language === 'en'
            ? 'Official Vocational School Diploma (Ijazah SMKN Kiarapedes) — Alvareza Hilka Pratama'
            : 'Ijazah SMK Resmi (SMKN Kiarapedes) — Alvareza Hilka Pratama';
        description =
          language === 'en'
            ? 'Official Vocational High School Diploma (Ijazah SMK Negeri Kiarapedes - Accounting) of Alvareza Hilka Pratama.'
            : 'Ijazah resmi SMK Negeri Kiarapedes (Program Keahlian Akuntansi) - Alvareza Hilka Pratama.';
      } else if (isS1Transkrip) {
        title =
          language === 'en'
            ? 'Official S1 Academic Transcript — Alvareza Hilka Pratama, S.M.'
            : 'Transkrip Nilai Akademik S1 Resmi — Alvareza Hilka Pratama, S.M.';
        description =
          language === 'en'
            ? 'Official Academic Transcript of Alvareza Hilka Pratama, S.M. (Bachelor of Management, STIE Wibawa Karta Raharja).'
            : 'Transkrip Nilai Akademik resmi Program Studi S1 Manajemen, STIE Wibawa Karta Raharja (STIE Wikara) - Alvareza Hilka Pratama, S.M.';
      } else if (isS1Skl) {
        title =
          language === 'en'
            ? 'Official S1 Graduation Certificate (SKL) — Alvareza Hilka Pratama, S.M.'
            : 'Surat Keterangan Lulus (SKL) S1 Resmi — Alvareza Hilka Pratama, S.M.';
        description =
          language === 'en'
            ? 'Official Graduation Certificate (Surat Keterangan Lulus) of Alvareza Hilka Pratama, S.M. (STIE Wibawa Karta Raharja).'
            : 'Surat Keterangan Lulus (SKL) resmi Program Studi S1 Manajemen, STIE Wibawa Karta Raharja (STIE Wikara) - Alvareza Hilka Pratama, S.M.';
      } else {
        title =
          language === 'en'
            ? 'Official Academic Credentials (S1 & SMK) — Alvareza Hilka Pratama, S.M.'
            : 'Berkas Akademik Resmi (S1 & SMK) — Alvareza Hilka Pratama, S.M.';
        description =
          language === 'en'
            ? 'Complete official academic credentials (S1 SKL, S1 Transcript, SMK Diploma & SMK Transcript) of Alvareza Hilka Pratama, S.M.'
            : 'Berkas akademik resmi lengkap (SKL S1 & Transkrip STIE Wikara, Ijazah & Transkrip Nilai SMK Negeri Kiarapedes) - Alvareza Hilka Pratama, S.M.';
      }
    } else if (isPortfolio) {
      absoluteImageUrl = `${fallbackBaseUrl}/gambar/metatag.webp`;
      ogType = 'website';
      const presetLabel = presetCode ? ` [${presetCode.toUpperCase()}]` : '';
      title =
        language === 'en'
          ? `Executive Portfolio & Digital Solutions${presetLabel} — Alvareza Hilka Pratama`
          : `Portofolio Eksekutif & Solusi Digital${presetLabel} — Alvareza Hilka Pratama`;
      description =
        language === 'en'
          ? 'Executive portfolio and digital solutions showcase of Alvareza Hilka Pratama: 50+ custom web apps, workflow automation, operational optimization, and integrated ERP architectures.'
          : 'Portofolio eksekutif dan showcase solusi digital Alvareza Hilka Pratama: 50+ aplikasi web kustom, otomatisasi operasional, sistem ERP terintegrasi, dan rekam jejak 100+ proyek komersial.';
    } else if (isCertification) {
      absoluteImageUrl = `${fallbackBaseUrl}/gambar/metatag.webp`;
      ogType = 'website';
      const presetLabel = presetCode ? ` [${presetCode.toUpperCase()}]` : '';
      title =
        language === 'en'
          ? `Professional Certifications & Licenses${presetLabel} — Alvareza Hilka Pratama`
          : `Sertifikasi Resmi & Lisensi Profesi${presetLabel} — Alvareza Hilka Pratama`;
      description =
        language === 'en'
          ? 'Verified professional certifications and industry licenses of Alvareza Hilka Pratama: MarkPlus Institute Certified HR Specialist (Grade A), Six Sigma White Belt CSSC USA, Saylor Academy IACET, and Google Certified.'
          : 'Daftar sertifikasi kompetensi industri resmi Alvareza Hilka Pratama: MarkPlus Institute Certified HR Specialist (Grade A), Six Sigma White Belt CSSC USA, Saylor Academy IACET, dan Google Certified.';
    } else if (isAwards) {
      absoluteImageUrl = `${fallbackBaseUrl}/gambar/metatag.webp`;
      ogType = 'website';
      title =
        language === 'en'
          ? 'Achievements & Awards Credentials — Alvareza Hilka Pratama'
          : 'Sertifikat Penghargaan & Prestasi — Alvareza Hilka Pratama';
      description =
        language === 'en'
          ? 'Official achievement credentials and awards of Alvareza Hilka Pratama: Duta GenRe Purwakarta Winner, Governor Cup WSC, Student Council President, and academic recognitions.'
          : 'Daftar sertifikat piagam penghargaan dan prestasi resmi Alvareza Hilka Pratama: Juara 1 Duta GenRe, Event Manager WSC Piala Gubernur Jabar, Ketua BEM, dan kejuaraan tingkat daerah.';
    } else if (isIdentity) {
      absoluteImageUrl = `${fallbackBaseUrl}/gambar/metatag.webp`;
      ogType = 'profile';
      const isFoto = normalizedPath.includes('foto');
      if (isFoto) {
        title = language === 'en' ? 'Official Formal Photos — Alvareza Hilka Pratama' : 'Pas Foto Formal Resmi — Alvareza Hilka Pratama';
        description = language === 'en' ? 'Official formal passport photos (3x4, 4x6, half-body) of Alvareza Hilka Pratama.' : 'Pas foto formal resmi (3x4, 4x6, setengah badan) Alvareza Hilka Pratama siap cetak.';
      } else {
        title = language === 'en' ? 'Identity Documents — Alvareza Hilka Pratama' : 'Dokumen Identitas Resmi — Alvareza Hilka Pratama';
        description = language === 'en' ? 'Official identity documents (KTP, NPWP, BPJS, KK, Photos) of Alvareza Hilka Pratama.' : 'Dokumen identitas resmi (KTP, NPWP, BPJS, Kartu Keluarga, Pas Foto) Alvareza Hilka Pratama.';
      }
    } else if (isFullPdf) {
      if (
        canonicalPath === '/cv' ||
        canonicalPath === '/preview?file=cv' ||
        normalizedPath.includes('file=cv') ||
        !presetCode ||
        presetCode.toLowerCase() === 'opt' ||
        presetCode.toLowerCase() === 'optimal'
      ) {
        title = 'My Professional CV — Alvareza Hilka Pratama';
        description =
          language === 'en'
            ? 'Official ATS-friendly Curriculum Vitae (CV) of Alvareza Hilka Pratama. Business Operations & Certified HR Specialist. Proven track record in supervising 13 retail outlets, coordinating 6 divisions, and 100+ commercial projects.'
            : 'Curriculum Vitae (CV) ATS-Friendly resmi Alvareza Hilka Pratama. Business Operations & Certified HR Specialist. Rekam jejak supervisi 13 gerai ritel, koordinasi 6 divisi, 100+ proyek komersial, dan sertifikasi IACET & Six Sigma.';
      } else {
        const codeDisplay = presetCode ? presetCode.toUpperCase() : 'OPTIMAL';
        const roleDisplay = presetTitle ? ` - ${presetTitle}` : '';
        title = `Curriculum Vitae (CV) ATS - Alvareza H. Pratama (${codeDisplay}${roleDisplay}) | Digital Profile`;
        description =
          language === 'en'
            ? `View official ATS-friendly Curriculum Vitae (CV) of Alvareza H. Pratama for ${roleDisplay}. Verified industry standard format, ready to print and download directly as PDF.`
            : `Lihat pratinjau Curriculum Vitae (CV) ATS-Friendly resmi Alvareza H. Pratama untuk posisi ${roleDisplay}. Format standar industri terverifikasi, siap cetak dan diunduh langsung format PDF.`;
      }
    }

    const rawHref = window.location.href;
    const normalizedHref = rawHref.replace(/^https?:\/\/www\.alvareza\.my\.id/i, 'https://alvareza.my.id');
    const currentUrl = canonicalPath
      ? `${origin}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`
      : normalizedHref;

    // 1. Update Document Title
    document.title = title;

    // 2. Dispatch GA4 page_view event if gtag is loaded
    if (typeof window !== 'undefined' && typeof (window as any).gtag === 'function') {
      try {
        (window as any).gtag('event', 'page_view', {
          page_title: title,
          page_location: currentUrl,
          page_path: canonicalPath || window.location.pathname,
        });
      } catch {
        // Ignore analytics tracking errors
      }
    }

    // Helper to safely set/update meta tag
    const updateMeta = (nameOrProp: 'name' | 'property', key: string, content: string) => {
      let meta = document.querySelector(`meta[${nameOrProp}="${key}"]`);
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(nameOrProp, key);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    // Primary Meta Tags
    updateMeta('name', 'title', title);
    updateMeta('name', 'description', description);

    // OpenGraph
    const imageType = absoluteImageUrl.endsWith('.webp') ? 'image/webp' : 'image/jpeg';
    updateMeta('property', 'og:type', ogType);
    updateMeta('property', 'og:title', title);
    updateMeta('property', 'og:description', description);
    updateMeta('property', 'og:url', currentUrl);
    updateMeta('property', 'og:image', absoluteImageUrl);
    updateMeta('property', 'og:image:secure_url', absoluteImageUrl);
    updateMeta('property', 'og:image:type', imageType);
    updateMeta('property', 'og:image:width', '1200');
    updateMeta('property', 'og:image:height', '630');
    updateMeta('property', 'og:image:alt', title);
    updateMeta('property', 'og:site_name', 'Digital Profile');

    // Google Search Thumbnail & Visual Snippet Meta Tags
    updateMeta('name', 'thumbnail', absoluteImageUrl);
    updateMeta('name', 'image', absoluteImageUrl);

    // Twitter Card
    updateMeta('name', 'twitter:title', title);
    updateMeta('name', 'twitter:description', description);
    updateMeta('name', 'twitter:url', currentUrl);
    updateMeta('name', 'twitter:image', absoluteImageUrl);
    updateMeta('name', 'twitter:image:alt', title);
    updateMeta('name', 'twitter:card', 'summary_large_image');

    // Canonical link
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', currentUrl);

    // Direct image_src link
    let imageSrc = document.querySelector('link[rel="image_src"]');
    if (!imageSrc) {
      imageSrc = document.createElement('link');
      imageSrc.setAttribute('rel', 'image_src');
      document.head.appendChild(imageSrc);
    }
    imageSrc.setAttribute('href', absoluteImageUrl);

    // Dynamic PWA Web App Manifest: switch between /manifest.json and /manifest-admin.json
    const manifestHref = isAdmin ? '/manifest-admin.json' : '/manifest.json';
    let manifestEl = document.querySelector('link[rel="manifest"]');
    if (!manifestEl) {
      manifestEl = document.createElement('link');
      manifestEl.setAttribute('rel', 'manifest');
      document.head.appendChild(manifestEl);
    }
    manifestEl.setAttribute('id', 'app-manifest');
    manifestEl.setAttribute('href', manifestHref);

    // Update iOS and Android mobile web app title
    const appTitle = isAdmin ? 'Digital Profile Admin' : 'Digital Profile';
    updateMeta('name', 'apple-mobile-web-app-title', appTitle);
    updateMeta('name', 'application-name', appTitle);
  }, [enabled, isFullPdf, pageType, presetCode, presetTitle, canonicalPath, language]);
};
