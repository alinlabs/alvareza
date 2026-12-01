import React, { lazy, Suspense, useState, useEffect, useCallback, useMemo } from 'react';
import { LanguageProvider, useLanguage } from './context/bahasa';
import { resolvePresetFromQuery } from './data/preset/config/konfigurasi-peran';
import { useMetaTags } from './hooks/useMetaTags';
import { ExecutiveLandingPage } from './pages/executive';
import { decodeRoute, autoCorrectLocationToShort } from './utils/shortLinkCodec';
import { DirectDownloadMode } from './config/config-filename';
import {
  AcademicViewSelection,
  resolveAcademicDocFromUrl,
  resolveAkademikSpesifik,
  resolveIdentitasSpesifik,
  resolvePhotoSizeFromParam,
} from './utils/spesifikParamResolver';

const FullViewContainer = lazy(() => import('./pages/full-view'));
const ToolsWorkspacePage = lazy(() => import('./pages/admin/main'));

const RouteChunkFallback: React.FC = () => (
  <div className="min-h-screen w-full flex items-center justify-center bg-white dark:bg-slate-950">
    <div className="w-7 h-7 rounded-full border-2 border-slate-200 dark:border-slate-800 border-t-blue-600 animate-spin" />
  </div>
);

interface InitialRouteState {
  isFullPagePdf: boolean;
  isPortfolioView: boolean;
  isCertificationView: boolean;
  isAwardsView: boolean;
  isAcademicView: boolean;
  isIdentityView: boolean;
  isToolsView: boolean;
  academicDocId: AcademicViewSelection;
  fullPagePresetKey: string;
  portfolioPresetKey: string;
  certificationPresetKey: string;
  initialPreset: string;
  directDownloadMode: DirectDownloadMode | null;
}

function buildExecutiveRedirectUrl(urlParams?: URLSearchParams): string {
  const params =
    urlParams ||
    (typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams());
  const rawLang = (params.get('lang') || params.get('lng') || params.get('language') || params.get('bahasa') || '')
    .toLowerCase()
    .trim();
  const targetLang = rawLang === 'en' || rawLang === 'english' ? 'en' : 'in';

  const rawMode = (params.get('mode') || params.get('theme') || params.get('th') || '').toLowerCase().trim();
  let targetMode = rawMode === 'dark' ? 'dark' : rawMode === 'light' ? 'light' : '';
  if (!targetMode && typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem('digitalprofile_theme_preference');
      if (saved === 'dark' || saved === 'light') targetMode = saved;
    } catch {}
  }
  const modePart = targetMode ? `&mode=${targetMode}` : '';
  return `/search?page=executive&lang=${targetLang}${modePart}`;
}

function isValidPresetParamIfProvided(urlParams: URLSearchParams): boolean {
  const keys = ['pr', 'preset', 'role'] as const;
  for (const key of keys) {
    if (urlParams.has(key)) {
      const val = (urlParams.get(key) || '').trim();
      if (!val) return false;
      const lower = val.toLowerCase();
      if (lower === 'all' || lower === 'semua' || lower === 'optimal' || lower === 'opt') {
        continue;
      }
      if (!resolvePresetFromQuery(val)) {
        return false;
      }
    }
  }
  return true;
}

function isValidAcademicUrlParams(urlParams: URLSearchParams): boolean {
  const keys = ['spec', 'spesifik', 'spesifikasi', 'doc', 'type'] as const;
  for (const key of keys) {
    if (urlParams.has(key)) {
      const val = (urlParams.get(key) || '').trim();
      if (!val || !resolveAkademikSpesifik(val)) {
        return false;
      }
    }
  }
  return true;
}

function isValidIdentityUrlParams(urlParams: URLSearchParams, isFotoFile: boolean): boolean {
  for (const key of ['sz', 'size'] as const) {
    if (urlParams.has(key)) {
      const val = (urlParams.get(key) || '').trim();
      if (!val) return false;
      const lower = val.toLowerCase();
      if (lower !== 'all' && lower !== 'semua' && !resolvePhotoSizeFromParam(val)) {
        return false;
      }
    }
  }

  for (const key of ['spec', 'spesifik', 'spesifikasi', 'doc', 'type'] as const) {
    if (urlParams.has(key)) {
      const val = (urlParams.get(key) || '').trim();
      if (!val) return false;
      const lower = val.toLowerCase();
      if (lower === 'all' || lower === 'semua') continue;
      const resolvedSpec = resolveIdentitasSpesifik(val);
      const resolvedSize = resolvePhotoSizeFromParam(val);
      if (!resolvedSpec && !resolvedSize) {
        return false;
      }
      if (isFotoFile && resolvedSpec !== 'foto' && !resolvedSize) {
        return false;
      }
    }
  }

  return true;
}

function getInitialRouteState(): InitialRouteState {
  const defaultState: InitialRouteState = {
    isFullPagePdf: false,
    isPortfolioView: false,
    isCertificationView: false,
    isAwardsView: false,
    isAcademicView: false,
    isIdentityView: false,
    isToolsView: false,
    academicDocId: 'all',
    fullPagePresetKey: 'optimal',
    portfolioPresetKey: 'all',
    certificationPresetKey: 'all',
    initialPreset: 'optimal',
    directDownloadMode: null,
  };

  if (typeof window === 'undefined') {
    return defaultState;
  }

  const decoded = decodeRoute();
  const { canonicalPathname, pageParam, fileParam, presetParam, hasDownloadParam, downloadParam, isDownloadParamValid } = decoded;

  const rawPath = typeof window !== 'undefined'
    ? window.location.pathname.replace(/^\/+/, '').replace(/\/+$/, '').trim().toLowerCase()
    : '';
  const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
  const rawPage = (urlParams.get('page') || urlParams.get('pages') || '').trim().toLowerCase();
  const rawPg = (urlParams.get('pg') || '').trim().toLowerCase();
  const rawPwa = (urlParams.get('pwa') || '').trim().toLowerCase();

  // Direct-link download hanya diperbolehkan pada rute Full View (/preview atau /prev).
  // Jika ?download= atau ?dl= dipanggil di luar Full View, kembalikan ke halaman Executive.
  if (canonicalPathname !== 'preview' && hasDownloadParam) {
    try {
      window.history.replaceState({}, '', buildExecutiveRedirectUrl(urlParams));
    } catch {}
    return defaultState;
  }

  const isExactAdminRoute =
    rawPath === 'admin' ||
    rawPath.startsWith('admin/') ||
    rawPath === 'tools' ||
    rawPath.startsWith('tools/') ||
    rawPwa === 'admin' ||
    ((canonicalPathname === 'search' || rawPath === '') && (rawPage === 'admin' || rawPage === 'a' || rawPg === 'adm' || rawPg === 'admin' || rawPg === 'a'));

  // 1. Authorized Admin Workspace routes (without persisting admin privilege in localStorage)
  if (isExactAdminRoute) {
    return {
      ...defaultState,
      isToolsView: true,
    };
  }

  // 2. Strictly authorized Executive / Profile Page: /search?page=executive OR /search?page=profile OR /sr?pg=exec OR /sr?pg=prf
  if (
    canonicalPathname === 'search' &&
    (pageParam === 'executive' || pageParam === 'profile' || pageParam === 'exec' || pageParam === 'ex')
  ) {
    return defaultState;
  }

  // 3. Strictly authorized Standardized PDF Previews: /preview?file=... OR /prev?f=...
  if (canonicalPathname === 'preview') {
    if (!isDownloadParamValid) {
      try {
        window.history.replaceState({}, '', buildExecutiveRedirectUrl(urlParams));
      } catch {}
      return defaultState;
    }

    if (fileParam === 'portofolio' || fileParam === 'portfolio' || fileParam === 'p') {
      if (!isValidPresetParamIfProvided(urlParams)) {
        try {
          window.history.replaceState({}, '', buildExecutiveRedirectUrl(urlParams));
        } catch {}
        return defaultState;
      }
      const resolved = presetParam ? resolvePresetFromQuery(presetParam) : 'all';
      return {
        ...defaultState,
        isPortfolioView: true,
        portfolioPresetKey: resolved || 'all',
        initialPreset: resolved || 'optimal',
        directDownloadMode: downloadParam,
      };
    }

    if (
      fileParam === 'sertifikasi' ||
      fileParam === 'certification' ||
      fileParam === 'sertifikat' ||
      fileParam === 's'
    ) {
      if (!isValidPresetParamIfProvided(urlParams)) {
        try {
          window.history.replaceState({}, '', buildExecutiveRedirectUrl(urlParams));
        } catch {}
        return defaultState;
      }
      const resolved = presetParam ? resolvePresetFromQuery(presetParam) : 'all';
      return {
        ...defaultState,
        isCertificationView: true,
        certificationPresetKey: resolved || 'all',
        initialPreset: resolved || 'optimal',
        directDownloadMode: downloadParam,
      };
    }

    if (
      fileParam === 'penghargaan' ||
      fileParam === 'award' ||
      fileParam === 'awards' ||
      fileParam === 'prestasi' ||
      fileParam === 'awd'
    ) {
      return {
        ...defaultState,
        isAwardsView: true,
        directDownloadMode: downloadParam,
      };
    }

    if (fileParam === 'akademik' || fileParam === 'academic' || fileParam === 'a') {
      if (!isValidAcademicUrlParams(urlParams)) {
        try {
          window.history.replaceState({}, '', buildExecutiveRedirectUrl(urlParams));
        } catch {}
        return defaultState;
      }
      const docId = resolveAcademicDocFromUrl();
      return {
        ...defaultState,
        isAcademicView: true,
        academicDocId: docId,
        directDownloadMode: downloadParam,
      };
    }

    if (
      fileParam === 'identitas' ||
      fileParam === 'identity' ||
      fileParam === 'foto' ||
      fileParam === 'pas-foto' ||
      fileParam === 'id' ||
      fileParam === 'ft'
    ) {
      const isFotoFile = fileParam === 'foto' || fileParam === 'pas-foto' || fileParam === 'ft';
      if (!isValidIdentityUrlParams(urlParams, isFotoFile)) {
        try {
          window.history.replaceState({}, '', buildExecutiveRedirectUrl(urlParams));
        } catch {}
        return defaultState;
      }
      return {
        ...defaultState,
        isIdentityView: true,
        directDownloadMode: downloadParam,
      };
    }

    if (fileParam === 'cv') {
      if (!isValidPresetParamIfProvided(urlParams)) {
        try {
          window.history.replaceState({}, '', buildExecutiveRedirectUrl(urlParams));
        } catch {}
        return defaultState;
      }
      const resolved = presetParam ? resolvePresetFromQuery(presetParam) : null;
      const activeKey = resolved || 'optimal';
      return {
        ...defaultState,
        isFullPagePdf: true,
        fullPagePresetKey: activeKey,
        initialPreset: activeKey,
        directDownloadMode: downloadParam,
      };
    }

    // Invalid or missing file parameter on /preview -> redirect cleanly to Executive page
    try {
      window.history.replaceState({}, '', buildExecutiveRedirectUrl(urlParams));
    } catch {}
    return defaultState;
  }

  // 4. Any old / legacy link access:
  // e.g. /?pages=admin, /?page=admin, /admin, /tools, /cv, /portofolio, /sertifikasi, /akademik, /identitas, /[preset-slug]
  // Block access and clean URL to executive landing so legacy links are NOT accessible:
  const pathname = window.location.pathname.replace(/^\/+/, '').trim().toLowerCase();
  const params = new URLSearchParams(window.location.search);
  if (
    (pathname && pathname !== 'search' && pathname !== 'sr' && pathname !== 'preview' && pathname !== 'prev') ||
    params.has('pages') ||
    (params.has('page') && pageParam !== 'admin' && pageParam !== 'executive' && pageParam !== 'profile') ||
    params.has('admin')
  ) {
    try {
      window.history.replaceState({}, '', '/search?page=executive&lang=in');
    } catch {}
    return defaultState;
  }

  // 5. Default Public Landing Page: direct link to /search?page=executive
  const rawLang = (params.get('lang') || params.get('lng') || params.get('language') || params.get('bahasa') || '').toLowerCase().trim();
  const targetLang = (rawLang === 'en' || rawLang === 'english') ? 'en' : 'in';

  const rawMode = (params.get('mode') || params.get('theme') || params.get('th') || '').toLowerCase().trim();
  let targetMode = rawMode === 'dark' ? 'dark' : rawMode === 'light' ? 'light' : '';
  if (!targetMode) {
    try {
      const saved = localStorage.getItem('digitalprofile_theme_preference');
      if (saved === 'dark' || saved === 'light') targetMode = saved;
    } catch {}
  }
  const modePart = targetMode ? `&mode=${targetMode}` : '';
  const targetUrl = `/search?page=executive&lang=${targetLang}${modePart}`;

  try {
    window.history.replaceState(null, '', targetUrl);
  } catch {}

  const p = (params.get('pr') || params.get('preset') || params.get('role') || params.get('p') || '').trim().toLowerCase();
  const resolved = p ? resolvePresetFromQuery(p) : null;
  return {
    ...defaultState,
    initialPreset: resolved || 'optimal',
  };
}

function MainApp() {
  const { language } = useLanguage();
  const initialRoute = useMemo(() => getInitialRouteState(), []);

  const [isFullPagePdf, setIsFullPagePdf] = useState(initialRoute.isFullPagePdf);
  const [isPortfolioView, setIsPortfolioView] = useState(initialRoute.isPortfolioView);
  const [isCertificationView, setIsCertificationView] = useState(initialRoute.isCertificationView);
  const [isAwardsView, setIsAwardsView] = useState(initialRoute.isAwardsView);
  const [isAcademicView, setIsAcademicView] = useState(initialRoute.isAcademicView);
  const [isIdentityView, setIsIdentityView] = useState(initialRoute.isIdentityView);
  const [isToolsView, setIsToolsView] = useState(initialRoute.isToolsView);
  const [academicDocId, setAcademicDocId] = useState<AcademicViewSelection>(initialRoute.academicDocId);
  const [fullPagePresetKey, setFullPagePresetKey] = useState<string>(initialRoute.fullPagePresetKey);
  const [portfolioPresetKey, setPortfolioPresetKey] = useState<string>(initialRoute.portfolioPresetKey);
  const [certificationPresetKey, setCertificationPresetKey] = useState<string>(initialRoute.certificationPresetKey);
  const [directDownloadMode, setDirectDownloadMode] = useState<DirectDownloadMode | null>(initialRoute.directDownloadMode);

  // Check if admin route is active strictly from URL path/query tokens
  const computeIsAdminRoute = useCallback((): boolean => {
    if (typeof window === 'undefined') return false;
    const decoded = decodeRoute();
    const rawPath = window.location.pathname.replace(/^\/+/, '').replace(/\/+$/, '').trim().toLowerCase();
    const urlParams = new URLSearchParams(window.location.search);
    const rawPage = (urlParams.get('page') || urlParams.get('pages') || '').trim().toLowerCase();
    const rawPg = (urlParams.get('pg') || '').trim().toLowerCase();
    const rawPwa = (urlParams.get('pwa') || '').trim().toLowerCase();
    return (
      rawPath === 'admin' ||
      rawPath.startsWith('admin/') ||
      rawPath === 'tools' ||
      rawPath.startsWith('tools/') ||
      rawPwa === 'admin' ||
      (decoded.canonicalPathname === 'search' && (decoded.pageParam === 'admin' || decoded.pageParam === 'a')) ||
      ((decoded.canonicalPathname === 'search' || rawPath === '') &&
        (rawPage === 'admin' || rawPage === 'a' || rawPg === 'adm' || rawPg === 'admin' || rawPg === 'a'))
    );
  }, []);

  const [isAdmin, setIsAdmin] = useState<boolean>(() => computeIsAdminRoute());

  useEffect(() => {
    const handleCheckAdmin = () => {
      setIsAdmin(computeIsAdminRoute());
    };

    handleCheckAdmin();
    window.addEventListener('popstate', handleCheckAdmin);
    return () => window.removeEventListener('popstate', handleCheckAdmin);
  }, [computeIsAdminRoute]);

  // Dynamic meta tags for the main web builder interface (only active when on builder/landing)
  useMetaTags({
    enabled: !isFullPagePdf && !isPortfolioView && !isCertificationView && !isAwardsView && !isAcademicView && !isIdentityView,
    isFullPdf: false,
    pageType: isToolsView ? 'admin' : 'home',
    canonicalPath: isToolsView ? '/search?page=admin' : '/search?page=executive',
    language,
  });

  // Parse direct route path
  const checkRoutePath = useCallback(() => {
    if (typeof window === 'undefined') return;

    // Auto-correct any long link in browser address bar to short URL
    autoCorrectLocationToShort();

    const decoded = decodeRoute();
    const { canonicalPathname, pageParam, fileParam, presetParam, hasDownloadParam, downloadParam, isDownloadParamValid } = decoded;

    const urlParams = new URLSearchParams(window.location.search);
    const rawPage = (urlParams.get('page') || urlParams.get('pages') || '').trim().toLowerCase();
    const rawPg = (urlParams.get('pg') || '').trim().toLowerCase();

    const redirectToExecutive = () => {
      try {
        window.history.replaceState({}, '', buildExecutiveRedirectUrl(urlParams));
      } catch {}
      setIsToolsView(false);
      setIsFullPagePdf(false);
      setIsPortfolioView(false);
      setIsCertificationView(false);
      setIsAwardsView(false);
      setIsAcademicView(false);
      setIsIdentityView(false);
      setIsAdmin(false);
      setDirectDownloadMode(null);
    };

    // Direct-link download hanya valid di rute Full View (/preview atau /prev)
    if (canonicalPathname !== 'preview' && hasDownloadParam) {
      redirectToExecutive();
      return;
    }

    // 1. Authorized Admin Workspace
    if (computeIsAdminRoute()) {
      setIsToolsView(true);
      setIsFullPagePdf(false);
      setIsPortfolioView(false);
      setIsCertificationView(false);
      setIsAwardsView(false);
      setIsAcademicView(false);
      setIsIdentityView(false);
      setIsAdmin(true);
      setDirectDownloadMode(null);
      return;
    }

    // 2. Executive Page: /search?page=executive OR /search?page=profile OR /sr?pg=exec OR /sr?pg=ex
    if (
      (canonicalPathname === 'search' && (pageParam === 'executive' || pageParam === 'profile' || pageParam === 'exec' || pageParam === 'ex')) ||
      rawPage === 'executive' ||
      rawPg === 'exec' ||
      rawPg === 'ex'
    ) {
      setIsToolsView(false);
      setIsFullPagePdf(false);
      setIsPortfolioView(false);
      setIsCertificationView(false);
      setIsAwardsView(false);
      setIsAcademicView(false);
      setIsIdentityView(false);
      setIsAdmin(false);
      setDirectDownloadMode(null);
      return;
    }

    // 3. Strictly authorized Standardized PDF Previews: /preview?file=... or /prev?f=...
    if (canonicalPathname === 'preview') {
      if (!isDownloadParamValid) {
        redirectToExecutive();
        return;
      }

      if (fileParam === 'portofolio' || fileParam === 'portfolio' || fileParam === 'p') {
        if (!isValidPresetParamIfProvided(urlParams)) {
          redirectToExecutive();
          return;
        }
        const resolved = presetParam ? resolvePresetFromQuery(presetParam) : 'all';
        setPortfolioPresetKey(resolved || 'all');
        setDirectDownloadMode(downloadParam);
        setIsPortfolioView(true);
        setIsFullPagePdf(false);
        setIsCertificationView(false);
        setIsAwardsView(false);
        setIsAcademicView(false);
        setIsIdentityView(false);
        setIsToolsView(false);
        return;
      }

      if (
        fileParam === 'sertifikasi' ||
        fileParam === 'sertifikat' ||
        fileParam === 'certification' ||
        fileParam === 'certifications' ||
        fileParam === 's'
      ) {
        if (!isValidPresetParamIfProvided(urlParams)) {
          redirectToExecutive();
          return;
        }
        const resolved = presetParam ? resolvePresetFromQuery(presetParam) : 'all';
        setCertificationPresetKey(resolved || 'all');
        setDirectDownloadMode(downloadParam);
        setIsCertificationView(true);
        setIsPortfolioView(false);
        setIsAwardsView(false);
        setIsFullPagePdf(false);
        setIsAcademicView(false);
        setIsIdentityView(false);
        setIsToolsView(false);
        return;
      }

      if (
        fileParam === 'penghargaan' ||
        fileParam === 'award' ||
        fileParam === 'awards' ||
        fileParam === 'prestasi' ||
        fileParam === 'awd'
      ) {
        setDirectDownloadMode(downloadParam);
        setIsAwardsView(true);
        setIsCertificationView(false);
        setIsPortfolioView(false);
        setIsAcademicView(false);
        setIsIdentityView(false);
        setIsFullPagePdf(false);
        setIsToolsView(false);
        return;
      }

      if (fileParam === 'akademik' || fileParam === 'academic' || fileParam === 'a') {
        if (!isValidAcademicUrlParams(urlParams)) {
          redirectToExecutive();
          return;
        }
        const docId = resolveAcademicDocFromUrl();
        setAcademicDocId(docId);
        setDirectDownloadMode(downloadParam);
        setIsAcademicView(true);
        setIsPortfolioView(false);
        setIsCertificationView(false);
        setIsAwardsView(false);
        setIsFullPagePdf(false);
        setIsIdentityView(false);
        setIsToolsView(false);
        return;
      }

      if (
        fileParam === 'identitas' ||
        fileParam === 'identity' ||
        fileParam === 'foto' ||
        fileParam === 'pas-foto' ||
        fileParam === 'id' ||
        fileParam === 'ft'
      ) {
        const isFotoFile = fileParam === 'foto' || fileParam === 'pas-foto' || fileParam === 'ft';
        if (!isValidIdentityUrlParams(urlParams, isFotoFile)) {
          redirectToExecutive();
          return;
        }
        setDirectDownloadMode(downloadParam);
        setIsIdentityView(true);
        setIsAcademicView(false);
        setIsPortfolioView(false);
        setIsCertificationView(false);
        setIsAwardsView(false);
        setIsFullPagePdf(false);
        setIsToolsView(false);
        return;
      }

      if (fileParam === 'cv') {
        if (!isValidPresetParamIfProvided(urlParams)) {
          redirectToExecutive();
          return;
        }
        const resolved = presetParam ? resolvePresetFromQuery(presetParam) : null;
        const activeKey = resolved || 'optimal';
        setFullPagePresetKey(activeKey);
        setDirectDownloadMode(downloadParam);
        setIsFullPagePdf(true);
        setIsPortfolioView(false);
        setIsCertificationView(false);
        setIsAwardsView(false);
        setIsAcademicView(false);
        setIsIdentityView(false);
        setIsToolsView(false);
        return;
      }

      // Invalid file parameter on preview -> redirect cleanly to Executive page
      redirectToExecutive();
      return;
    }

    // 4. Default / root or legacy link redirect to Executive page
    const pathname = window.location.pathname.replace(/^\/+/, '').trim().toLowerCase();
    const params = new URLSearchParams(window.location.search);
    if (pathname === 'search' && (params.get('page') === 'executive' || params.get('page') === 'admin')) {
      // Valid page, keep as-is
    } else if (pathname === 'sr' && (params.get('pg') === 'exec' || params.get('pg') === 'ex' || params.get('pg') === 'a' || params.get('pg') === 'adm')) {
      // Valid short route, keep as-is
    } else {
      window.history.replaceState({}, '', buildExecutiveRedirectUrl(params));
    }

    setIsToolsView(false);
    setIsFullPagePdf(false);
    setIsPortfolioView(false);
    setIsCertificationView(false);
    setIsAwardsView(false);
    setIsAcademicView(false);
    setIsIdentityView(false);
    setIsAdmin(false);
    setDirectDownloadMode(null);
  }, [computeIsAdminRoute]);

  useEffect(() => {
    checkRoutePath();

    const handlePopState = () => {
      checkRoutePath();
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [checkRoutePath]);

  const handleNavigateHome = () => {
    if (typeof window !== 'undefined') {
      const currentMode = localStorage.getItem('digitalprofile_theme_preference') === 'dark' ? 'dark' : 'light';
      const targetLang = language === 'en' ? 'en' : 'in';
      window.history.pushState({}, '', `/search?page=executive&lang=${targetLang}&mode=${currentMode}`);
      setIsAdmin(false);
    }
    setDirectDownloadMode(null);
    setIsToolsView(false);
    setIsFullPagePdf(false);
    setIsPortfolioView(false);
    setIsCertificationView(false);
    setIsAwardsView(false);
    setIsAcademicView(false);
    setIsIdentityView(false);
  };

  const handleNavigateToTools = () => {
    if (typeof window !== 'undefined') {
      const currentMode = localStorage.getItem('digitalprofile_theme_preference') === 'dark' ? 'dark' : 'light';
      window.history.pushState({}, '', `/search?page=admin&mode=${currentMode}`);
    }
    setDirectDownloadMode(null);
    setIsToolsView(true);
    setIsAdmin(true);
    setIsFullPagePdf(false);
    setIsPortfolioView(false);
    setIsCertificationView(false);
    setIsAwardsView(false);
    setIsAcademicView(false);
  };

  const handleNavigateToPdf = () => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/prev?f=cv');
    }
    setDirectDownloadMode(null);
    setIsFullPagePdf(true);
    setIsPortfolioView(false);
    setIsCertificationView(false);
    setIsAwardsView(false);
    setIsAcademicView(false);
    setIsIdentityView(false);
    setIsToolsView(false);
  };

  const handleNavigateToPortfolio = () => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/prev?f=p');
    }
    setDirectDownloadMode(null);
    setIsPortfolioView(true);
    setIsFullPagePdf(false);
    setIsCertificationView(false);
    setIsAwardsView(false);
    setIsAcademicView(false);
    setIsIdentityView(false);
    setIsToolsView(false);
  };

  const handleNavigateToCertifications = () => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/prev?f=s');
    }
    setDirectDownloadMode(null);
    setIsCertificationView(true);
    setIsPortfolioView(false);
    setIsAwardsView(false);
    setIsFullPagePdf(false);
    setIsAcademicView(false);
    setIsIdentityView(false);
    setIsToolsView(false);
  };

  const handleNavigateToAwards = () => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/prev?f=awd');
    }
    setDirectDownloadMode(null);
    setIsAwardsView(true);
    setIsCertificationView(false);
    setIsPortfolioView(false);
    setIsFullPagePdf(false);
    setIsAcademicView(false);
    setIsIdentityView(false);
    setIsToolsView(false);
  };

  const handleNavigateToAcademic = (docId: AcademicViewSelection = 'all') => {
    if (typeof window !== 'undefined') {
      if (docId === 'all') {
        window.history.pushState({}, '', '/prev?f=a');
      } else {
        const spec =
          docId === 'transkrip'
            ? 'trk'
            : docId === 'smk-ijazah'
            ? 'smk-ijz'
            : docId === 'smk-transkrip'
            ? 'smk-trk'
            : 'skl';
        window.history.pushState({}, '', `/prev?f=a&spec=${spec}`);
      }
    }
    setDirectDownloadMode(null);
    setAcademicDocId(docId);
    setIsAcademicView(true);
    setIsAwardsView(false);
    setIsIdentityView(false);
    setIsCertificationView(false);
    setIsPortfolioView(false);
    setIsFullPagePdf(false);
    setIsToolsView(false);
  };

  const handleNavigateToIdentity = () => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/prev?f=id');
    }
    setDirectDownloadMode(null);
    setIsIdentityView(true);
    setIsAwardsView(false);
    setIsAcademicView(false);
    setIsCertificationView(false);
    setIsPortfolioView(false);
    setIsFullPagePdf(false);
    setIsToolsView(false);
  };

  if (isIdentityView || isAcademicView || isPortfolioView || isCertificationView || isAwardsView || isFullPagePdf) {
    const activeView: 'identity' | 'academic' | 'portfolio' | 'certification' | 'awards' | 'pdf' = isIdentityView
      ? 'identity'
      : isAcademicView
      ? 'academic'
      : isPortfolioView
      ? 'portfolio'
      : isCertificationView
      ? 'certification'
      : isAwardsView
      ? 'awards'
      : 'pdf';

    const activePreset = isPortfolioView
      ? portfolioPresetKey
      : isCertificationView
      ? certificationPresetKey
      : fullPagePresetKey;

    return (
      <Suspense fallback={<RouteChunkFallback />}>
        <FullViewContainer
          activeView={activeView}
          initialPreset={activePreset}
          initialDocId={academicDocId}
          directDownloadMode={directDownloadMode}
          onNavigateToEditor={handleNavigateHome}
          onNavigateToPdf={handleNavigateToPdf}
          onNavigateToPortfolio={handleNavigateToPortfolio}
          onNavigateToCertifications={handleNavigateToCertifications}
          onNavigateToAwards={handleNavigateToAwards}
        />
      </Suspense>
    );
  }

  // Tools & Admin Workspace Page: Dimuat secara lazy dari src/pages/admin/*
  if (isToolsView) {
    return (
      <Suspense fallback={<RouteChunkFallback />}>
        <ToolsWorkspacePage
          onNavigateHome={handleNavigateHome}
          onNavigateToPdf={handleNavigateToPdf}
          onNavigateToPortfolio={handleNavigateToPortfolio}
          onNavigateToCertifications={handleNavigateToCertifications}
          onNavigateToAcademic={handleNavigateToAcademic}
          initialPreset={initialRoute.initialPreset}
          isAdmin={isAdmin}
        />
      </Suspense>
    );
  }

  // Halaman Utama: Executive Landing Page (src/pages/executive/*)
  return (
    <ExecutiveLandingPage
      onNavigateToPdf={handleNavigateToPdf}
      onNavigateToPortfolio={handleNavigateToPortfolio}
      onNavigateToCertifications={handleNavigateToCertifications}
      onNavigateToAcademic={handleNavigateToAcademic}
      onOpenBuilder={handleNavigateToTools}
      isAdmin={isAdmin}
    />
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <MainApp />
    </LanguageProvider>
  );
}
