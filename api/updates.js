'use strict';

const {
  applyCors,
  applySecurityHeaders,
  getClientIp,
  consumeRateLimit,
  parseSha256Sums,
  isAllowedChecksumUrl,
} = require('./_lib/security');

const GITHUB_RELEASES_API = 'https://api.github.com/repos/Th3Monarch/CraftDeck-V4/releases?per_page=15';
const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_BODY_BYTES = 2048;
const VERSION_RE = /^[0-9A-Za-z._-]{1,32}$/;
const ALLOWED_CHANNELS = new Set(['stable', 'beta']);
const ALLOWED_PLATFORMS = new Set(['windows', 'linux', 'macos', 'unknown']);
const ALLOWED_ASSET_KINDS = new Set(['setup', 'portable', 'appimage', 'deb', 'check']);
const ALLOWED_SOURCES = new Set(['app', 'web']);

const RATE_WINDOW_SEC = 60;
const RATE_MAX_POST = 30;

let releasesCache = {
  data: null,
  fetchedAt: 0,
};

const checksumsCache = new Map();

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    if (req.body && typeof req.body === 'object') {
      resolve(req.body);
      return;
    }
    if (typeof req.body === 'string') {
      if (req.body.length > MAX_BODY_BYTES) {
        reject(new Error('Body too large'));
        return;
      }
      try {
        resolve(req.body ? JSON.parse(req.body) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
      return;
    }
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error('Body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8').trim();
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

async function fetchWithTimeout(url, options, timeoutMs) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchGitHubReleases() {
  const now = Date.now();
  if (releasesCache.data && now - releasesCache.fetchedAt < CACHE_TTL_MS) {
    return releasesCache.data;
  }

  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'CraftDeck-Updates-API/1.0',
  };
  const ghToken = String(process.env.GITHUB_TOKEN || '').trim();
  if (ghToken) {
    headers.Authorization = `Bearer ${ghToken}`;
  }

  const resp = await fetchWithTimeout(GITHUB_RELEASES_API, { headers }, 8000);
  if (!resp.ok) {
    if (releasesCache.data) return releasesCache.data;
    throw new Error(`GitHub API HTTP ${resp.status}`);
  }
  const list = await resp.json();
  if (!Array.isArray(list)) {
    throw new Error('Unexpected GitHub releases payload');
  }
  releasesCache = { data: list, fetchedAt: now };
  return list;
}

async function fetchChecksumsMap(checksumsUrl) {
  if (!isAllowedChecksumUrl(checksumsUrl)) return Object.create(null);
  const now = Date.now();
  const cached = checksumsCache.get(checksumsUrl);
  if (cached && now - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.map;
  }
  try {
    const resp = await fetchWithTimeout(
      checksumsUrl,
      {
        headers: {
          Accept: 'text/plain',
          'User-Agent': 'CraftDeck-Updates-API/1.1',
        },
      },
      5000,
    );
    if (!resp.ok) return cached ? cached.map : Object.create(null);
    const text = await resp.text();
    const map = parseSha256Sums(text);
    if (checksumsCache.size > 20) checksumsCache.clear();
    checksumsCache.set(checksumsUrl, { map, fetchedAt: now });
    return map;
  } catch {
    return cached ? cached.map : Object.create(null);
  }
}

function classifyAssets(rawAssets, checksumsMap) {
  const assets = {
    windowsSetup: null,
    windowsPortable: null,
    linuxAppImage: null,
    linuxDeb: null,
  };
  let checksumsUrl = '';

  for (const a of Array.isArray(rawAssets) ? rawAssets : []) {
    const name = String(a.name || '').trim();
    const low = name.toLowerCase();
    const url = String(a.browser_download_url || '').trim();
    if (!url.startsWith('https://')) continue;
    const item = {
      name,
      url,
      size: Number(a.size) || 0,
      downloadCount: Number(a.download_count) || 0,
    };
    if (checksumsMap && checksumsMap[name]) {
      item.sha256 = checksumsMap[name];
    }

    if (low === 'sha256sums.txt') {
      checksumsUrl = url;
    } else if (low.includes('setup') && low.endsWith('.exe')) {
      assets.windowsSetup = item;
    } else if (low.includes('portable') && low.endsWith('.exe')) {
      assets.windowsPortable = item;
    } else if (low.endsWith('.appimage') && !low.includes('arm64') && !low.includes('aarch64')) {
      assets.linuxAppImage = item;
    } else if (low.endsWith('.deb') && (low.includes('amd64') || low.includes('x86_64'))) {
      assets.linuxDeb = item;
    }
  }

  return { assets, checksumsUrl };
}

function mapReleaseSummary(rel) {
  return {
    tag_name: String(rel.tag_name || ''),
    name: String(rel.name || rel.tag_name || ''),
    prerelease: Boolean(rel.prerelease),
    published_at: String(rel.published_at || ''),
    created_at: String(rel.created_at || ''),
    html_url: String(rel.html_url || ''),
    body: String(rel.body || '').slice(0, 12000),
    assets: (Array.isArray(rel.assets) ? rel.assets : [])
      .filter((a) => a && typeof a.browser_download_url === 'string' && a.browser_download_url.startsWith('https://'))
      .map((a) => ({
        name: String(a.name || ''),
        size: Number(a.size) || 0,
        download_count: Number(a.download_count) || 0,
        browser_download_url: String(a.browser_download_url || ''),
      })),
  };
}

async function fetchSupabaseStats() {
  const supabaseUrl = String(process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const supabaseKey = String(process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || '').trim();
  if (!supabaseUrl || !supabaseKey) return [];

  try {
    const resp = await fetchWithTimeout(
      `${supabaseUrl}/rest/v1/release_counters?select=version,channel,platform,downloads_count`,
      {
        headers: {
          apikey: supabaseKey,
          Accept: 'application/json',
        },
      },
      2500,
    );
    if (!resp.ok) return [];
    const rows = await resp.json();
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

module.exports = async function handler(req, res) {
  applySecurityHeaders(res);
  applyCors(req, res, { methods: 'GET, POST, OPTIONS', headers: 'Content-Type' });

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method === 'GET') {
    const q = req.query || {};
    const rawChannel = String(q.channel || 'stable').trim().toLowerCase();
    const channel = ALLOWED_CHANNELS.has(rawChannel) ? rawChannel : 'stable';
    const rawOs = String(q.os || '').trim().toLowerCase();
    const osFilter = rawOs === 'windows' || rawOs === 'linux' ? rawOs : '';
    const includeReleases = String(q.includeReleases || '') === '1';

    try {
      const [releases, stats] = await Promise.all([
        fetchGitHubReleases(),
        fetchSupabaseStats(),
      ]);

      const published = releases.filter((r) => r && !r.draft);
      let chosen = null;
      if (channel === 'beta') {
        chosen = published[0] || null;
      } else {
        chosen = published.find((r) => !r.prerelease) || published[0] || null;
      }
      if (!chosen) {
        applySecurityHeaders(res, { noStore: true });
        return res.status(404).json({ error: 'No releases found' });
      }

      const tag = String(chosen.tag_name || '').trim();
      const version = tag.replace(/^v/i, '');
      const initialClass = classifyAssets(chosen.assets, null);
      const checksumsMap = await fetchChecksumsMap(initialClass.checksumsUrl);
      const { assets, checksumsUrl } = classifyAssets(chosen.assets, checksumsMap);

      let latestBeta = null;
      if (channel === 'stable') {
        const newestPre = published.find((r) => r.prerelease);
        if (newestPre && newestPre.tag_name !== tag) {
          latestBeta = {
            tag: String(newestPre.tag_name || ''),
            version: String(newestPre.tag_name || '').replace(/^v/i, ''),
            publishedAt: String(newestPre.published_at || ''),
            releaseUrl: String(newestPre.html_url || ''),
          };
        }
      }

      let filteredAssets = assets;
      if (osFilter === 'windows') {
        filteredAssets = {
          windowsSetup: assets.windowsSetup,
          windowsPortable: assets.windowsPortable,
        };
      } else if (osFilter === 'linux') {
        filteredAssets = {
          linuxAppImage: assets.linuxAppImage,
          linuxDeb: assets.linuxDeb,
        };
      }

      const totalDownloads = stats.reduce((sum, row) => sum + (Number(row.downloads_count) || 0), 0);

      const responsePayload = {
        channel,
        version,
        tag,
        prerelease: Boolean(chosen.prerelease),
        publishedAt: String(chosen.published_at || ''),
        releaseUrl: String(chosen.html_url || ''),
        releaseNotes: String(chosen.body || '').slice(0, 12000),
        checksumsUrl,
        checksums: { ...checksumsMap },
        latestBeta,
        assets: filteredAssets,
        stats: {
          totalRecorded: totalDownloads,
          byPlatform: stats,
        },
        source: 'github',
      };
      if (includeReleases) {
        responsePayload.releases = published.slice(0, 10).map(mapReleaseSummary);
      }

      res.setHeader('Cache-Control', 'public, s-maxage=180, stale-while-revalidate=300');
      return res.status(200).json(responsePayload);
    } catch (err) {
      applySecurityHeaders(res, { noStore: true });
      return res.status(502).json({ error: err && err.message ? err.message : 'Upstream error' });
    }
  }

  if (req.method === 'POST') {
    applySecurityHeaders(res, { noStore: true });
    const rl = await consumeRateLimit({
      bucketKey: `updates:post:${getClientIp(req)}`,
      windowSec: RATE_WINDOW_SEC,
      maxHits: RATE_MAX_POST,
    });
    res.setHeader('X-CraftDeck-RateLimit-Store', rl.store);
    if (!rl.allowed) {
      res.setHeader('Retry-After', String(rl.retryAfterSec || 60));
      return res.status(429).json({ error: 'Rate limit exceeded' });
    }

    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      return res.status(400).json({ error: err.message || 'Invalid body' });
    }

    const version = String(body.version || '').trim().replace(/^v/i, '');
    const channel = String(body.channel || 'stable').trim().toLowerCase();
    const platform = String(body.platform || 'unknown').trim().toLowerCase();
    const assetKind = String(body.assetKind || 'check').trim().toLowerCase();
    const source = String(body.source || 'app').trim().toLowerCase();

    if (!VERSION_RE.test(version)) {
      return res.status(400).json({ error: 'Invalid version' });
    }
    if (!ALLOWED_CHANNELS.has(channel)) {
      return res.status(400).json({ error: 'Invalid channel' });
    }
    if (!ALLOWED_PLATFORMS.has(platform)) {
      return res.status(400).json({ error: 'Invalid platform' });
    }
    if (!ALLOWED_ASSET_KINDS.has(assetKind)) {
      return res.status(400).json({ error: 'Invalid assetKind' });
    }
    if (!ALLOWED_SOURCES.has(source)) {
      return res.status(400).json({ error: 'Invalid source' });
    }

    const supabaseUrl = String(process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
    const supabaseKey = String(process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || '').trim();
    if (!supabaseUrl || !supabaseKey) {
      return res.status(200).json({ ok: true, stored: false });
    }

    try {
      const resp = await fetchWithTimeout(
        `${supabaseUrl}/rest/v1/download_events`,
        {
          method: 'POST',
          headers: {
            apikey: supabaseKey,
            'Content-Type': 'application/json',
            Prefer: 'return=minimal',
          },
          body: JSON.stringify({
            version,
            channel,
            platform,
            asset_kind: assetKind,
            source,
          }),
        },
        4000,
      );
      if (!resp.ok) {
        return res.status(502).json({ error: `Telemetry store HTTP ${resp.status}` });
      }
      return res.status(200).json({ ok: true, stored: true });
    } catch {
      return res.status(502).json({ error: 'Telemetry store unreachable' });
    }
  }

  res.setHeader('Allow', 'GET, POST, OPTIONS');
  return res.status(405).json({ error: 'Method not allowed' });
};
