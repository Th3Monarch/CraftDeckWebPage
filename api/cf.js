'use strict';

const { applySecurityHeaders, getClientIp, consumeRateLimit } = require('./_lib/security');

const CF_API_BASE = 'https://api.curseforge.com/v1';
const MINECRAFT_GAME_ID = '432';
const ALLOWED_ACTIONS = new Set(['search', 'mod', 'files', 'file']);
const ALLOWED_POST_ACTIONS = new Set(['filesBatch', 'modsBatch']);
const ALLOWED_CLASS_IDS = new Set(['5', '6', '4471', '6945']); // 5 = Plugins, 6 = Mods, 4471 = Modpacks, 6945 = Data Packs
const ALLOWED_LOADERS = new Set(['1', '4', '5', '6']); // 1 = Forge, 4 = Fabric, 5 = Quilt, 6 = NeoForge
const ALLOWED_SORT_FIELDS = new Set(['1', '2', '6']); // 1 = Featured/Relevance, 2 = Popularity, 6 = TotalDownloads
const GAME_VERSION_RE = /^[0-9A-Za-z._-]{1,24}$/;
const NUMERIC_ID_RE = /^\d{1,10}$/;
const MAX_BATCH_IDS = 100;
const MAX_POST_BODY_BYTES = 65536;
const MAX_INT32 = 2_147_483_647;

const RATE_WINDOW_SEC = 60;
const RATE_MAX_REQ = 150;

async function readJsonBody(req, maxBytes = MAX_POST_BODY_BYTES) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
      const raw = JSON.stringify(req.body);
      if (Buffer.byteLength(raw, 'utf8') > maxBytes) {
        return { error: 'Request body too large', tooLarge: true };
      }
      return { data: req.body };
    }
    const rawStr = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : String(req.body);
    if (Buffer.byteLength(rawStr, 'utf8') > maxBytes) {
      return { error: 'Request body too large', tooLarge: true };
    }
    try {
      const parsed = JSON.parse(rawStr);
      return { data: parsed };
    } catch {
      return { error: 'Invalid JSON body' };
    }
  }

  return new Promise((resolve) => {
    let total = 0;
    const chunks = [];
    let done = false;
    req.on('data', (chunk) => {
      if (done) return;
      total += chunk.length;
      if (total > maxBytes) {
        done = true;
        resolve({ error: 'Request body too large', tooLarge: true });
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (done) return;
      done = true;
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve({ error: 'Empty request body' });
        return;
      }
      try {
        resolve({ data: JSON.parse(raw) });
      } catch {
        resolve({ error: 'Invalid JSON body' });
      }
    });
    req.on('error', () => {
      if (done) return;
      done = true;
      resolve({ error: 'Failed to read request body' });
    });
  });
}

function sanitizeIdList(rawIds, maxCount = MAX_BATCH_IDS) {
  if (!Array.isArray(rawIds)) {
    return { error: 'ID list must be an array' };
  }
  const seen = new Set();
  const ids = [];
  for (const raw of rawIds) {
    let n = NaN;
    if (typeof raw === 'number') {
      if (Number.isInteger(raw)) n = raw;
    } else if (typeof raw === 'string' && NUMERIC_ID_RE.test(raw.trim())) {
      n = Number.parseInt(raw.trim(), 10);
    }
    if (!Number.isInteger(n) || n <= 0 || n > MAX_INT32) {
      return { error: 'Invalid numeric ID in batch' };
    }
    if (!seen.has(n)) {
      seen.add(n);
      ids.push(n);
      if (ids.length > maxCount) {
        return { error: `Too many IDs (max ${maxCount})` };
      }
    }
  }
  if (ids.length === 0) {
    return { error: 'At least one ID is required' };
  }
  return { ids };
}

function clampInt(raw, def, min, max) {
  if (raw === undefined || raw === null || raw === '') return def;
  const n = Number.parseInt(String(raw), 10);
  if (!Number.isFinite(n)) return def;
  return Math.min(max, Math.max(min, n));
}

function buildUpstreamUrl(query) {
  const action = String(query.action || '').trim();
  if (!ALLOWED_ACTIONS.has(action)) {
    return { error: 'Unsupported action' };
  }

  if (action === 'search') {
    const classId = String(query.classId || '6').trim();
    if (!ALLOWED_CLASS_IDS.has(classId)) {
      return { error: 'Invalid classId' };
    }
    const params = new URLSearchParams();
    params.set('gameId', MINECRAFT_GAME_ID);
    params.set('classId', classId);
    params.set('sortField', ALLOWED_SORT_FIELDS.has(String(query.sortField || '')) ? String(query.sortField) : '2');
    params.set('sortOrder', 'desc');
    params.set('pageSize', String(clampInt(query.pageSize, 24, 1, 50)));
    params.set('index', String(clampInt(query.index, 0, 0, 500)));

    const searchFilter = typeof query.searchFilter === 'string' ? query.searchFilter.trim().slice(0, 100) : '';
    if (searchFilter) {
      params.set('searchFilter', searchFilter);
    }

    const gameVersion = typeof query.gameVersion === 'string' ? query.gameVersion.trim() : '';
    if (gameVersion) {
      if (!GAME_VERSION_RE.test(gameVersion)) {
        return { error: 'Invalid gameVersion' };
      }
      params.set('gameVersion', gameVersion);
    }

    const modLoaderType = typeof query.modLoaderType === 'string' ? query.modLoaderType.trim() : '';
    if (modLoaderType && (classId === '6' || classId === '4471')) {
      if (!ALLOWED_LOADERS.has(modLoaderType)) {
        return { error: 'Invalid modLoaderType' };
      }
      params.set('modLoaderType', modLoaderType);
    }

    return { action, classId, url: `${CF_API_BASE}/mods/search?${params.toString()}` };
  }

  const modId = String(query.modId || '').trim();
  if (!NUMERIC_ID_RE.test(modId)) {
    return { error: 'Invalid modId' };
  }

  if (action === 'mod') {
    return { action, url: `${CF_API_BASE}/mods/${modId}` };
  }

  if (action === 'files') {
    const params = new URLSearchParams();
    params.set('pageSize', String(clampInt(query.pageSize, 50, 1, 50)));
    params.set('index', String(clampInt(query.index, 0, 0, 500)));

    const gameVersion = typeof query.gameVersion === 'string' ? query.gameVersion.trim() : '';
    if (gameVersion) {
      if (!GAME_VERSION_RE.test(gameVersion)) {
        return { error: 'Invalid gameVersion' };
      }
      params.set('gameVersion', gameVersion);
    }

    const modLoaderType = typeof query.modLoaderType === 'string' ? query.modLoaderType.trim() : '';
    if (modLoaderType) {
      if (!ALLOWED_LOADERS.has(modLoaderType)) {
        return { error: 'Invalid modLoaderType' };
      }
      params.set('modLoaderType', modLoaderType);
    }

    return { action, url: `${CF_API_BASE}/mods/${modId}/files?${params.toString()}` };
  }

  const fileId = String(query.fileId || '').trim();
  if (!NUMERIC_ID_RE.test(fileId)) {
    return { error: 'Invalid fileId' };
  }
  return { action, url: `${CF_API_BASE}/mods/${modId}/files/${fileId}` };
}

module.exports = async function handler(req, res) {
  applySecurityHeaders(res);

  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    applySecurityHeaders(res, { noStore: true });
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = (process.env.CURSEFORGE_API_KEY || '').trim();
  if (!apiKey) {
    applySecurityHeaders(res, { noStore: true });
    return res.status(503).json({ error: 'CurseForge proxy not configured' });
  }

  const rl = await consumeRateLimit({
    bucketKey: `cf:min:${getClientIp(req)}`,
    windowSec: RATE_WINDOW_SEC,
    maxHits: RATE_MAX_REQ,
  });
  res.setHeader('X-CraftDeck-RateLimit-Store', rl.store);
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec || 60));
    applySecurityHeaders(res, { noStore: true });
    return res.status(429).json({ error: 'Rate limit exceeded' });
  }

  let built;
  let fetchMethod = 'GET';
  let fetchBody = undefined;

  if (req.method === 'POST') {
    const action = String((req.query && req.query.action) || '').trim();
    if (!ALLOWED_POST_ACTIONS.has(action)) {
      applySecurityHeaders(res, { noStore: true });
      return res.status(400).json({ error: 'Unsupported POST action' });
    }
    const parsedBody = await readJsonBody(req);
    if (parsedBody.tooLarge) {
      applySecurityHeaders(res, { noStore: true });
      return res.status(413).json({ error: parsedBody.error });
    }
    if (parsedBody.error) {
      applySecurityHeaders(res, { noStore: true });
      return res.status(400).json({ error: parsedBody.error });
    }
    const bodyObj = parsedBody.data || {};
    if (action === 'filesBatch') {
      const checked = sanitizeIdList(bodyObj.fileIds, MAX_BATCH_IDS);
      if (checked.error) {
        return res.status(400).json({ error: checked.error });
      }
      built = { action, url: `${CF_API_BASE}/mods/files` };
      fetchMethod = 'POST';
      fetchBody = JSON.stringify({ fileIds: checked.ids });
    } else {
      const checked = sanitizeIdList(bodyObj.modIds, MAX_BATCH_IDS);
      if (checked.error) {
        return res.status(400).json({ error: checked.error });
      }
      built = { action, url: `${CF_API_BASE}/mods` };
      fetchMethod = 'POST';
      fetchBody = JSON.stringify({ modIds: checked.ids });
    }
  } else {
    built = buildUpstreamUrl(req.query || {});
    if (built.error) {
      return res.status(400).json({ error: built.error });
    }
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20_000);
  try {
    const headers = {
      Accept: 'application/json',
      'x-api-key': apiKey,
      'User-Agent': 'CraftDeck-CurseForge-Proxy/1.1',
    };
    if (fetchBody !== undefined) {
      headers['Content-Type'] = 'application/json';
    }

    const upstream = await fetch(built.url, {
      method: fetchMethod,
      headers,
      body: fetchBody,
      signal: controller.signal,
    });

    const text = await upstream.text();
    if (!upstream.ok) {
      if (upstream.status === 429) {
        const ra = upstream.headers.get('retry-after');
        if (ra && /^\d{1,3}$/.test(ra.trim())) {
          res.setHeader('Retry-After', ra.trim());
        }
      }
      applySecurityHeaders(res, { noStore: true });
      const status = upstream.status === 404 ? 404 : upstream.status === 429 ? 429 : 502;
      return res.status(status).json({ error: `CurseForge upstream HTTP ${upstream.status}` });
    }

    let payload;
    try {
      payload = JSON.parse(text);
    } catch {
      return res.status(502).json({ error: 'Invalid JSON from CurseForge' });
    }

    if (built.action === 'mod') {
      const gameId = payload && payload.data ? Number(payload.data.gameId) : 0;
      if (gameId !== 432) {
        return res.status(403).json({ error: 'Resource is not a Minecraft project' });
      }
    }

    if (built.action === 'modsBatch' && payload && Array.isArray(payload.data)) {
      payload.data = payload.data.filter((item) => Number(item && item.gameId) === 432);
    }

    if (built.action === 'search' && payload && Array.isArray(payload.data)) {
      const expectedClass = Number(built.classId);
      payload.data = payload.data.filter((item) => Number(item && item.classId) === expectedClass);
    }

    if (req.method === 'POST') {
      res.setHeader('Cache-Control', 'private, no-store');
    } else {
      res.setHeader('Cache-Control', 'public, s-maxage=180, stale-while-revalidate=60');
    }
    return res.status(200).json(payload);
  } catch (err) {
    applySecurityHeaders(res, { noStore: true });
    const isTimeout = err && err.name === 'AbortError';
    return res.status(isTimeout ? 504 : 502).json({
      error: isTimeout ? 'CurseForge upstream timeout' : 'CurseForge upstream request failed',
    });
  } finally {
    clearTimeout(timer);
  }
};
