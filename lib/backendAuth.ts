import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

const SESSION_TTL_MS = 30 * 60 * 1000;
const RATE_WINDOW_MS = 60 * 1000;
const MAX_FAILED_ATTEMPTS = 8;

interface RateEntry {
  count: number;
  resetAt: number;
}

interface AuthStore {
  claimedSalt: string | null;
  claimedHashHex: string | null;
  sessions: Map<string, number>;
  rateLimits: Map<string, RateEntry>;
}

const globalForAuth = globalThis as typeof globalThis & {
  __hbBackendAuthStore?: AuthStore;
};

const store: AuthStore =
  globalForAuth.__hbBackendAuthStore ??
  (globalForAuth.__hbBackendAuthStore = {
    claimedSalt: null,
    claimedHashHex: null,
    sessions: new Map<string, number>(),
    rateLimits: new Map<string, RateEntry>(),
  });

function getConfiguredEnvPassword(): string {
  const val = process.env.BACKEND_PASSWORD;
  return typeof val === 'string' ? val.trim() : '';
}

export function isBackendPasswordConfigured(): boolean {
  if (getConfiguredEnvPassword().length > 0) return true;
  return Boolean(store.claimedSalt && store.claimedHashHex);
}

export function getAuthMode(): 'env' | 'claimed' | 'unconfigured' {
  if (getConfiguredEnvPassword().length > 0) return 'env';
  if (store.claimedSalt && store.claimedHashHex) return 'claimed';
  return 'unconfigured';
}

function sha256Buffer(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function verifyAgainstEnvPassword(candidate: string, expected: string): boolean {
  const a = sha256Buffer(candidate);
  const b = sha256Buffer(expected);
  return crypto.timingSafeEqual(a, b);
}

function verifyAgainstClaimedHash(candidate: string): boolean {
  if (!store.claimedSalt || !store.claimedHashHex) return false;
  const expectedBuf = Buffer.from(store.claimedHashHex, 'hex');
  const candidateBuf = crypto.scryptSync(candidate, store.claimedSalt, expectedBuf.length);
  if (candidateBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(candidateBuf, expectedBuf);
}

export function claimInitialBackendPassword(password: string): {
  ok: boolean;
  error?: string;
  token?: string;
} {
  if (isBackendPasswordConfigured()) {
    return { ok: false, error: 'Password is already configured.' };
  }
  const trimmed = password.trim();
  if (trimmed.length < 6) {
    return { ok: false, error: 'Password kam az kam 6 characters ka hona chahiye.' };
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const hashBuf = crypto.scryptSync(trimmed, salt, 64);
  store.claimedSalt = salt;
  store.claimedHashHex = hashBuf.toString('hex');
  const token = issueBackendSession();
  return { ok: true, token };
}

export function verifyBackendPassword(candidate: string): boolean {
  if (typeof candidate !== 'string' || candidate.length === 0) return false;
  const envPass = getConfiguredEnvPassword();
  if (envPass.length > 0) {
    return verifyAgainstEnvPassword(candidate, envPass);
  }
  if (store.claimedSalt && store.claimedHashHex) {
    return verifyAgainstClaimedHash(candidate);
  }
  return false;
}

function pruneExpiredSessions(): void {
  const now = Date.now();
  for (const [token, expiresAt] of store.sessions.entries()) {
    if (expiresAt <= now) {
      store.sessions.delete(token);
    }
  }
}

export function issueBackendSession(): string {
  pruneExpiredSessions();
  const token = crypto.randomBytes(32).toString('hex');
  store.sessions.set(token, Date.now() + SESSION_TTL_MS);
  return token;
}

export function extractBearerToken(authHeader: string | string[] | undefined): string {
  const raw = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  if (!raw || typeof raw !== 'string') return '';
  if (!raw.toLowerCase().startsWith('bearer ')) return '';
  return raw.slice(7).trim();
}

export function validateBackendSession(token: string): boolean {
  if (!token) return false;
  pruneExpiredSessions();
  const expiresAt = store.sessions.get(token);
  if (!expiresAt) return false;
  if (expiresAt <= Date.now()) {
    store.sessions.delete(token);
    return false;
  }
  return true;
}

export function revokeBackendSession(token: string): void {
  if (!token) return;
  store.sessions.delete(token);
}

export function getClientIp(req: IncomingMessage): string {
  const xff = req.headers['x-forwarded-for'];
  const raw = Array.isArray(xff) ? xff[0] : xff;
  if (typeof raw === 'string' && raw.trim()) {
    return raw.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = store.rateLimits.get(ip);
  if (!entry || entry.resetAt <= now) {
    return { allowed: true, retryAfterSec: 0 };
  }
  if (entry.count >= MAX_FAILED_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  const entry = store.rateLimits.get(ip);
  if (!entry || entry.resetAt <= now) {
    store.rateLimits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return;
  }
  entry.count += 1;
}

export function clearRateLimit(ip: string): void {
  store.rateLimits.delete(ip);
}

export function sendJson(res: ServerResponse, statusCode: number, body: Record<string, unknown>): void {
  const payload = JSON.stringify(body);
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(payload);
}

export async function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  const maybeExpressReq = req as IncomingMessage & { body?: unknown };
  if (maybeExpressReq.body && typeof maybeExpressReq.body === 'object') {
    return maybeExpressReq.body as Record<string, unknown>;
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  if (chunks.length === 0) return {};
  try {
    const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
