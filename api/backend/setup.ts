import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  claimInitialBackendPassword,
  isBackendPasswordConfigured,
  readJsonBody,
  sendJson,
} from '../../lib/backendAuth.ts';

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }
  if (isBackendPasswordConfigured()) {
    sendJson(res, 409, { ok: false, error: 'Backend password is already set.' });
    return;
  }
  const body = await readJsonBody(req);
  const password = typeof body.password === 'string' ? body.password : '';
  const result = claimInitialBackendPassword(password);
  if (!result.ok) {
    sendJson(res, 400, { ok: false, error: result.error });
    return;
  }
  sendJson(res, 200, { ok: true, token: result.token });
}
