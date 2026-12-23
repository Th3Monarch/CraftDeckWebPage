import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const security = require('../api/_lib/security.js');
const aiHandler = require('../api/ai.js');
const cfHandler = require('../api/cf.js');
const gdriveHandler = require('../api/gdrive-token.js');
const mcProfileHandler = require('../api/minecraft-profile.js');
const updatesHandler = require('../api/updates.js');
const authConfigHandler = require('../api/auth-config.js');

function createMockRes() {
  const headers = new Map();
  let statusCode = 200;
  let body = undefined;
  let ended = false;
  return {
    setHeader(k, v) {
      headers.set(String(k).toLowerCase(), String(v));
    },
    getHeader(k) {
      return headers.get(String(k).toLowerCase());
    },
    status(code) {
      statusCode = code;
      return this;
    },
    json(payload) {
      body = payload;
      ended = true;
      return this;
    },
    end() {
      ended = true;
      return this;
    },
    get result() {
      return { statusCode, headers, body, ended };
    },
  };
}

function createMockReq({ method = 'GET', query = {}, headers = {}, body = undefined, remoteAddress = '127.0.0.1' } = {}) {
  return {
    method,
    query,
    headers,
    body,
    socket: { remoteAddress },
  };
}

test('security.parseSha256Sums matches exact filenames and rejects invalid lines', () => {
  const h1 = '08b45509949909d7256412d2d0d85875bc4ed72244be047a6bf84577bedc3519';
  const h2 = 'e8530ab4a98fe7dc060431d13c8e939fdbabcfc4ab452d679ef98dfde981707d';
  const raw = [
    `${h1}  CraftDeck-Setup-v4.2.0.exe`,
    `${h2} *./dist/CraftDeck-Portable-v4.2.0.exe`,
    'not-a-valid-hash  evil.exe',
    `${'a'.repeat(63)}  short.exe`,
  ].join('\n');

  const map = security.parseSha256Sums(raw);
  assert.equal(map['CraftDeck-Setup-v4.2.0.exe'], h1);
  assert.equal(map['CraftDeck-Portable-v4.2.0.exe'], h2);
  assert.equal(map['evil.exe'], undefined);
  assert.equal(map['short.exe'], undefined);
  assert.equal(map['CraftDeck-Unknown.exe'], undefined);
});

test('security.isAllowedChecksumUrl prevents SSRF', () => {
  assert.equal(
    security.isAllowedChecksumUrl('https://github.com/Th3Monarch/CraftDeck-V4/releases/download/v4.2.0/SHA256SUMS.txt'),
    true,
  );
  assert.equal(security.isAllowedChecksumUrl('http://127.0.0.1/SHA256SUMS.txt'), false);
  assert.equal(security.isAllowedChecksumUrl('https://evil.example/Th3Monarch/CraftDeck-V4/releases/download/v4.2.0/SHA256SUMS.txt'), false);
  assert.equal(security.isAllowedChecksumUrl('https://github.com/other/repo/releases/download/v1.0.0/SHA256SUMS.txt'), false);
  assert.equal(security.isAllowedChecksumUrl('https://github.com/Th3Monarch/CraftDeck-V4/releases/download/v4.2.0/evil.txt'), false);
});

test('security.getClientIp prioritizes Vercel forwarded IP', () => {
  assert.equal(
    security.getClientIp(createMockReq({ headers: { 'x-vercel-forwarded-for': '203.0.113.10, 10.0.0.1', 'x-forwarded-for': '198.51.100.5' } })),
    '203.0.113.10',
  );
  assert.equal(
    security.getClientIp(createMockReq({ headers: { 'x-real-ip': '198.51.100.7' } })),
    '198.51.100.7',
  );
});

test('security.applyCors allows exact origins and never sets wildcard *', () => {
  const allowedRes = createMockRes();
  security.applyCors(createMockReq({ headers: { origin: 'https://craftdeck.space' } }), allowedRes);
  assert.equal(allowedRes.getHeader('access-control-allow-origin'), 'https://craftdeck.space');
  assert.equal(allowedRes.getHeader('vary'), 'Origin');

  const localRes = createMockRes();
  security.applyCors(createMockReq({ headers: { origin: 'http://127.0.0.1:42891' } }), localRes);
  assert.equal(localRes.getHeader('access-control-allow-origin'), 'http://127.0.0.1:42891');

  const evilRes = createMockRes();
  security.applyCors(createMockReq({ headers: { origin: 'https://attacker.example' } }), evilRes);
  assert.equal(evilRes.getHeader('access-control-allow-origin'), undefined);
  assert.equal(evilRes.getHeader('vary'), 'Origin');
});

test('security.consumeRateLimit enforces window cap in memory fallback', async () => {
  security.resetMemoryRateLimitsForTest();
  const prevUrl = process.env.SUPABASE_URL;
  const prevSrv = process.env.SUPABASE_SERVICE_ROLE_KEY;
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;

  try {
    const r1 = await security.consumeRateLimit({ bucketKey: 'test:rl', windowSec: 60, maxHits: 2 });
    const r2 = await security.consumeRateLimit({ bucketKey: 'test:rl', windowSec: 60, maxHits: 2 });
    const r3 = await security.consumeRateLimit({ bucketKey: 'test:rl', windowSec: 60, maxHits: 2 });
    assert.equal(r1.allowed, true);
    assert.equal(r1.store, 'memory');
    assert.equal(r2.allowed, true);
    assert.equal(r3.allowed, false);
    assert.ok(r3.retryAfterSec >= 1);
  } finally {
    if (prevUrl !== undefined) process.env.SUPABASE_URL = prevUrl;
    if (prevSrv !== undefined) process.env.SUPABASE_SERVICE_ROLE_KEY = prevSrv;
  }
});

test('api/auth-config never exposes service role or client secrets', () => {
  const prev = { ...process.env };
  process.env.SUPABASE_URL = 'https://example.supabase.co';
  process.env.SUPABASE_PUBLISHABLE_KEY = 'pub-key-123';
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'SUPER_SECRET_SERVICE_ROLE';
  process.env.GDRIVE_CLIENT_ID = 'client-id-123';
  process.env.GDRIVE_CLIENT_SECRET = 'SUPER_SECRET_GDRIVE';
  try {
    const res = createMockRes();
    authConfigHandler(createMockReq({ method: 'GET', headers: { origin: 'https://craftdeck.space' } }), res);
    assert.equal(res.result.statusCode, 200);
    assert.equal(res.getHeader('x-content-type-options'), 'nosniff');
    const serialized = JSON.stringify(res.result.body);
    assert.equal(serialized.includes('SUPER_SECRET_SERVICE_ROLE'), false);
    assert.equal(serialized.includes('SUPER_SECRET_GDRIVE'), false);
    assert.equal(res.result.body.configured, true);
  } finally {
    process.env = prev;
  }
});

test('api/cf rejects invalid methods, actions, and oversized pre-parsed JSON bodies', async () => {
  const prevKey = process.env.CURSEFORGE_API_KEY;
  process.env.CURSEFORGE_API_KEY = 'test-cf-key';
  security.resetMemoryRateLimitsForTest();
  try {
    const rDel = createMockRes();
    await cfHandler(createMockReq({ method: 'DELETE' }), rDel);
    assert.equal(rDel.result.statusCode, 405);

    const rAct = createMockRes();
    await cfHandler(createMockReq({ method: 'GET', query: { action: 'evil' } }), rAct);
    assert.equal(rAct.result.statusCode, 400);

    const rBig = createMockRes();
    await cfHandler(
      createMockReq({ method: 'POST', query: { action: 'modsBatch' }, body: { padding: 'x'.repeat(70000) } }),
      rBig,
    );
    assert.equal(rBig.result.statusCode, 413);
    assert.equal(rBig.getHeader('cache-control'), 'private, no-store');
  } finally {
    if (prevKey !== undefined) process.env.CURSEFORGE_API_KEY = prevKey;
    else delete process.env.CURSEFORGE_API_KEY;
  }
});

test('api/minecraft-profile validates username and avoids wildcard CORS', async () => {
  security.resetMemoryRateLimitsForTest();
  const res = createMockRes();
  await mcProfileHandler(
    createMockReq({ method: 'GET', query: { username: '../bad!' }, headers: { origin: 'https://evil.example' } }),
    res,
  );
  assert.equal(res.result.statusCode, 400);
  assert.equal(res.getHeader('access-control-allow-origin'), undefined);
  assert.equal(res.getHeader('x-content-type-options'), 'nosniff');
});

test('api/gdrive-token rejects privileged or non-loopback redirect_uri and invalid verifier', async () => {
  const prevId = process.env.GDRIVE_CLIENT_ID;
  const prevSec = process.env.GDRIVE_CLIENT_SECRET;
  process.env.GDRIVE_CLIENT_ID = 'test-cid';
  process.env.GDRIVE_CLIENT_SECRET = 'test-csec';
  security.resetMemoryRateLimitsForTest();
  try {
    const validVerifier = 'a'.repeat(50);

    const rPriv = createMockRes();
    await gdriveHandler(
      createMockReq({
        method: 'POST',
        body: { grant_type: 'authorization_code', code: 'abc', code_verifier: validVerifier, redirect_uri: 'http://127.0.0.1:80/craftdeck/gdrive/callback' },
      }),
      rPriv,
    );
    assert.equal(rPriv.result.statusCode, 400);
    assert.equal(rPriv.getHeader('x-content-type-options'), 'nosniff');

    const rExt = createMockRes();
    await gdriveHandler(
      createMockReq({
        method: 'POST',
        body: { grant_type: 'authorization_code', code: 'abc', code_verifier: validVerifier, redirect_uri: 'https://evil.example/craftdeck/gdrive/callback' },
      }),
      rExt,
    );
    assert.equal(rExt.result.statusCode, 400);

    const rVer = createMockRes();
    await gdriveHandler(
      createMockReq({
        method: 'POST',
        body: { grant_type: 'authorization_code', code: 'abc', code_verifier: 'short', redirect_uri: 'http://127.0.0.1:42891/craftdeck/gdrive/callback' },
      }),
      rVer,
    );
    assert.equal(rVer.result.statusCode, 400);
  } finally {
    if (prevId !== undefined) process.env.GDRIVE_CLIENT_ID = prevId;
    else delete process.env.GDRIVE_CLIENT_ID;
    if (prevSec !== undefined) process.env.GDRIVE_CLIENT_SECRET = prevSec;
    else delete process.env.GDRIVE_CLIENT_SECRET;
  }
});

test('api/ai returns curated models and rejects invalid method/query', async () => {
  const rModels = createMockRes();
  await aiHandler(createMockReq({ method: 'GET', query: { action: 'models' } }), rModels);
  assert.equal(rModels.result.statusCode, 200);
  assert.ok(Array.isArray(rModels.result.body.models) && rModels.result.body.models.length > 0);

  const rBadGet = createMockRes();
  await aiHandler(createMockReq({ method: 'GET', query: { action: 'unknown' } }), rBadGet);
  assert.equal(rBadGet.result.statusCode, 400);

  const rPut = createMockRes();
  await aiHandler(createMockReq({ method: 'PUT' }), rPut);
  assert.equal(rPut.result.statusCode, 405);
});

test('api/updates validates POST payload and avoids wildcard CORS', async () => {
  security.resetMemoryRateLimitsForTest();
  const res = createMockRes();
  await updatesHandler(
    createMockReq({
      method: 'POST',
      headers: { origin: 'https://evil.example' },
      body: { version: 'bad version!!', channel: 'stable', platform: 'windows', assetKind: 'setup', source: 'web' },
    }),
    res,
  );
  assert.equal(res.result.statusCode, 400);
  assert.equal(res.getHeader('access-control-allow-origin'), undefined);
  assert.equal(res.getHeader('x-content-type-options'), 'nosniff');
});
