import { Router } from 'express';
import fs from 'fs';
import path from 'path';

export const seoRouter = Router();

function resolveSafePublicFile(folder: string, rawFilename: string): string | null {
  try {
    const decoded = decodeURIComponent(rawFilename || '');
    if (!decoded || decoded.includes('\0')) return null;
    const baseDir = path.resolve(process.cwd(), 'public', folder);
    const resolved = path.resolve(baseDir, decoded);
    if (!resolved.startsWith(baseDir + path.sep)) {
      return null;
    }
    return resolved;
  } catch {
    return null;
  }
}

// Google Search Console HTML Verification File
seoRouter.get('/google80999917237409d2.html', (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send('google-site-verification: google80999917237409d2.html');
});

// Explicit Sitemap.xml Handler with canonical https://alvareza.my.id host
seoRouter.get(['/sitemap.xml', '/sitemap', '/sitemap_index.xml'], (req, res) => {
  const sitemapPath = path.join(process.cwd(), 'public', 'sitemap.xml');
  if (fs.existsSync(sitemapPath)) {
    const content = fs.readFileSync(sitemapPath, 'utf-8');
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('X-Robots-Tag', 'all, index, follow');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.send(content);
  }
  return res.status(404).send('Sitemap not found');
});

// Explicit Robots.txt Handler
seoRouter.get('/robots.txt', (req, res) => {
  const robotsPath = path.join(process.cwd(), 'public', 'robots.txt');
  if (fs.existsSync(robotsPath)) {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('X-Robots-Tag', 'all');
    return res.sendFile(robotsPath);
  }
  return res.status(404).send('Robots.txt not found');
});

// oEmbed API endpoint for rich snippet embedding
seoRouter.get('/api/oembed', (req, res) => {
  res.json({
    version: '1.0',
    type: 'rich',
    provider_name: 'Digital Profile',
    provider_url: 'https://alvareza.my.id',
    title: 'My Professional CV — Alvareza Hilka Pratama',
    author_name: 'Alvareza Hilka Pratama',
    author_url: 'https://alvareza.my.id',
    thumbnail_url: 'https://alvareza.my.id/gambar/metatag.webp',
    thumbnail_width: 1200,
    thumbnail_height: 630,
    html: '<p>Curriculum Vitae (CV) ATS-Friendly &amp; Portofolio Alvareza Hilka Pratama. Business Operations &amp; Certified HR Specialist.</p>',
    width: 600,
    height: 800,
  });
});

// Dedicated endpoint to stream academic files safely
seoRouter.get(['/api/academic-pdf/:docId', '/akademik-stream/:docId'], (req, res) => {
  const docId = (req.params.docId || '').toLowerCase();
  let filename = 's1-skl.webp';
  if (docId.includes('smk') && (docId.includes('transkrip') || docId.includes('trk'))) {
    filename = 'smk-transkrip.webp';
  } else if (docId.includes('smk') || docId.includes('ijazah') || docId.includes('ijz')) {
    filename = 'smk-ijazah.webp';
  } else if (docId.includes('transkrip') || docId.includes('trk')) {
    filename = 's1-transkrip.webp';
  }
  const filePath = resolveSafePublicFile('akademik', filename);
  if (filePath && fs.existsSync(filePath)) {
    return res.sendFile(filePath);
  }
  return res.status(404).json({ error: 'Academic file not found' });
});

// Safe static handlers for decoded asset paths
for (const folder of ['portofolio', 'sertifikasi', 'akademik', 'identitas'] as const) {
  seoRouter.get(`/${folder}/:filename`, (req, res, next) => {
    const filePath = resolveSafePublicFile(folder, req.params.filename);
    if (filePath && fs.existsSync(filePath)) {
      return res.sendFile(filePath);
    }
    return next();
  });
}
