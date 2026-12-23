'use strict';

const ALLOWED_ORIGINS = new Set([
  'https://craftdeck.space',
  'https://www.craftdeck.space',
  'https://craftdeck-minecraft.vercel.app',
  'wails://wails.localhost',
]);

const LOOPBACK_ORIGIN_RE = /^http:\/\/(?:127\.0\.0\.1|localhost):\d{2,5}$/;
const SHA256_LINE_RE = /^([0-9a-fA-F]{64})\s+\*?([^\r\n]+)$/;
const ALLOWED_CHECKSUM_URL_RE =
  /^https:\/\/github\.com\/Th3Monarch\/CraftDeck-V4\/releases\/download\/[A-Za-z0-9._-]+\/SHA256SUMS\.txt$/;

const MAX_MEMORY_BUCKETS = 2500;
const SUPABASE_RL_TIMEOUT_MS = 1800;
const memoryBuckets = new Map();

function isAllowedOrigin(origin) {
  if (typeof origin !== 'string' || !origin.trim()) return false;
  const clean = origin.trim();
  return ALLOWED_ORIGINS.has(clean) || LOOPBACK_ORIGIN_RE.test(clean);
}

function applyCors(req, res, opts = {}) {
  const methods = opts.methods || 'GET, OPTIONS';
  const headers = opts.headers || 'Content-Type';
  const origin = req && req.headers ? req.headers.origin : '';

  if (origin && isAllowedOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin.trim());
    res.setHeader('Vary', 'Origin');
  } else if (origin) {
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', methods);
  res.setHeader('Access-Control-Allow-Headers', headers);
}

function applySecurityHeaders(res, opts = {}) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (opts.noStore) {
    res.setHeader('Cache-Control', 'private, no-store');
  }
}

function getClientIp(req) {
  const headers = (req && req.headers) || {};
  const vff = headers['x-vercel-forwarded-for'];
  if (typeof vff === 'string' && vff.trim()) {
    return vff.split(',')[0].trim().slice(0, 64);
  }
  const realIp = headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim().slice(0, 64);
  }
  const xff = headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim().slice(0, 64);
  }
  return String((req && req.socket && req.socket.remoteAddress) || 'unknown').slice(0, 64);
}

function consumeMemoryRateLimit(bucketKey, windowSec, maxHits) {
  const now = Date.now();
  const windowMs = Math.max(1, Number(windowSec) || 60) * 1000;
  const limit = Math.max(1, Number(maxHits) || 1);

  if (memoryBuckets.size > MAX_MEMORY_BUCKETS) {
    for (const [key, entry] of memoryBuckets.entries()) {
      if (now > entry.resetAt) memoryBuckets.delete(key);
    }
    if (memoryBuckets.size > MAX_MEMORY_BUCKETS) {
      const oldest = memoryBuckets.keys().next().value;
      if (oldest !== undefined) memoryBuckets.delete(oldest);
    }
  }

  const existing = memoryBuckets.get(bucketKey);
  if (!existing || now >= existing.resetAt) {
    memoryBuckets.set(bucketKey, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      retryAfterSec: 0,
      store: 'memory',
    };
  }

  if (existing.count >= limit) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec,
      store: 'memory',
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.count),
    retryAfterSec: 0,
    store: 'memory',
  };
}

async function consumeRateLimit({ bucketKey, windowSec, maxHits }) {
  const safeKey = String(bucketKey || 'anon').slice(0, 180);
  const safeWindow = Math.max(1, Math.floor(Number(windowSec) || 60));
  const safeMax = Math.max(1, Math.floor(Number(maxHits) || 1));

  const supabaseUrl = String(process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const serviceRoleKey = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  if (supabaseUrl && serviceRoleKey) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), SUPABASE_RL_TIMEOUT_MS);
    try {
      const resp = await fetch(`${supabaseUrl}/rest/v1/rpc/consume_rate_limit`, {
        method: 'POST',
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          p_bucket: safeKey,
          p_window_seconds: safeWindow,
          p_max_hits: safeMax,
        }),
        signal: ctrl.signal,
      });

      if (resp.ok) {
        const payload = await resp.json();
        const row = Array.isArray(payload) ? payload[0] : payload;
        if (row && typeof row.allowed === 'boolean') {
          return {
            allowed: row.allowed,
            remaining: Math.max(0, Number(row.remaining) || 0),
            retryAfterSec: Math.max(0, Number(row.retry_after) || 0),
            store: 'supabase',
          };
        }
      }
    } catch {
      // Fallback safely to bounded in-memory bucket when RPC is unreachable or not deployed yet.
    } finally {
      clearTimeout(timer);
    }
  }

  return consumeMemoryRateLimit(safeKey, safeWindow, safeMax);
}

function parseSha256Sums(rawText) {
  const map = Object.create(null);
  if (typeof rawText !== 'string' || !rawText.trim()) return map;
  for (const line of rawText.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const match = trimmed.match(SHA256_LINE_RE);
    if (!match) continue;
    const hash = match[1].toLowerCase();
    const filePath = match[2].trim();
    const fileName = filePath.split(/[\\/]/).pop().trim();
    if (fileName && fileName !== '.' && fileName !== '..') {
      map[fileName] = hash;
    }
  }
  return map;
}

function isAllowedChecksumUrl(url) {
  return typeof url === 'string' && ALLOWED_CHECKSUM_URL_RE.test(url.trim());
}

function resetMemoryRateLimitsForTest() {
  memoryBuckets.clear();
}

module.exports = {
  ALLOWED_ORIGINS,
  isAllowedOrigin,
  applyCors,
  applySecurityHeaders,
  getClientIp,
  consumeRateLimit,
  parseSha256Sums,
  isAllowedChecksumUrl,
  resetMemoryRateLimitsForTest,
};
