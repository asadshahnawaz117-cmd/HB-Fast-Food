import type { IncomingMessage, ServerResponse } from 'node:http';
import { getAuthMode, isBackendPasswordConfigured, sendJson } from '../../lib/backendAuth.ts';

export default function handler(req: IncomingMessage, res: ServerResponse): void {
  if (req.method !== 'GET') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }
  sendJson(res, 200, {
    configured: isBackendPasswordConfigured(),
    mode: getAuthMode(),
  });
}
