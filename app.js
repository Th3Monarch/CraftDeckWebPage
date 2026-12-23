// CraftDeck Web Portal — Single-Source-of-Truth Releases, Interactive UI & 5-Language i18n (ES/EN/PT/FR/DE)
import { RELEASE_CONFIG } from './release-config.js';
import esDict from './locales/es.js';

const SUPPORTED_LANGS = ['es', 'en', 'pt', 'fr', 'de'];
const INTL_LOCALES = Object.freeze({
  es: 'es-ES',
  en: 'en-US',
  pt: 'pt-BR',
  fr: 'fr-FR',
  de: 'de-DE',
});
const LOCALE_CACHE = { es: esDict };

function detectInitialLang() {
  try {
    const params = new URLSearchParams(window.location.search);
    const qLang = (params.get('lang') || '').trim().toLowerCase().slice(0, 2);
    if (SUPPORTED_LANGS.includes(qLang)) return qLang;
  } catch {
    // ignore URL parse error
  }
  const saved = (localStorage.getItem('craftdeck-web-lang') || '').trim().toLowerCase().slice(0, 2);
  if (SUPPORTED_LANGS.includes(saved)) return saved;

  const browserLangs = Array.isArray(navigator.languages) && navigator.languages.length > 0
    ? navigator.languages
    : [navigator.language || 'es'];
  for (const raw of browserLangs) {
    const code = String(raw || '').trim().toLowerCase().slice(0, 2);
    if (SUPPORTED_LANGS.includes(code)) return code;
  }
  return 'es';
}

async function ensureLocaleLoaded(lang) {
  if (LOCALE_CACHE[lang]) return LOCALE_CACHE[lang];
  try {
    const mod = await import(`./locales/${lang}.js`);
    LOCALE_CACHE[lang] = mod.default || esDict;
    return LOCALE_CACHE[lang];
  } catch {
    return esDict;
  }
}

function detectInitialOs() {
  const ua = (navigator.userAgent || '').toLowerCase();
  if (ua.includes('linux') && !ua.includes('android')) return 'linux';
  return 'windows';
}

let currentLang = detectInitialLang();
let activeWizardView = 'engines';

let activeOsTab = detectInitialOs();
let activeVerifyOs = activeOsTab;
let activeTag = RELEASE_CONFIG.fallbackRelease.tag;
let activeWinAssetName = RELEASE_CONFIG.fallbackRelease.windowsSetup.name;
let activeLinuxAssetName = RELEASE_CONFIG.fallbackRelease.linuxAppImage.name;
let activeShaSumsUrl = RELEASE_CONFIG.fallbackRelease.sha256SumsUrl;
let activeChecksums = Object.create(null);
const RELEASES_CACHE_KEY = 'craftdeck-releases-cache-v5';
const RELEASES_CACHE_TTL_MS = 3 * 60 * 1000;
let cachedReleases = null;
let cachedErrorState = null;
let currentSha256 = '';
let toastTimer = null;

function t(key, vars = {}) {
  const dict = LOCALE_CACHE[currentLang] || esDict;
  let str = dict[key] || esDict[key] || key;
  for (const [k, v] of Object.entries(vars)) {
    str = str.replaceAll(`{${k}}`, String(v));
  }
  return str;
}

function showToast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(2)} MB`;
  return `${(bytes / 1024).toFixed(0)} KB`;
}

function formatDate(iso) {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat(INTL_LOCALES[currentLang] || 'es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(iso));
  } catch {
    return String(iso).slice(0, 10);
  }
}

function formatNumber(n) {
  try {
    return new Intl.NumberFormat(INTL_LOCALES[currentLang] || 'es-ES').format(n || 0);
  } catch {
    return String(n || 0);
  }
}

function pickWindowsSetupAsset(assets) {
  if (!Array.isArray(assets)) return null;
  const exes = assets.filter((a) => /\.exe$/i.test(a.name));
  return exes.find((a) => /setup/i.test(a.name)) || exes[0] || null;
}

function pickWindowsPortableAsset(assets, setup) {
  if (!Array.isArray(assets)) return null;
  const exes = assets.filter((a) => /\.exe$/i.test(a.name) && (!setup || a.name !== setup.name));
  return exes.find((a) => /portable/i.test(a.name)) || exes[0] || null;
}

function pickLinuxAppImageAsset(assets) {
  if (!Array.isArray(assets)) return null;
  return assets.find((a) => /\.appimage$/i.test(a.name) && !/(arm64|aarch64)/i.test(a.name)) || null;
}

function pickLinuxDebAsset(assets) {
  if (!Array.isArray(assets)) return null;
  return assets.find((a) => /\.deb$/i.test(a.name) && !/(arm64|aarch64)/i.test(a.name)) || null;
}

function lookupVerifiedSha256(tag, filename) {
  if (!filename) return '';
  if (tag === activeTag && activeChecksums && typeof activeChecksums[filename] === 'string') {
    const candidate = activeChecksums[filename].trim().toLowerCase();
    if (/^[0-9a-f]{64}$/.test(candidate)) return candidate;
  }
  const tagMap = RELEASE_CONFIG.verifiedHashes && RELEASE_CONFIG.verifiedHashes[tag];
  if (tagMap && typeof tagMap[filename] === 'string') {
    const candidate = tagMap[filename].trim().toLowerCase();
    if (/^[0-9a-f]{64}$/.test(candidate)) return candidate;
  }
  return '';
}

function isSafeHttpUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function createDownloadSvg() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '17');
  svg.setAttribute('height', '17');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2.2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4');
  const pl = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
  pl.setAttribute('points', '7 10 12 15 17 10');
  const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  ln.setAttribute('x1', '12');
  ln.setAttribute('y1', '15');
  ln.setAttribute('x2', '12');
  ln.setAttribute('y2', '3');
  svg.append(p, pl, ln);
  return svg;
}

// Safe DOM-only inline Markdown renderer (zero innerHTML)
function appendInlineMarkdown(parent, text) {
  if (!text) return;
  const tokenRe =
    /`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)|\*\*(.+?)\*\*|~~(.+?)~~|\*([^*\n]+)\*|(https?:\/\/[^\s<)]+[^\s<).,;!?])/g;
  let lastIndex = 0;
  let match;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parent.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
    }
    if (match[1] !== undefined) {
      const code = document.createElement('code');
      code.className = 'md-code';
      code.textContent = match[1];
      parent.appendChild(code);
    } else if (match[2] !== undefined && match[3] !== undefined) {
      if (isSafeHttpUrl(match[3])) {
        const a = document.createElement('a');
        a.className = 'md-link';
        a.href = match[3];
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        appendInlineMarkdown(a, match[2]);
        parent.appendChild(a);
      } else {
        parent.appendChild(document.createTextNode(match[0]));
      }
    } else if (match[4] !== undefined) {
      const strong = document.createElement('strong');
      appendInlineMarkdown(strong, match[4]);
      parent.appendChild(strong);
    } else if (match[5] !== undefined) {
      const del = document.createElement('del');
      appendInlineMarkdown(del, match[5]);
      parent.appendChild(del);
    } else if (match[6] !== undefined) {
      const em = document.createElement('em');
      appendInlineMarkdown(em, match[6]);
      parent.appendChild(em);
    } else if (match[7] !== undefined) {
      if (isSafeHttpUrl(match[7])) {
        const a = document.createElement('a');
        a.className = 'md-link';
        a.href = match[7];
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = match[7];
        parent.appendChild(a);
      } else {
        parent.appendChild(document.createTextNode(match[7]));
      }
    }
    lastIndex = tokenRe.lastIndex;
  }

  if (lastIndex < text.length) {
    parent.appendChild(document.createTextNode(text.slice(lastIndex)));
  }
}

function renderReleaseNotes(container, body) {
  container.textContent = '';
  if (!body || !body.trim()) {
    const p = document.createElement('p');
    p.textContent = t('dyn.noNotes');
    container.appendChild(p);
    return;
  }

  const lines = body.replace(/\r\n?/g, '\n').split('\n');
  let activeList = null;
  let activeListType = null;
  let lastTopLi = null;
  let activeSubList = null;
  let inCodeBlock = false;
  let codeLines = [];

  const resetLists = () => {
    activeList = null;
    activeListType = null;
    lastTopLi = null;
    activeSubList = null;
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (/^```/.test(trimmed)) {
      resetLists();
      if (!inCodeBlock) {
        inCodeBlock = true;
        codeLines = [];
      } else {
        const pre = document.createElement('pre');
        pre.className = 'md-pre';
        const code = document.createElement('code');
        code.textContent = codeLines.join('\n');
        pre.appendChild(code);
        container.appendChild(pre);
        inCodeBlock = false;
        codeLines = [];
      }
      continue;
    }
    if (inCodeBlock) {
      codeLines.push(rawLine);
      continue;
    }
    if (!trimmed) {
      resetLists();
      continue;
    }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      resetLists();
      const hr = document.createElement('hr');
      hr.className = 'md-hr';
      container.appendChild(hr);
      continue;
    }
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      resetLists();
      const level = headingMatch[1].length;
      const el = document.createElement(level === 1 ? 'h4' : level === 2 ? 'h5' : 'h6');
      el.className = `md-h${level}`;
      appendInlineMarkdown(el, headingMatch[2]);
      container.appendChild(el);
      continue;
    }
    const quoteMatch = trimmed.match(/^>\s?(.*)$/);
    if (quoteMatch) {
      resetLists();
      const bq = document.createElement('blockquote');
      bq.className = 'md-quote';
      appendInlineMarkdown(bq, quoteMatch[1]);
      container.appendChild(bq);
      continue;
    }
    const ulMatch = rawLine.match(/^(\s*)[-*•]\s+(.+)$/);
    if (ulMatch) {
      const indent = ulMatch[1].replace(/\t/g, '  ').length;
      const itemText = ulMatch[2].trim();
      if (indent >= 2 && lastTopLi) {
        if (!activeSubList) {
          activeSubList = document.createElement('ul');
          activeSubList.className = 'md-ul md-ul-nested';
          lastTopLi.appendChild(activeSubList);
        }
        const subLi = document.createElement('li');
        appendInlineMarkdown(subLi, itemText);
        activeSubList.appendChild(subLi);
      } else {
        if (!activeList || activeListType !== 'ul') {
          activeList = document.createElement('ul');
          activeList.className = 'md-ul';
          activeListType = 'ul';
          container.appendChild(activeList);
        }
        activeSubList = null;
        const li = document.createElement('li');
        appendInlineMarkdown(li, itemText);
        activeList.appendChild(li);
        lastTopLi = li;
      }
      continue;
    }
    const olMatch = rawLine.match(/^\s*\d+\.\s+(.+)$/);
    if (olMatch) {
      if (!activeList || activeListType !== 'ol') {
        activeList = document.createElement('ol');
        activeList.className = 'md-ol';
        activeListType = 'ol';
        container.appendChild(activeList);
      }
      activeSubList = null;
      const li = document.createElement('li');
      appendInlineMarkdown(li, olMatch[1].trim());
      activeList.appendChild(li);
      lastTopLi = li;
      continue;
    }
    resetLists();
    const p = document.createElement('p');
    appendInlineMarkdown(p, trimmed);
    container.appendChild(p);
  }

  if (inCodeBlock && codeLines.length > 0) {
    const pre = document.createElement('pre');
    pre.className = 'md-pre';
    const code = document.createElement('code');
    code.textContent = codeLines.join('\n');
    pre.appendChild(code);
    container.appendChild(pre);
  }
}

function resolveActiveSha256(filenameOverride) {
  const assetName = filenameOverride || (activeOsTab === 'linux' ? activeLinuxAssetName : activeWinAssetName);
  return lookupVerifiedSha256(activeTag, assetName);
}

function updateShaChip() {
  currentSha256 = resolveActiveSha256();
  const shaBtn = document.getElementById('copy-sha-btn');
  const shaPreview = document.getElementById('hero-sha-preview');
  if (shaBtn && shaPreview) {
    if (currentSha256) {
      shaPreview.textContent = `${currentSha256.slice(0, 12)}…`;
      shaBtn.title = currentSha256;
      shaBtn.classList.remove('hidden');
    } else {
      shaBtn.classList.add('hidden');
    }
  }
  const sumsLink = document.getElementById('sha-sums-link');
  const verifySumsLink = document.getElementById('verify-sums-link');
  if (sumsLink && activeShaSumsUrl) sumsLink.href = activeShaSumsUrl;
  if (verifySumsLink && activeShaSumsUrl) verifySumsLink.href = activeShaSumsUrl;
}

function updateVerifyCommand() {
  const cmdEl = document.getElementById('ps-verify-cmd');
  if (!cmdEl) return;
  if (activeVerifyOs === 'linux') {
    cmdEl.textContent = 'sha256sum -c SHA256SUMS.txt --ignore-missing';
  } else {
    cmdEl.textContent = `Get-FileHash ".\\${activeWinAssetName}" -Algorithm SHA256`;
  }
}

function setOsTab(os) {
  activeOsTab = os === 'linux' ? 'linux' : 'windows';
  document.querySelectorAll('[data-os-tab]').forEach((btn) => {
    const isSel = btn.getAttribute('data-os-tab') === activeOsTab;
    btn.setAttribute('aria-selected', String(isSel));
  });
  document.getElementById('os-panel-windows')?.classList.toggle('hidden', activeOsTab !== 'windows');
  document.getElementById('os-panel-linux')?.classList.toggle('hidden', activeOsTab !== 'linux');
  updateShaChip();
}

function setVerifyTab(os) {
  activeVerifyOs = os === 'linux' ? 'linux' : 'windows';
  document.querySelectorAll('[data-verify-tab]').forEach((btn) => {
    btn.setAttribute('aria-selected', String(btn.getAttribute('data-verify-tab') === activeVerifyOs));
  });
  updateVerifyCommand();
}

function syncVersionBadges(tag) {
  activeTag = tag;
  ['nav-version-badge', 'hero-tag-badge', 'footer-version-badge'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = tag;
  });
  document.title = t('page.title', { tag });
}

function applyStaticTranslations() {
  document.documentElement.lang = currentLang;
  const langLabel = document.getElementById('lang-label');
  if (langLabel) langLabel.textContent = currentLang.toUpperCase();

  document.querySelectorAll('.lang-option[data-lang-option]').forEach((btn) => {
    btn.setAttribute('aria-selected', String(btn.getAttribute('data-lang-option') === currentLang));
  });
  document.querySelectorAll('.mobile-lang-pill[data-lang-option]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lang-option') === currentLang));
  });

  const wizardTitle = document.getElementById('wizard-window-title');
  if (wizardTitle) {
    wizardTitle.textContent = t(
      activeWizardView === 'config' ? 'showcase.winWizard3' : 'showcase.winWizard1'
    );
  }

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key, { tag: activeTag });
  });

  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const key = el.getAttribute('data-i18n-aria');
    if (key) el.setAttribute('aria-label', t(key));
  });

  document.title = t('page.title', { tag: activeTag });
}

function applyFallbackReleaseUI(reason) {
  const fb = RELEASE_CONFIG.fallbackRelease;
  syncVersionBadges(fb.tag);
  activeWinAssetName = fb.windowsSetup.name;
  activeLinuxAssetName = fb.linuxAppImage.name;

  const statusText = document.getElementById('release-status-text');
  const heroDate = document.getElementById('hero-release-date');
  const notice = document.getElementById('release-notice');
  const noticeText = document.getElementById('release-notice-text');

  if (statusText) statusText.textContent = t('dyn.noReleasesPill', { tag: fb.tag });
  if (heroDate) heroDate.textContent = formatDate(fb.publishedAt);

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  const setHref = (id, url) => {
    const el = document.getElementById(id);
    if (el) el.href = url;
  };

  setText('win-asset-name', fb.windowsSetup.name);
  setText('win-asset-size', fb.windowsSetup.sizeLabel);
  setText('win-asset-downloads', t('download.winSub'));
  setHref('win-primary-btn', RELEASE_CONFIG.latestReleaseUrl);
  setHref('win-portable-btn', RELEASE_CONFIG.latestReleaseUrl);
  setText('win-primary-label', t('download.btnWinSetup'));
  setText('win-portable-label', t('download.btnWinPortable'));

  setText('linux-asset-name', fb.linuxAppImage.name);
  setText('linux-asset-size', fb.linuxAppImage.sizeLabel);
  setText('linux-asset-downloads', t('download.linuxSub'));
  setHref('linux-appimage-btn', RELEASE_CONFIG.latestReleaseUrl);
  setHref('linux-deb-btn', RELEASE_CONFIG.latestReleaseUrl);
  setText('linux-appimage-label', t('download.btnLinuxAppImage'));
  setText('linux-deb-label', t('download.btnLinuxDeb'));

  activeShaSumsUrl = fb.sha256SumsUrl;
  activeChecksums = Object.create(null);
  updateShaChip();
  updateVerifyCommand();

  if (notice && noticeText && reason) {
    notice.classList.remove('hidden');
    noticeText.textContent = reason === 'rate_limit' ? t('dyn.rateLimit') : t('dyn.fetchError');
  } else if (notice) {
    notice.classList.add('hidden');
  }

  const list = document.getElementById('releases-list');
  if (list && reason) {
    list.textContent = '';
    const box = document.createElement('div');
    box.className = 'release-empty';
    const h3 = document.createElement('h3');
    h3.textContent = t('dyn.emptyTitle');
    const p = document.createElement('p');
    p.textContent = t('dyn.emptyDesc');
    const a = document.createElement('a');
    a.className = 'btn-secondary';
    a.href = RELEASE_CONFIG.releasesUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = t('releases.openGithub');
    box.append(h3, p, a);
    list.appendChild(box);
  }
}

function renderReleases(releases) {
  const valid = releases.filter((r) => !r.draft);
  if (valid.length === 0) {
    applyFallbackReleaseUI('empty');
    return;
  }

  const latest = valid.find((r) => !r.prerelease) || valid[0];
  const winSetup = pickWindowsSetupAsset(latest.assets);
  const winPortable = pickWindowsPortableAsset(latest.assets, winSetup);
  const linuxAppImage = pickLinuxAppImageAsset(latest.assets);
  const linuxDeb = pickLinuxDebAsset(latest.assets);

  syncVersionBadges(latest.tag_name);
  document.getElementById('release-notice')?.classList.add('hidden');

  const publishedDate = formatDate(latest.published_at || latest.created_at);
  const statusText = document.getElementById('release-status-text');
  const heroDate = document.getElementById('hero-release-date');
  if (statusText) statusText.textContent = t('dyn.latestLive', { tag: latest.tag_name, date: publishedDate });
  if (heroDate) heroDate.textContent = publishedDate;

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  const setHref = (id, url) => {
    const el = document.getElementById(id);
    if (el) el.href = url;
  };

  if (winSetup) {
    activeWinAssetName = winSetup.name;
    setText('win-asset-name', winSetup.name);
    setText('win-asset-size', formatBytes(winSetup.size));
    setText('win-asset-downloads', t('dyn.downloadsCount', { count: formatNumber(winSetup.download_count) }));
    setHref('win-primary-btn', winSetup.browser_download_url);
    setText('win-primary-label', t('dyn.downloadSetup', { size: formatBytes(winSetup.size) }));
  } else {
    setHref('win-primary-btn', latest.html_url || RELEASE_CONFIG.releasesUrl);
  }

  const winPortBtn = document.getElementById('win-portable-btn');
  if (winPortBtn) {
    if (winPortable) {
      winPortBtn.href = winPortable.browser_download_url;
      setText('win-portable-label', t('dyn.downloadPortable', { size: formatBytes(winPortable.size) }));
      winPortBtn.classList.remove('hidden');
    } else {
      winPortBtn.classList.add('hidden');
    }
  }

  if (linuxAppImage) {
    activeLinuxAssetName = linuxAppImage.name;
    setText('linux-asset-name', linuxAppImage.name);
    setText('linux-asset-size', formatBytes(linuxAppImage.size));
    setText('linux-asset-downloads', t('dyn.downloadsCount', { count: formatNumber(linuxAppImage.download_count) }));
    setHref('linux-appimage-btn', linuxAppImage.browser_download_url);
    setText('linux-appimage-label', t('dyn.downloadAppImage', { size: formatBytes(linuxAppImage.size) }));
  } else {
    setHref('linux-appimage-btn', latest.html_url || RELEASE_CONFIG.releasesUrl);
  }

  const linuxDebBtn = document.getElementById('linux-deb-btn');
  if (linuxDebBtn) {
    if (linuxDeb) {
      linuxDebBtn.href = linuxDeb.browser_download_url;
      setText('linux-deb-label', t('dyn.downloadDeb', { size: formatBytes(linuxDeb.size) }));
      linuxDebBtn.classList.remove('hidden');
    } else {
      linuxDebBtn.classList.add('hidden');
    }
  }

  const shaSumsAsset = Array.isArray(latest.assets)
    ? latest.assets.find((a) => /^SHA256SUMS\.txt$/i.test(a.name))
    : null;
  activeShaSumsUrl =
    (shaSumsAsset && shaSumsAsset.browser_download_url) ||
    (latest.tag_name === RELEASE_CONFIG.fallbackRelease.tag
      ? RELEASE_CONFIG.fallbackRelease.sha256SumsUrl
      : latest.html_url || RELEASE_CONFIG.releasesUrl);
  updateShaChip();
  updateVerifyCommand();

  const list = document.getElementById('releases-list');
  if (!list) return;
  list.textContent = '';

  valid.forEach((rel, index) => {
    const isLatest = index === 0;
    const card = document.createElement('article');
    card.className = `release-item${isLatest ? ' is-latest' : ''}`;

    const top = document.createElement('div');
    top.className = 'release-top';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'release-title-wrap';

    const h3 = document.createElement('h3');
    h3.className = 'release-title';
    h3.textContent = rel.name || rel.tag_name;
    titleWrap.appendChild(h3);

    const tag = document.createElement('span');
    tag.className = 'version-pill';
    tag.textContent = rel.tag_name;
    titleWrap.appendChild(tag);

    if (isLatest) {
      const badge = document.createElement('span');
      badge.className = 'tag-badge';
      badge.textContent = rel.prerelease ? t('dyn.prereleaseBadge') : t('dyn.latestBadge');
      titleWrap.appendChild(badge);
    }

    const topActions = document.createElement('div');
    topActions.className = 'release-top-actions';

    const dateEl = document.createElement('a');
    dateEl.className = 'release-date link-subtle';
    dateEl.href = rel.html_url;
    dateEl.target = '_blank';
    dateEl.rel = 'noopener noreferrer';
    dateEl.textContent = `${formatDate(rel.published_at || rel.created_at)} ↗`;
    topActions.appendChild(dateEl);

    const startExpanded = isLatest && window.innerWidth > 680;
    const collapsible = document.createElement('div');
    collapsible.className = `release-collapsible${startExpanded ? '' : ' hidden'}`;

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'release-toggle-btn';
    toggleBtn.setAttribute('aria-expanded', String(startExpanded));
    toggleBtn.textContent = startExpanded ? t('dyn.collapseNotes') : t('dyn.expandNotes');
    toggleBtn.addEventListener('click', () => {
      const expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
      toggleBtn.setAttribute('aria-expanded', String(!expanded));
      toggleBtn.textContent = expanded ? t('dyn.expandNotes') : t('dyn.collapseNotes');
      collapsible.classList.toggle('hidden', expanded);
    });
    topActions.appendChild(toggleBtn);

    top.append(titleWrap, topActions);
    card.appendChild(top);

    const bodyEl = document.createElement('div');
    bodyEl.className = 'release-body';
    renderReleaseNotes(bodyEl, rel.body);
    collapsible.appendChild(bodyEl);

    if (Array.isArray(rel.assets) && rel.assets.length > 0) {
      const grid = document.createElement('div');
      grid.className = 'assets-grid';
      rel.assets.forEach((asset) => {
        const a = document.createElement('a');
        a.className = 'asset-card';
        a.href = asset.browser_download_url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';

        const info = document.createElement('div');
        info.className = 'asset-info';

        const name = document.createElement('span');
        name.className = 'asset-name';
        name.title = asset.name;
        name.textContent = asset.name;

        const exactSha = lookupVerifiedSha256(rel.tag_name, asset.name);
        const meta = document.createElement('span');
        meta.className = 'asset-meta';
        meta.textContent = `${formatBytes(asset.size)} · ${t('dyn.downloadsCount', {
          count: formatNumber(asset.download_count),
        })}`;
        if (exactSha) {
          meta.title = `SHA-256: ${exactSha}`;
          const shaSpan = document.createElement('span');
          shaSpan.className = 'mono';
          shaSpan.textContent = ` · ${exactSha.slice(0, 8)}…`;
          meta.appendChild(shaSpan);
          a.title = `${asset.name}\nSHA-256: ${exactSha}`;
        }

        info.append(name, meta);

        const iconWrap = document.createElement('span');
        iconWrap.className = 'asset-dl-icon';
        iconWrap.appendChild(createDownloadSvg());

        a.append(info, iconWrap);
        grid.appendChild(a);
      });
      collapsible.appendChild(grid);
    } else {
      const noAssets = document.createElement('p');
      noAssets.className = 'release-date';
      noAssets.textContent = t('dyn.noAssets');
      collapsible.appendChild(noAssets);
    }

    card.appendChild(collapsible);
    list.appendChild(card);
  });
}

function readReleasesSessionCache() {
  try {
    const raw = sessionStorage.getItem(RELEASES_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || Date.now() - Number(parsed.savedAt || 0) > RELEASES_CACHE_TTL_MS) return null;
    if (!Array.isArray(parsed.releases) || parsed.releases.length === 0) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeReleasesSessionCache(releases, checksums) {
  try {
    sessionStorage.setItem(
      RELEASES_CACHE_KEY,
      JSON.stringify({ savedAt: Date.now(), releases, checksums: checksums || {} }),
    );
  } catch {
    // ignore storage quota errors
  }
}

async function fetchReleases(manual = false) {
  if (!manual) {
    const hit = readReleasesSessionCache();
    if (hit) {
      activeChecksums = Object.assign(Object.create(null), hit.checksums || {});
      cachedReleases = hit.releases;
      cachedErrorState = null;
      renderReleases(cachedReleases);
      return;
    }
  }

  // 1. Prefer same-origin /api/updates (server-side cached releases + exact SHA256SUMS.txt map)
  if (RELEASE_CONFIG.updatesApiUrl) {
    try {
      const apiRes = await fetch(RELEASE_CONFIG.updatesApiUrl, {
        headers: { Accept: 'application/json' },
        cache: manual ? 'no-store' : 'default',
      });
      if (apiRes.ok) {
        const apiData = await apiRes.json();
        if (apiData && Array.isArray(apiData.releases) && apiData.releases.length > 0) {
          activeChecksums = Object.assign(Object.create(null), apiData.checksums || {});
          cachedReleases = apiData.releases;
          cachedErrorState = null;
          writeReleasesSessionCache(cachedReleases, activeChecksums);
          renderReleases(cachedReleases);
          if (manual) showToast(t('dyn.refreshed'));
          return;
        }
      }
    } catch {
      // Fallback to direct GitHub Releases API below (e.g., static mirror/local preview)
    }
  }

  // 2. Fallback: public GitHub Releases API (uses exact verifiedHashes map only; never guesses)
  try {
    const res = await fetch(RELEASE_CONFIG.apiReleasesUrl, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
    });

    if (res.status === 403) {
      cachedReleases = null;
      cachedErrorState = 'rate_limit';
      applyFallbackReleaseUI('rate_limit');
      return;
    }

    if (!res.ok) {
      cachedReleases = null;
      cachedErrorState = 'empty';
      applyFallbackReleaseUI('empty');
      return;
    }

    const data = await res.json();
    activeChecksums = Object.create(null);
    cachedReleases = Array.isArray(data) ? data : [];
    cachedErrorState = null;
    if (cachedReleases.length > 0) {
      writeReleasesSessionCache(cachedReleases, {});
    }
    renderReleases(cachedReleases);
    if (manual) showToast(t('dyn.refreshed'));
  } catch {
    cachedReleases = null;
    cachedErrorState = 'empty';
    applyFallbackReleaseUI('empty');
  }
}

function wireImageLightbox() {
  const imgs = Array.from(document.querySelectorAll('.app-window-media img'));
  if (imgs.length === 0) return;

  const modal = document.createElement('div');
  modal.id = 'img-lightbox';
  modal.className = 'img-lightbox hidden';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'img-lightbox-close';
  closeBtn.textContent = '×';
  closeBtn.setAttribute('aria-label', t('a11y.menuClose'));

  const modalImg = document.createElement('img');
  modalImg.className = 'img-lightbox-img';
  modalImg.alt = '';

  const caption = document.createElement('p');
  caption.className = 'img-lightbox-caption';

  modal.append(closeBtn, modalImg, caption);
  document.body.appendChild(modal);

  let activeTrigger = null;

  const close = () => {
    if (modal.classList.contains('hidden')) return;
    modal.classList.add('hidden');
    if (!document.body.classList.contains('drawer-open')) {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }
    if (activeTrigger && typeof activeTrigger.focus === 'function') {
      activeTrigger.focus();
    }
    activeTrigger = null;
  };

  const open = (img) => {
    const src = img.currentSrc || img.src;
    if (!src) return;
    activeTrigger = img;
    modalImg.src = src;
    modalImg.alt = img.alt || '';
    caption.textContent = img.alt || '';
    closeBtn.setAttribute('aria-label', t('a11y.menuClose'));
    modal.classList.remove('hidden');
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  };

  imgs.forEach((img) => {
    img.classList.add('img-zoomable');
    img.setAttribute('tabindex', '0');
    img.setAttribute('role', 'button');
    img.addEventListener('click', () => open(img));
    img.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open(img);
      }
    });
  });

  closeBtn.addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
      close();
    }
  });
}

function wireShowcaseTabs() {
  const tabs = Array.from(document.querySelectorAll('[data-showcase-tab]'));
  const trailerVideo = document.getElementById('official-trailer-video');

  const activate = (targetTab, moveFocus = false) => {
    const targetName = targetTab.getAttribute('data-showcase-tab');
    tabs.forEach((btn) => {
      const name = btn.getAttribute('data-showcase-tab');
      const isSelected = name === targetName;
      btn.setAttribute('aria-selected', String(isSelected));
      document.getElementById(`sc-panel-${name}`)?.classList.toggle('hidden', !isSelected);
    });
    if (targetName !== 'trailer' && trailerVideo && !trailerVideo.paused) {
      trailerVideo.pause();
    }
    if (moveFocus) targetTab.focus();
  };

  tabs.forEach((btn, idx) => {
    btn.addEventListener('click', () => activate(btn));
    btn.addEventListener('keydown', (e) => {
      let nextIdx = -1;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = tabs.length - 1;
      if (nextIdx !== -1) {
        e.preventDefault();
        activate(tabs[nextIdx], true);
      }
    });
  });

  // Sub-toggle inside Wizard tab (Step 1 engines / Step 3 RAM & port)
  document.querySelectorAll('[data-wizard-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const view = btn.getAttribute('data-wizard-view');
      activeWizardView = view === 'config' ? 'config' : 'engines';
      document.querySelectorAll('[data-wizard-view]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      document.getElementById('wizard-view-engines')?.classList.toggle('hidden', view !== 'engines');
      document.getElementById('wizard-view-config')?.classList.toggle('hidden', view !== 'config');
      const titleEl = document.getElementById('wizard-window-title');
      if (titleEl) {
        titleEl.textContent = t(
          activeWizardView === 'config' ? 'showcase.winWizard3' : 'showcase.winWizard1'
        );
      }
    });
  });
}

function wireFaqAccordion() {
  document.querySelectorAll('.faq-item .faq-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      if (!item) return;
      const isOpen = item.getAttribute('data-open') === 'true';
      item.setAttribute('data-open', String(!isOpen));
      btn.setAttribute('aria-expanded', String(!isOpen));
    });
  });
}

function wireMobileDrawer() {
  const btn = document.getElementById('mobile-menu-btn');
  const drawer = document.getElementById('mobile-nav-drawer');
  if (!btn || !drawer) return;

  const setOpen = (open) => {
    drawer.classList.toggle('hidden', !open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? t('a11y.menuClose') : t('a11y.menuOpen'));
    document.documentElement.classList.toggle('drawer-open', open);
    document.body.classList.toggle('drawer-open', open);
    document.documentElement.style.overflow = open ? 'hidden' : '';
    document.body.style.overflow = open ? 'hidden' : '';
  };

  btn.addEventListener('click', () => {
    const isOpen = btn.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen);
  });

  drawer.querySelectorAll('[data-mobile-link]').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 960 && btn.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
    }
  });
}

function wireRevealObserver() {
  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets = document.querySelectorAll('.reveal');
  if (prefersReduced || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  document.documentElement.classList.add('js-ready');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: '0px 0px 80px 0px' }
  );

  targets.forEach((el) => observer.observe(el));
}

async function setLanguage(lang) {
  const next = SUPPORTED_LANGS.includes(lang) ? lang : 'es';
  await ensureLocaleLoaded(next);
  currentLang = next;
  localStorage.setItem('craftdeck-web-lang', currentLang);
  applyStaticTranslations();
  window.dispatchEvent(new CustomEvent('craftdeck:lang-changed'));
  if (cachedReleases && cachedReleases.length > 0) {
    renderReleases(cachedReleases);
  } else {
    applyFallbackReleaseUI(cachedErrorState);
  }
}

function wireLanguagePicker() {
  const toggleBtn = document.getElementById('lang-toggle');
  const menu = document.getElementById('lang-menu');
  const menuOptions = menu ? Array.from(menu.querySelectorAll('[data-lang-option]')) : [];

  const closeMenu = (returnFocus = false) => {
    if (!toggleBtn || !menu) return;
    menu.classList.add('hidden');
    toggleBtn.setAttribute('aria-expanded', 'false');
    if (returnFocus) toggleBtn.focus();
  };

  const openMenu = () => {
    if (!toggleBtn || !menu) return;
    menu.classList.remove('hidden');
    toggleBtn.setAttribute('aria-expanded', 'true');
  };

  toggleBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
    if (isOpen) closeMenu(false);
    else openMenu();
  });

  document.querySelectorAll('[data-lang-option]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const lang = btn.getAttribute('data-lang-option');
      closeMenu(false);
      if (lang) await setLanguage(lang);
    });
  });

  menu?.addEventListener('keydown', (e) => {
    const idx = menuOptions.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      menuOptions[(idx + 1) % menuOptions.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      menuOptions[(idx - 1 + menuOptions.length) % menuOptions.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      menuOptions[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      menuOptions[menuOptions.length - 1]?.focus();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeMenu(true);
    }
  });

  document.addEventListener('click', (e) => {
    if (menu && !menu.classList.contains('hidden') && !e.target.closest('.lang-picker')) {
      closeMenu(false);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu && !menu.classList.contains('hidden')) {
      closeMenu(true);
    }
  });
}

function wireEvents() {
  wireLanguagePicker();

  document.querySelectorAll('[data-os-tab]').forEach((btn) => {
    btn.addEventListener('click', () => setOsTab(btn.getAttribute('data-os-tab')));
  });

  document.querySelectorAll('[data-verify-tab]').forEach((btn) => {
    btn.addEventListener('click', () => setVerifyTab(btn.getAttribute('data-verify-tab')));
  });

  document.getElementById('refresh-releases-btn')?.addEventListener('click', () => {
    fetchReleases(true);
  });

  document.getElementById('copy-sha-btn')?.addEventListener('click', async () => {
    if (!currentSha256) return;
    try {
      await navigator.clipboard.writeText(currentSha256);
      showToast(t('dyn.copied'));
    } catch {
      showToast(currentSha256);
    }
  });

  document.getElementById('copy-ps-btn')?.addEventListener('click', async () => {
    const cmd = document.getElementById('ps-verify-cmd')?.textContent || '';
    if (!cmd) return;
    try {
      await navigator.clipboard.writeText(cmd);
      showToast(t('dyn.copied'));
    } catch {
      showToast(cmd);
    }
  });

  wireShowcaseTabs();
  wireImageLightbox();
  wireFaqAccordion();
  wireMobileDrawer();
  wireRevealObserver();
}

async function bootstrap() {
  await ensureLocaleLoaded(currentLang);
  applyStaticTranslations();
  setOsTab(activeOsTab);
  setVerifyTab(activeVerifyOs);
  applyFallbackReleaseUI(null);
  wireEvents();
  fetchReleases(false);
}

bootstrap();
