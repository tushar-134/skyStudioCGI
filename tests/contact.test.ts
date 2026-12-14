import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { validateContactForm } from '../src/lib/validation';
import { escapeHtml } from '../src/lib/mailer';
import { createContactHandler } from '../api/contact';

const validData = {
  name: 'Asha Rao',
  email: 'asha@example.org',
  projectType: 'Exterior CGI',
  projectBrief: 'A residential visualization enquiry',
  website: '',
};
function mockReq(overrides: Partial<VercelRequest> = {}): VercelRequest {
  return {
    method: 'POST',
    headers: {
      origin: 'https://studio.example',
      'content-type': 'application/json',
      'x-real-ip': '203.0.113.2',
    },
    body: validData,
    ...overrides,
  } as VercelRequest;
}
function mockRes() {
  const state: { status?: number; headers: Record<string, string>; body?: unknown } = {
    headers: {},
  };
  const res = {
    status(code: number) {
      state.status = code;
      return res;
    },
    setHeader(key: string, value: string) {
      state.headers[key] = value;
      return res;
    },
    json(body: unknown) {
      state.body = body;
      return res;
    },
  } as unknown as VercelResponse;
  return { res, state };
}
const env = {
  ALLOWED_ORIGIN: 'https://studio.example',
  UPSTASH_REDIS_REST_URL: 'https://redis.example',
  UPSTASH_REDIS_REST_TOKEN: 'test-token',
} as NodeJS.ProcessEnv;

describe('contact validation', () => {
  it('accepts a valid enquiry', () => assert.equal(validateContactForm(validData).valid, true));
  it('rejects missing required fields and invalid email', () => {
    const result = validateContactForm({ ...validData, name: '', email: 'bad' });
    assert.equal(result.valid, false);
    if (!result.valid) {
      assert.ok(result.errors.name);
      assert.ok(result.errors.email);
    }
  });
  it('rejects header injection and oversized values', () => {
    const result = validateContactForm({
      ...validData,
      name: 'Asha\r\nBcc: attacker@example.org',
      projectBrief: 'x'.repeat(4001),
    });
    assert.equal(result.valid, false);
    if (!result.valid) {
      assert.ok(result.errors.name);
      assert.ok(result.errors.projectBrief);
    }
  });
  it('escapes HTML in email content', () =>
    assert.equal(
      escapeHtml('<script a="b">&\'x\'</script>'),
      '&lt;script a=&quot;b&quot;&gt;&amp;&#39;x&#39;&lt;/script&gt;',
    ));
});

describe('contact endpoint', () => {
  beforeEach(() => {
    globalThis.fetch = async () =>
      new Response(JSON.stringify([{ result: 1 }, { result: 1 }]), { status: 200 });
  });
  it('sends valid enquiries only after the mocked persistent limiter allows them', async () => {
    let sent = false;
    const handler = createContactHandler(async () => {
      sent = true;
    }, env);
    const { res, state } = mockRes();
    await handler(mockReq(), res);
    assert.equal(state.status, 200);
    assert.equal(sent, true);
  });
  it('rejects an unapproved origin before sending', async () => {
    let sent = false;
    const handler = createContactHandler(async () => {
      sent = true;
    }, env);
    const { res, state } = mockRes();
    await handler(
      mockReq({ headers: { ...mockReq().headers, origin: 'https://attacker.example' } }),
      res,
    );
    assert.equal(state.status, 403);
    assert.equal(sent, false);
  });
  it('rejects malformed and oversized submissions', async () => {
    const handler = createContactHandler(async () => assert.fail('must not send'), env);
    const invalid = mockRes();
    await handler(mockReq({ body: { ...validData, email: 'invalid' } }), invalid.res);
    assert.equal(invalid.state.status, 400);
    const oversized = mockRes();
    await handler(
      mockReq({ headers: { ...mockReq().headers, 'content-length': '9000' } }),
      oversized.res,
    );
    assert.equal(oversized.state.status, 413);
  });
  it('rejects honeypot submissions without sending mail', async () => {
    let sent = false;
    const handler = createContactHandler(async () => {
      sent = true;
    }, env);
    const { res, state } = mockRes();
    await handler(mockReq({ body: { ...validData, website: 'bot filled this' } }), res);
    assert.equal(state.status, 400);
    assert.equal(sent, false);
  });
});
