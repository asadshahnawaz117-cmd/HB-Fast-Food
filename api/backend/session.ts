import type { IncomingMessage, ServerResponse } from 'node:http';
import { extractBearerToken, sendJson, validateBackendSession } from '../../lib/backendAuth.ts';

export default function handler(req: IncomingMessage, res: ServerResponse): void {
  if (req.method !== 'GET') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }
  const token = extractBearerToken(req.headers.authorization);
  sendJson(res, 200, { ok: validateBackendSession(token) });
}
