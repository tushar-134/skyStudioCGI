import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createHash } from 'node:crypto';
import { sendEnquiry } from '../src/lib/mailer.js';
import { validateContactForm } from '../src/lib/validation.js';

type Send = typeof sendEnquiry;
type Env = NodeJS.ProcessEnv;
const MAX_BODY = 8 * 1024;
function json(res: VercelResponse, status: number, body: object) {
  res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8').json(body);
}
function isAllowedOrigin(req: VercelRequest, allowed: string | undefined): boolean {
  if (!allowed) return false;
  const origin = req.headers.origin;
  return typeof origin === 'string' && origin === allowed;
}
function bodySize(req: VercelRequest): number {
  const length = Number(req.headers['content-length'] || 0);
  if (length > 0) return length;
  return Buffer.byteLength(
    typeof req.body === 'string' ? req.body : (JSON.stringify(req.body ?? {}) ?? ''),
  );
}
function ipAddress(req: VercelRequest): string | undefined {
  // Vercel supplies x-real-ip from the edge; do not trust a visitor-provided X-Forwarded-For chain.
  const ip = req.headers['x-real-ip'];
  return typeof ip === 'string' && ip.length < 64 ? ip : undefined;
}
async function checkPersistentLimit(ip: string, env: Env): Promise<boolean> {
  const url = env.UPSTASH_REDIS_REST_URL,
    token = env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('Persistent rate limiting is not configured.');
  const key = `sky-contact:${createHash('sha256').update(ip).digest('hex')}`;
  const response = await fetch(`${url.replace(/\/$/, '')}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify([
      ['INCR', key],
      ['EXPIRE', key, 3600, 'NX'],
    ]),
  });
  if (!response.ok) throw new Error('Persistent rate limiting is unavailable.');
  const result = (await response.json()) as { result?: number | string; error?: string }[];
  if (!Array.isArray(result) || result[0]?.error)
    throw new Error('Persistent rate limiting is unavailable.');
  return Number(result[0]?.result) <= 5;
}

export function createContactHandler(send: Send = sendEnquiry, env: Env = process.env) {
  return async function handler(req: VercelRequest, res: VercelResponse) {
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return json(res, 405, { error: 'Use POST to send an enquiry.' });
    }
    if (!isAllowedOrigin(req, env.ALLOWED_ORIGIN))
      return json(res, 403, { error: 'This form request is not allowed.' });
    if (bodySize(req) > MAX_BODY)
      return json(res, 413, {
        error: 'Your enquiry is too large. Please shorten it and try again.',
      });
    const contentType = req.headers['content-type'] || '';
    if (!contentType.toLowerCase().includes('application/json'))
      return json(res, 415, { error: 'Submit the enquiry using the website form.' });
    let value: unknown = req.body;
    if (typeof value === 'string') {
      try {
        value = JSON.parse(value);
      } catch {
        return json(res, 400, { error: 'Please submit a valid enquiry.' });
      }
    }
    const validation = validateContactForm(value);
    if (!validation.valid)
      return json(res, 400, {
        error: 'Please check the required fields and try again.',
        fields: validation.errors,
      });
    if (validation.data.website)
      return json(res, 400, { error: 'Please check the form and try again.' });
    const ip = ipAddress(req);
    if (!ip)
      return json(res, 503, {
        error: 'The enquiry form is temporarily unavailable. Please try again later.',
      });
    try {
      if (!(await checkPersistentLimit(ip, env)))
        return json(res, 429, {
          error: 'Too many enquiries have been sent from this connection. Please try again later.',
        });
      await send(validation.data, env);
      return json(res, 200, { ok: true, message: 'Your enquiry has been sent.' });
    } catch (error) {
      // Never log request details, mail payloads, addresses, or credential values.
      const message = error instanceof Error ? error.message : '';
      if (message.startsWith('Contact email is not configured'))
        return json(res, 503, {
          error: 'The enquiry form is not configured yet. Please contact the studio via Instagram.',
        });
      return json(res, 503, {
        error: 'The enquiry could not be sent right now. Please try again later.',
      });
    }
  };
}

export default createContactHandler();
