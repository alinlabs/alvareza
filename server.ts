import express from 'express';
import http from 'http';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { registerRoutes } from './server/routes';

dotenv.config();

// Global process error safety to avoid abrupt crashes
process.on('unhandledRejection', (reason, promise) => {
  console.warn('[Server] Unhandled Rejection at:', promise, 'reason:', reason);
});
process.on('uncaughtException', (err) => {
  console.error('[Server] Uncaught Exception:', err);
});

async function startServer() {
  const app = express();

  const getArgValue = (argName: string): string | undefined => {
    const index = process.argv.indexOf(argName);
    return index !== -1 && process.argv[index + 1] ? process.argv[index + 1] : undefined;
  };

  const PORT = parseInt(getArgValue('--port') || process.env.PORT || '3000', 10);
  const HOST = getArgValue('--host') || process.env.HOST || '0.0.0.0';

  // Baseline security headers consistent with Vercel production config
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    res.setHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()');
    next();
  });

  // Strict 4 MB JSON/URL-encoded body cap matching Vercel Serverless limits
  app.use(express.json({ limit: '4mb' }));
  app.use(express.urlencoded({ extended: true, limit: '4mb' }));

  // Return clean JSON 413 when body exceeds 4 MB
  app.use((err: any, req: any, res: any, next: any) => {
    if (err && (err.type === 'entity.too.large' || err.status === 413)) {
      return res.status(413).json({
        success: false,
        error: 'Ukuran payload email melebihi batas maksimal 4 MB. Kurangi atau kompres lampiran PDF Anda.',
      });
    }
    return next(err);
  });

  // Register modular route handlers (health, seo, gas, admin-auth)
  registerRoutes(app);

  // Serve public assets (static files only)
  app.use(
    express.static(path.join(process.cwd(), 'public'), {
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.pdf')) {
          res.setHeader('Content-Type', 'application/pdf');
          res.setHeader('Content-Disposition', 'inline');
          res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
        }
        if (filePath.endsWith('manifest.json') || filePath.endsWith('manifest-admin.json')) {
          res.setHeader('Content-Type', 'application/manifest+json');
        }
      },
    })
  );

  const server = http.createServer(app);

  let vite: any = null;
  if (process.env.NODE_ENV !== 'production') {
    vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, HOST, () => {
    console.log(`Digital Profile Server running on http://${HOST}:${PORT}`);
  });

  server.on('error', (err: any) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`[Server] Port ${PORT} is temporarily in use. Retrying in 1.5s...`);
      setTimeout(() => {
        try {
          server.close();
        } catch {}
        server.listen(PORT, HOST, () => {
          console.log(`Digital Profile Server recovered and listening on http://${HOST}:${PORT}`);
        });
      }, 1500);
    } else {
      console.error('[Server] Fatal server error:', err);
    }
  });

  const shutdown = async () => {
    console.log('[Server] Gracefully shutting down...');
    if (vite) {
      await vite.close().catch(() => {});
    }
    server.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
