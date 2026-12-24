import type { IncomingMessage, ServerResponse } from 'node:http';
import { extractBearerToken, revokeBackendSession, sendJson } from '../../lib/backendAuth.ts';

export default function handler(req: IncomingMessage, res: ServerResponse): void {
  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }
  const token = extractBearerToken(req.headers.authorization);
  revokeBackendSession(token);
  sendJson(res, 200, { ok: true });
}
