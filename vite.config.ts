import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import blessingsHandler from './api/blessings.ts';
import rsvpHandler from './api/rsvp.ts';

function localApiPlugin(mode: string): Plugin {
  return {
    name: 'local-rsvp-api',
    configureServer(server) {
      const env = loadEnv(mode, process.cwd(), '');
      if (env.MONGODB_URI && !process.env.MONGODB_URI) {
        process.env.MONGODB_URI = env.MONGODB_URI;
      }
      server.middlewares.use('/api/rsvp', async (req, res, next) => {
        if (req.method === 'GET' || req.method === 'POST') {
          await rsvpHandler(req, res);
          return;
        }
        next();
      });
      server.middlewares.use('/api/blessings', async (req, res, next) => {
        if (req.method === 'GET' || req.method === 'POST') {
          await blessingsHandler(req, res);
          return;
        }
        next();
      });
    },
  };
}

function ogMetaUrlPlugin(): Plugin {
  return {
    name: 'og-meta-url',
    transformIndexHtml(html) {
      const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
      if (!host) return html;
      const origin = `https://${host}`;
      return html.replaceAll('content="/images/og-card.jpg"', `content="${origin}/images/og-card.jpg"`);
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), localApiPlugin(mode), ogMetaUrlPlugin()],
}));
