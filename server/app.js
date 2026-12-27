import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { fileURLToPath } from 'node:url';
import { createAuth } from './auth.js';
import { apiRouter } from './routes/api.js';
import { createCompanion } from './services/companion.js';
import { createOpenAI } from './services/openai.js';
import { LANGUAGES } from '../shared/languages.js';
import { HUMOR_STYLES } from '../shared/humor.js';
import { CORRECTION_MODES } from '../shared/corrections.js';
import { VOICES } from './schemas.js';

const root = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));

export function createApp(config, deps = {}) {
  const app = express();
  app.disable('x-powered-by');
  if (config.trustProxy) app.set('trust proxy', config.trustProxy);
  const supabaseOrigin = config.supabaseUrl ? [new URL(config.supabaseUrl).origin] : [];

  app.use(helmet({
    contentSecurityPolicy: { directives: {
      defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'"], imgSrc: ["'self'", 'data:'],
      connectSrc: ["'self'", ...supabaseOrigin], mediaSrc: ["'self'", 'blob:'], objectSrc: ["'none'"], frameAncestors: ["'none'"],
      upgradeInsecureRequests: config.production ? [] : null,
    } },
  }));
  app.use((req, res, next) => { res.set('Permissions-Policy', 'microphone=(self), camera=(), geolocation=()'); next(); });

  app.get('/healthz', (req, res) => res.json({ ok: true }));
  app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 600, standardHeaders: 'draft-8', legacyHeaders: false }));
  app.use('/api', (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

  // Public: only values that are safe in a browser.
  app.get('/api/config', (req, res) => res.json({
    demoAuth: config.demoAuth, demoVoice: config.demoVoice,
    supabaseUrl: config.supabaseUrl, supabaseKey: config.supabaseKey,
    languages: Object.values(LANGUAGES).map(({ code, name, status, role, speechTag }) => ({ code, name, status, role, speechTag })),
    humorStyles: Object.entries(HUMOR_STYLES).map(([key, v]) => ({ key, label: v.label })),
    correctionModes: Object.entries(CORRECTION_MODES).map(([key, v]) => ({ key, label: v.label, description: v.description })),
    voices: VOICES,
  }));

  app.use('/api', express.json({ limit: '256kb' }), createAuth(config, deps),
    apiRouter({ config, companion: deps.companion ?? createCompanion(), openai: deps.openai ?? createOpenAI(config, deps.fetch) }));
  app.use('/api', (req, res) => res.status(404).json({ error: 'Tidak ditemukan' }));

  app.get('/vendor/supabase.js', (req, res) => res.sendFile(root('node_modules/@supabase/supabase-js/dist/umd/supabase.js')));
  app.use(express.static(root('public')));

  app.use((err, req, res, next) => {
    const status = err.status ?? err.statusCode ?? 500;
    if (status >= 500) console.error(`${req.method} ${req.path}:`, err.message, err.cause?.code ?? '');
    if (res.headersSent) return next(err);
    res.status(status).json({ error: err.expose || status < 500 ? err.message : 'Terjadi kesalahan di server', details: err.details });
  });
  return app;
}
