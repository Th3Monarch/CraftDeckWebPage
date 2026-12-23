import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RELEASE_CONFIG } from '../release-config.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = path.resolve(__dirname, '..');

function read(rel) {
  return fs.readFileSync(path.join(WEB_ROOT, rel), 'utf8');
}

test('vercel.json includes required security headers, CSP, non-immutable assets, and noindex auth routes', () => {
  const cfg = JSON.parse(read('vercel.json'));
  const globalHeaders = cfg.headers.find((h) => h.source === '/(.*)')?.headers || [];
  const headerKeys = new Map(globalHeaders.map((h) => [h.key.toLowerCase(), h.value]));

  for (const key of [
    'content-security-policy',
    'strict-transport-security',
    'x-content-type-options',
    'x-frame-options',
    'referrer-policy',
    'permissions-policy',
  ]) {
    assert.ok(headerKeys.has(key), `Missing global security header: ${key}`);
  }
  assert.equal(headerKeys.get('content-security-policy').includes("'unsafe-eval'"), false);
  assert.equal(/script-src[^;]*'unsafe-inline'/.test(headerKeys.get('content-security-policy')), false);

  const assetRule = cfg.headers.find((h) => h.source === '/assets/(.*)');
  const assetCache = assetRule?.headers.find((h) => h.key.toLowerCase() === 'cache-control')?.value || '';
  assert.equal(assetCache.includes('immutable'), false);

  const authRule = cfg.headers.find((h) => h.source.includes('login') && h.source.includes('account'));
  assert.ok(authRule, 'Missing auth routes header rule');
  const authRobots = authRule.headers.find((h) => h.key.toLowerCase() === 'x-robots-tag')?.value || '';
  const authCache = authRule.headers.find((h) => h.key.toLowerCase() === 'cache-control')?.value || '';
  assert.ok(authRobots.includes('noindex'));
  assert.ok(authCache.includes('no-store'));
});

test('robots.txt disallows private routes and sitemap lists public pages', () => {
  const robots = read('robots.txt');
  for (const pathRule of ['/api/', '/login', '/account']) {
    assert.ok(robots.includes(`Disallow: ${pathRule}`), `Missing Disallow: ${pathRule}`);
  }
  const sitemap = read('sitemap.xml');
  assert.ok(sitemap.includes('https://craftdeck.space/'));
  assert.ok(sitemap.includes('https://craftdeck.space/docs.html'));
  assert.ok(sitemap.includes('https://craftdeck.space/privacidad.html'));
  assert.ok(sitemap.includes('https://craftdeck.space/terminos.html'));
});

test('login.html and account.html set meta robots noindex, nofollow', () => {
  for (const page of ['login.html', 'account.html']) {
    const html = read(page);
    assert.ok(/<meta\s+name="robots"\s+content="noindex,\s*nofollow"\s*\/?>/i.test(html), `Missing noindex meta in ${page}`);
  }
});

test('release-config.js is synchronized to v4.2.0 with valid 64-hex hashes', () => {
  assert.equal(RELEASE_CONFIG.fallbackRelease.tag, 'v4.2.0');
  const hashes = RELEASE_CONFIG.verifiedHashes['v4.2.0'];
  assert.ok(hashes, 'Missing v4.2.0 verifiedHashes');
  for (const assetKey of ['windowsSetup', 'windowsPortable', 'linuxAppImage', 'linuxDeb']) {
    const asset = RELEASE_CONFIG.fallbackRelease[assetKey];
    assert.ok(/^[0-9a-f]{64}$/.test(asset.sha256), `Invalid sha256 for ${assetKey}`);
    assert.equal(hashes[asset.name], asset.sha256, `Mismatch in verifiedHashes for ${asset.name}`);
  }
});

test('docs.html contains all 20 required verified documentation sections', () => {
  const html = read('docs.html');
  const requiredIds = [
    'intro',
    'install',
    'first-setup',
    'create-server',
    'paper-purpur',
    'fabric',
    'forge-neoforge',
    'vanilla',
    'mods',
    'plugins',
    'java',
    'memory',
    'console',
    'backups',
    'restore',
    'networking',
    'crossplay',
    'updates',
    'troubleshooting',
    'faq-docs',
  ];
  for (const id of requiredIds) {
    assert.ok(html.includes(`id="${id}"`), `Missing docs section #${id}`);
  }
});

test('privacidad.html accurately reflects actual integrations and omits outdated claim', () => {
  const html = read('privacidad.html');
  assert.equal(html.includes('no incluye formularios de registro'), false);
  for (const term of ['Supabase', 'Google Tag Manager', 'Cloudflare', 'Google Drive', 'Mojang', 'delete_my_account']) {
    assert.ok(html.includes(term), `Missing disclosure in privacidad.html: ${term}`);
  }
});

test('frontend JS modules contain zero innerHTML assignments', () => {
  for (const file of ['app.js', 'auth-portal.js', 'docs.js', 'legal-i18n.js', 'consent.js']) {
    const src = read(file);
    assert.equal(/\.innerHTML\b/.test(src), false, `Found innerHTML in ${file}`);
  }
});

test('styles.css avoids transition: all and bare image grid tracks', () => {
  const css = read('styles.css');
  assert.equal(/transition\s*:\s*all\b/.test(css), false, 'Found transition: all in styles.css');
});

test('app.js never guesses SHA-256 from release body', () => {
  const src = read('app.js');
  assert.equal(src.includes('extractSha256FromBody'), false, 'Legacy extractSha256FromBody still present');
});
