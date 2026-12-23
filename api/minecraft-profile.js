'use strict';

const { applyCors, applySecurityHeaders, getClientIp, consumeRateLimit } = require('./_lib/security');

const USERNAME_RE = /^[A-Za-z0-9_]{3,16}$/;
const RATE_WINDOW_SEC = 60;
const RATE_MAX_REQ = 30;

function formatDashedUuid(raw) {
  const clean = String(raw || '').trim().toLowerCase().replace(/-/g, '');
  if (!/^[0-9a-f]{32}$/.test(clean)) return '';
  return `${clean.slice(0, 8)}-${clean.slice(8, 12)}-${clean.slice(12, 16)}-${clean.slice(16, 20)}-${clean.slice(20)}`;
}

module.exports = async function handler(req, res) {
  applySecurityHeaders(res);
  applyCors(req, res, { methods: 'GET, OPTIONS', headers: 'Content-Type' });

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, OPTIONS');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const rl = await consumeRateLimit({
    bucketKey: `mcprof:min:${getClientIp(req)}`,
    windowSec: RATE_WINDOW_SEC,
    maxHits: RATE_MAX_REQ,
  });
  res.setHeader('X-CraftDeck-RateLimit-Store', rl.store);
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec || 60));
    applySecurityHeaders(res, { noStore: true });
    return res.status(429).json({ error: 'Rate limit exceeded' });
  }

  const username = String(req.query.username || '').trim();
  if (!USERNAME_RE.test(username)) {
    return res.status(400).json({ error: 'Nombre de usuario inválido (3-16 caracteres alfanuméricos o _).' });
  }

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    const resp = await fetch(
      `https://api.mojang.com/users/profiles/minecraft/${encodeURIComponent(username)}`,
      {
        headers: { 'User-Agent': 'CraftDeck-Profile-API/1.0' },
        signal: ctrl.signal,
      },
    );
    if (resp.status === 204 || resp.status === 404) {
      return res.status(404).json({ error: 'Jugador de Minecraft no encontrado.' });
    }
    if (!resp.ok) {
      return res.status(502).json({ error: `Mojang API respondió HTTP ${resp.status}` });
    }
    const data = await resp.json();
    const rawId = String(data && data.id ? data.id : '').trim().toLowerCase();
    const dashedUuid = formatDashedUuid(rawId);
    if (!rawId || !dashedUuid) {
      return res.status(502).json({ error: 'Respuesta inesperada de Mojang API.' });
    }

    res.setHeader('Cache-Control', 'public, max-age=600, s-maxage=600, stale-while-revalidate=1200');
    return res.status(200).json({
      uuid: rawId,
      dashedUuid,
      username: String(data.name || username),
      avatarUrl: `https://mc-heads.net/avatar/${rawId}/128`,
    });
  } catch (err) {
    if (err && err.name === 'AbortError') {
      return res.status(504).json({ error: 'Mojang API tardó demasiado en responder.' });
    }
    return res.status(502).json({ error: 'No se pudo consultar Mojang API.' });
  } finally {
    clearTimeout(timer);
  }
};
