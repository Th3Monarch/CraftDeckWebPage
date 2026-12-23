'use strict';

const { applySecurityHeaders, getClientIp, consumeRateLimit } = require('./_lib/security');

const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const MAX_BODY_BYTES = 8192;
const UPSTREAM_TIMEOUT_MS = 12_000;
const RATE_WINDOW_SEC = 10 * 60;
const RATE_MAX_REQ = 20;

const PKCE_VERIFIER_RE = /^[A-Za-z0-9._~-]{43,128}$/;
const LOOPBACK_REDIRECT_RE = /^http:\/\/127\.0\.0\.1:(\d{4,5})\/craftdeck\/gdrive\/callback$/;

function isValidLoopbackRedirect(uri) {
  const match = LOOPBACK_REDIRECT_RE.exec(uri);
  if (!match) return false;
  const port = Number.parseInt(match[1], 10);
  return Number.isInteger(port) && port >= 1024 && port <= 65535;
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    const raw = JSON.stringify(req.body);
    if (Buffer.byteLength(raw, 'utf8') > MAX_BODY_BYTES) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    return req.body;
  }
  if (typeof req.body === 'string') {
    if (Buffer.byteLength(req.body, 'utf8') > MAX_BODY_BYTES) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    return JSON.parse(req.body || '{}');
  }

  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy?.();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(JSON.parse(text || '{}'));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', () => reject(new Error('INVALID_JSON')));
  });
}

module.exports = async function handler(req, res) {
  applySecurityHeaders(res, { noStore: true });
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const clientId = String(process.env.GDRIVE_CLIENT_ID || '').trim();
  const clientSecret = String(process.env.GDRIVE_CLIENT_SECRET || '').trim();
  if (!clientId || !clientSecret) {
    return res.status(503).json({ error: 'Google Drive OAuth is not configured on this server.' });
  }

  const ip = getClientIp(req);
  const rl = await consumeRateLimit({
    bucketKey: `gdrive:10m:${ip}`,
    windowSec: RATE_WINDOW_SEC,
    maxHits: RATE_MAX_REQ,
  });
  res.setHeader('X-CraftDeck-RateLimit-Store', rl.store);
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec || 60));
    return res.status(429).json({ error: 'Too many token requests. Please wait a moment.' });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    if (err && err.message === 'PAYLOAD_TOO_LARGE') {
      return res.status(413).json({ error: 'Payload too large.' });
    }
    return res.status(400).json({ error: 'Invalid JSON body.' });
  }

  if (!body || typeof body !== 'object') {
    return res.status(400).json({ error: 'Invalid request body.' });
  }

  const grantType = String(body.grant_type || '').trim();
  const params = new URLSearchParams();
  params.set('client_id', clientId);
  params.set('client_secret', clientSecret);

  if (grantType === 'authorization_code') {
    const code = String(body.code || '').trim();
    const verifier = String(body.code_verifier || '').trim();
    const redirectUri = String(body.redirect_uri || '').trim();

    if (!code || code.length > 1024) {
      return res.status(400).json({ error: 'Invalid authorization code.' });
    }
    if (!PKCE_VERIFIER_RE.test(verifier)) {
      return res.status(400).json({ error: 'Invalid PKCE code_verifier.' });
    }
    if (!isValidLoopbackRedirect(redirectUri)) {
      return res.status(400).json({ error: 'Invalid redirect_uri.' });
    }

    params.set('grant_type', 'authorization_code');
    params.set('code', code);
    params.set('code_verifier', verifier);
    params.set('redirect_uri', redirectUri);
  } else if (grantType === 'refresh_token') {
    const refreshToken = String(body.refresh_token || '').trim();
    if (!refreshToken || refreshToken.length > 2048) {
      return res.status(400).json({ error: 'Invalid refresh_token.' });
    }
    params.set('grant_type', 'refresh_token');
    params.set('refresh_token', refreshToken);
  } else {
    return res.status(400).json({ error: 'Unsupported grant_type.' });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    const upstream = await fetch(GOOGLE_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
      signal: controller.signal,
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const errCode = typeof data.error === 'string' ? data.error : 'oauth_exchange_failed';
      const errDesc = typeof data.error_description === 'string' ? data.error_description : 'Google OAuth error';
      const status = upstream.status >= 400 && upstream.status < 500 ? upstream.status : 502;
      return res.status(status).json({ error: errCode, error_description: errDesc });
    }

    // Strict allowlist: never leak anything unexpected.
    const out = {
      access_token: typeof data.access_token === 'string' ? data.access_token : '',
      expires_in: Number.isFinite(Number(data.expires_in)) ? Number(data.expires_in) : 3600,
      token_type: typeof data.token_type === 'string' ? data.token_type : 'Bearer',
    };
    if (typeof data.refresh_token === 'string' && data.refresh_token) {
      out.refresh_token = data.refresh_token;
    }
    if (typeof data.scope === 'string' && data.scope) {
      out.scope = data.scope;
    }
    return res.status(200).json(out);
  } catch (err) {
    if (err && err.name === 'AbortError') {
      return res.status(504).json({ error: 'Google OAuth timeout.' });
    }
    return res.status(502).json({ error: 'Failed to contact Google OAuth.' });
  } finally {
    clearTimeout(timer);
  }
};
