import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  checkRateLimit,
  clearRateLimit,
  getClientIp,
  isBackendPasswordConfigured,
  issueBackendSession,
  readJsonBody,
  recordFailedAttempt,
  sendJson,
  verifyBackendPassword,
} from '../../lib/backendAuth.ts';

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }
  const ip = getClientIp(req);
  const limit = checkRateLimit(ip);
  if (!limit.allowed) {
    res.setHeader('Retry-After', String(limit.retryAfterSec));
    sendJson(res, 429, {
      ok: false,
      error: `Bohot zyada ghalat attempts. ${limit.retryAfterSec} seconds baad dobara try karein.`,
    });
    return;
  }
  if (!isBackendPasswordConfigured()) {
    sendJson(res, 400, {
      ok: false,
      needsSetup: true,
      error: 'Pehle backend password set karein.',
    });
    return;
  }
  const body = await readJsonBody(req);
  const password = typeof body.password === 'string' ? body.password : '';
  if (!verifyBackendPassword(password)) {
    recordFailedAttempt(ip);
    sendJson(res, 401, { ok: false, error: 'Ghalat password! Dobara sahi password likhein.' });
    return;
  }
  clearRateLimit(ip);
  const token = issueBackendSession();
  sendJson(res, 200, { ok: true, token });
}
