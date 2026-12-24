import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import {
  checkRateLimit,
  claimInitialBackendPassword,
  clearRateLimit,
  extractBearerToken,
  getAuthMode,
  getClientIp,
  isBackendPasswordConfigured,
  issueBackendSession,
  recordFailedAttempt,
  revokeBackendSession,
  validateBackendSession,
  verifyBackendPassword,
} from './lib/backendAuth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isProduction = process.env.NODE_ENV === 'production';
const port = Number(process.env.PORT || 3000);

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/backend/status', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      configured: isBackendPasswordConfigured(),
      mode: getAuthMode(),
    });
  });

  app.post('/api/backend/setup', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (isBackendPasswordConfigured()) {
      res.status(409).json({ ok: false, error: 'Backend password is already set.' });
      return;
    }
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const password = typeof body.password === 'string' ? body.password : '';
    const result = claimInitialBackendPassword(password);
    if (!result.ok) {
      res.status(400).json({ ok: false, error: result.error });
      return;
    }
    res.json({ ok: true, token: result.token });
  });

  app.post('/api/backend/verify', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const ip = getClientIp(req);
    const limit = checkRateLimit(ip);
    if (!limit.allowed) {
      res.setHeader('Retry-After', String(limit.retryAfterSec));
      res.status(429).json({
        ok: false,
        error: `Bohot zyada ghalat attempts. ${limit.retryAfterSec} seconds baad dobara try karein.`,
      });
      return;
    }

    if (!isBackendPasswordConfigured()) {
      res.status(400).json({
        ok: false,
        needsSetup: true,
        error: 'Pehle backend password set karein.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const password = typeof body.password === 'string' ? body.password : '';

    if (!verifyBackendPassword(password)) {
      recordFailedAttempt(ip);
      res.status(401).json({ ok: false, error: 'Ghalat password! Dobara sahi password likhein.' });
      return;
    }

    clearRateLimit(ip);
    const token = issueBackendSession();
    res.json({ ok: true, token });
  });

  app.get('/api/backend/session', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = extractBearerToken(req.headers.authorization);
    res.json({ ok: validateBackendSession(token) });
  });

  app.post('/api/backend/logout', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = extractBearerToken(req.headers.authorization);
    revokeBackendSession(token);
    res.json({ ok: true });
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ ok: false, error: 'Not found' });
        return;
      }
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build missing. Run npm run build first.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`HB Fast Food & Ice Bar server listening on http://localhost:${port}`);
  });
}

void startServer();
