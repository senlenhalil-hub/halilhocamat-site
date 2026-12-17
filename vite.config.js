import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Yerel geliştirme (`vite` / `vite preview`) sırasında Vercel Serverless `/api/*`
 * fonksiyonlarını aynı sunucu üzerinden çalıştıran hafif ara katman.
 * Prodüksiyon build (`vite build`) çıktısını etkilemez.
 */
function vercelApiDevPlugin() {
  const attachMiddleware = (middlewares) => {
    middlewares.use(async (req, res, next) => {
      const urlPath = (req.url || '').split('?')[0];
      if (!urlPath.startsWith('/api/')) return next();

      const routeMap = {
        '/api/auth': './api/auth.js',
        '/api/push': './api/push.js',
        '/api/notifications': './api/notifications.js',
        '/api/cron-reminders': './api/cron-reminders.js',
      };

      const targetModule = routeMap[urlPath];
      if (!targetModule) {
        res.statusCode = 404;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ ok: false, error: 'API endpoint bulunamadı.' }));
        return;
      }

      try {
        const mod = await import(`${targetModule}?t=${Date.now()}`);
        await mod.default(req, res);
      } catch (err) {
        console.error('[vite-api-dev]', err);
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ ok: false, error: err?.message || 'API Hatası' }));
      }
    });
  };

  return {
    name: 'halilhocamat-vercel-api-dev',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
  };
}

export default defineConfig({
  plugins: [react(), vercelApiDevPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'supabase-vendor': ['@supabase/supabase-js'],
          'icons-vendor': ['lucide-react'],
        },
      },
    },
  },
});
