// CraftDeck Download Portal — Live GitHub Releases Integration + ES/EN i18n

const CONFIG = {
  owner: 'Th3Monarch',
  repo: 'Local-Minecraft-Installer',
  defaultAssetName: 'MinecraftServerManager.exe',
};

const REPO_URL = `https://github.com/${CONFIG.owner}/${CONFIG.repo}`;
const RELEASES_URL = `${REPO_URL}/releases`;
const API_RELEASES = `https://api.github.com/repos/${CONFIG.owner}/${CONFIG.repo}/releases?per_page=10`;

const TRANSLATIONS = {
  es: {
    'nav.download': 'Descargar',
    'nav.trailer': 'Tráiler',
    'nav.features': 'Funciones',
    'nav.releases': 'Versiones',
    'nav.cta': 'Descargar .exe',
    'hero.checking': 'Consultando GitHub Releases...',
    'hero.titleStart': 'Tus servidores de Minecraft,',
    'hero.titleAccent': 'en un solo .exe',
    'hero.subtitle':
      'Crea y administra servidores con PaperMC, Purpur, Fabric, Forge, NeoForge o Vanilla. Java portable automático, tienda Modrinth v2, Bedrock Crossplay y túnel playit.gg en una app 100% nativa para Windows.',
    'download.windowsTitle': 'CraftDeck para Windows (64-bit)',
    'download.portable': 'Portable sin instalador',
    'download.btnPrimary': 'Descargar ejecutable (.exe)',
    'download.btnReleases': 'Ver Releases en GitHub',
    'download.btnAll': 'Todas las versiones',
    'download.sourceLabel': 'Fuente oficial:',
    'download.refresh': '↻ Actualizar release',
    'trailer.eyebrow': 'Tráiler oficial · 1080p 60fps',
    'trailer.title': 'Mira CraftDeck v4.0 en acción',
    'features.eyebrow': 'Diseñado para jugar sin fricción',
    'features.title': 'Todo lo que necesitas, incluido',
    'features.javaTitle': 'Java portable automático',
    'features.javaDesc':
      'Detecta e instala JRE 8, 17, 21 y 25 desde Adoptium v3 en 1 clic sin modificar las variables de tu Windows.',
    'features.modrinthTitle': 'Modrinth v2 integrado',
    'features.modrinthDesc':
      'Busca, instala y actualiza mods o plugins con verificación SHA-512 y resolución automática de dependencias.',
    'features.bedrockTitle': 'Bedrock Crossplay en 1 clic',
    'features.bedrockDesc':
      'Descarga e instala GeyserMC + Floodgate oficiales (API v2 con SHA-256) para jugar juntos desde PC, consola y móvil.',
    'features.networkTitle': 'Túnel playit.gg y UPnP',
    'features.networkDesc':
      'Comparte tu servidor con amigos sin abrir puertos en el router y copia la IP pública al instante.',
    'features.consoleTitle': 'Consola y diagnóstico inteligente',
    'features.consoleDesc':
      'Telemetría en vivo de RAM y CPU, comandos rápidos, análisis automático de crashes y editor seguro de configs.',
    'features.suiteTitle': 'Backups, Discord y 4 temas',
    'features.suiteDesc':
      'Respaldos ZIP programados, alertas vía Webhooks de Discord, bandeja de Windows, 4 temas visuales e interfaz ES/EN.',
    'releases.eyebrow': 'Sincronizado con GitHub Releases',
    'releases.title': 'Historial de versiones y ejecutables',
    'releases.openGithub': 'Abrir en GitHub ↗',
    'verify.title': 'Verificar integridad del ejecutable (PowerShell)',
    'verify.copy': 'Copiar comando',
    'footer.repo': 'Repositorio',
    'footer.issues': 'Reportar un bug',
    'footer.privacy': 'Privacidad',
    'footer.terms': 'Términos',
    'footer.cookies': 'Cookies',
    'footer.mojang': 'No es un producto oficial de Minecraft. No aprobado ni asociado con Mojang AB ni Microsoft.',
    'dyn.latestLive': 'Última versión publicada: {tag} · {date}',
    'dyn.downloadsCount': '{count} descargas',
    'dyn.downloadDirect': 'Descargar {name}',
    'dyn.noReleasesPill': 'Esperando primera publicación en GitHub Releases',
    'dyn.noReleasesNotice':
      'Aún no hay un Release público en {owner}/{repo} (o el repositorio es privado). En cuanto publiques un tag (por ejemplo v4.0.0) en modo público, esta página detectará automáticamente el ejecutable .exe aquí.',
    'dyn.emptyTitle': 'Sin ejecutables públicos todavía',
    'dyn.emptyDesc':
      'Publica tu primer GitHub Release con el ejecutable compilado (MinecraftServerManager.exe) y aparecerá automáticamente con tamaño, contador de descargas y notas de versión.',
    'dyn.rateLimit': 'Límite temporal de la API de GitHub alcanzado. Puedes descargar directamente desde GitHub Releases.',
    'dyn.copied': 'Copiado al portapapeles',
    'dyn.refreshed': 'Releases actualizados',
    'dyn.latestBadge': 'Última',
    'dyn.prereleaseBadge': 'Pre-release',
    'dyn.noNotes': 'Sin notas adicionales en este release.',
    'dyn.noAssets': 'Este release no contiene archivos adjuntos todavía.',
  },
  en: {
    'nav.download': 'Download',
    'nav.trailer': 'Trailer',
    'nav.features': 'Features',
    'nav.releases': 'Releases',
    'nav.cta': 'Download .exe',
    'hero.checking': 'Checking GitHub Releases...',
    'hero.titleStart': 'Your Minecraft servers,',
    'hero.titleAccent': 'in a single .exe',
    'hero.subtitle':
      'Create and manage PaperMC, Purpur, Fabric, Forge, NeoForge, or Vanilla servers. Automatic portable Java, Modrinth v2 store, Bedrock Crossplay, and playit.gg tunnel in a 100% native Windows app.',
    'download.windowsTitle': 'CraftDeck for Windows (64-bit)',
    'download.portable': 'Portable · No installer needed',
    'download.btnPrimary': 'Download executable (.exe)',
    'download.btnReleases': 'Open GitHub Releases',
    'download.btnAll': 'All releases',
    'download.sourceLabel': 'Official source:',
    'download.refresh': '↻ Refresh release',
    'trailer.eyebrow': 'Official trailer · 1080p 60fps',
    'trailer.title': 'See CraftDeck v4.0 in action',
    'features.eyebrow': 'Built for zero-friction hosting',
    'features.title': 'Everything you need, built in',
    'features.javaTitle': 'Automatic portable Java',
    'features.javaDesc':
      'Detects and installs Adoptium v3 JRE 8, 17, 21, and 25 in 1 click without touching your system PATH.',
    'features.modrinthTitle': 'Built-in Modrinth v2',
    'features.modrinthDesc':
      'Search, install, and update mods or plugins with SHA-512 verification and automatic dependency resolution.',
    'features.bedrockTitle': '1-Click Bedrock Crossplay',
    'features.bedrockDesc':
      'Downloads official GeyserMC + Floodgate (API v2 with SHA-256) so PC, console, and mobile play together.',
    'features.networkTitle': 'playit.gg Tunnel & UPnP',
    'features.networkDesc':
      'Share your server with friends without router port forwarding and copy your public address instantly.',
    'features.consoleTitle': 'Live Console & Smart Diagnostics',
    'features.consoleDesc':
      'Real-time RAM/CPU sparklines, quick commands, smart crash diagnostics, and a safe config file editor.',
    'features.suiteTitle': 'Backups, Discord & 4 Themes',
    'features.suiteDesc':
      'Scheduled ZIP backups, Discord Webhook alerts, Windows System Tray, 4 visual themes, and ES/EN i18n.',
    'releases.eyebrow': 'Synced with GitHub Releases',
    'releases.title': 'Release history & executables',
    'releases.openGithub': 'Open on GitHub ↗',
    'verify.title': 'Verify executable integrity (PowerShell)',
    'verify.copy': 'Copy command',
    'footer.repo': 'Repository',
    'footer.issues': 'Report a bug',
    'footer.privacy': 'Privacy',
    'footer.terms': 'Terms',
    'footer.cookies': 'Cookies',
    'footer.mojang': 'Not an official Minecraft product. Not approved by or associated with Mojang AB or Microsoft.',
    'dyn.latestLive': 'Latest release: {tag} · {date}',
    'dyn.downloadsCount': '{count} downloads',
    'dyn.downloadDirect': 'Download {name}',
    'dyn.noReleasesPill': 'Waiting for first public GitHub Release',
    'dyn.noReleasesNotice':
      'No public release was found yet for {owner}/{repo} (or the repo is currently private). Once you publish a public tag (e.g. v4.0.0), this page will automatically surface the .exe download here.',
    'dyn.emptyTitle': 'No public executables yet',
    'dyn.emptyDesc':
      'Publish your first GitHub Release with the compiled executable (MinecraftServerManager.exe) and it will automatically appear here with file size, download count, and changelog.',
    'dyn.rateLimit': 'GitHub API rate limit reached temporarily. You can download directly from GitHub Releases.',
    'dyn.copied': 'Copied to clipboard',
    'dyn.refreshed': 'Releases refreshed',
    'dyn.latestBadge': 'Latest',
    'dyn.prereleaseBadge': 'Pre-release',
    'dyn.noNotes': 'No additional release notes provided.',
    'dyn.noAssets': 'This release has no attached assets yet.',
  },
};

let currentLang = localStorage.getItem('craftdeck-web-lang') || (navigator.language.startsWith('en') ? 'en' : 'es');
let cachedReleases = null;
let cachedErrorState = null;
let currentSha256 = '';
let toastTimer = null;

function t(key, vars = {}) {
  const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.es;
  let str = dict[key] || TRANSLATIONS.es[key] || key;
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
    return new Intl.DateTimeFormat(currentLang === 'en' ? 'en-US' : 'es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

function formatNumber(n) {
  try {
    return new Intl.NumberFormat(currentLang === 'en' ? 'en-US' : 'es-ES').format(n || 0);
  } catch {
    return String(n || 0);
  }
}

function pickPrimaryAsset(assets) {
  if (!Array.isArray(assets) || assets.length === 0) return null;
  const exes = assets.filter((a) => /\.exe$/i.test(a.name));
  if (exes.length > 0) {
    return exes.find((a) => /craftdeck|minecraftservermanager/i.test(a.name)) || exes[0];
  }
  const zips = assets.filter((a) => /\.(zip|msi)$/i.test(a.name));
  if (zips.length > 0) return zips[0];
  return assets.find((a) => !/\.(sha256|txt|sig)$/i.test(a.name)) || assets[0];
}

function extractSha256FromBody(body) {
  if (!body) return '';
  const match = body.match(/\b[a-fA-F0-9]{64}\b/);
  return match ? match[0].toLowerCase() : '';
}

function createDownloadSvg() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '18');
  svg.setAttribute('height', '18');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2.3');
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

// Safe DOM-only Markdown subset renderer (headings, bullet lists, paragraphs)
function renderReleaseNotes(container, body) {
  container.textContent = '';
  if (!body || !body.trim()) {
    const p = document.createElement('p');
    p.textContent = t('dyn.noNotes');
    container.appendChild(p);
    return;
  }

  const lines = body.replace(/\r/g, '').split('\n');
  let activeList = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      activeList = null;
      continue;
    }

    if (/^[-*•]\s+/.test(line)) {
      if (!activeList) {
        activeList = document.createElement('ul');
        container.appendChild(activeList);
      }
      const li = document.createElement('li');
      li.textContent = line.replace(/^[-*•]\s+/, '').replace(/\*\*(.*?)\*\*/g, '$1');
      activeList.appendChild(li);
      continue;
    }

    activeList = null;
    const p = document.createElement('p');
    if (/^#{1,3}\s+/.test(line)) {
      const strong = document.createElement('strong');
      strong.textContent = line.replace(/^#{1,3}\s+/, '');
      p.appendChild(strong);
    } else {
      p.textContent = line.replace(/\*\*(.*?)\*\*/g, '$1');
    }
    container.appendChild(p);
  }
}

function applyStaticTranslations() {
  document.documentElement.lang = currentLang;
  const langLabel = document.getElementById('lang-label');
  if (langLabel) langLabel.textContent = currentLang.toUpperCase();

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });
}

function renderFallbackState(reason) {
  const statusText = document.getElementById('release-status-text');
  const notice = document.getElementById('release-notice');
  const noticeText = document.getElementById('release-notice-text');
  const primaryBtn = document.getElementById('primary-download-btn');
  const primaryLabel = document.getElementById('primary-download-label');
  const navDownloadBtn = document.getElementById('nav-download-btn');
  const shaBtn = document.getElementById('copy-sha-btn');
  const list = document.getElementById('releases-list');

  if (statusText) statusText.textContent = t('dyn.noReleasesPill');
  if (notice && noticeText) {
    notice.classList.remove('hidden');
    noticeText.textContent =
      reason === 'rate_limit'
        ? t('dyn.rateLimit')
        : t('dyn.noReleasesNotice', { owner: CONFIG.owner, repo: CONFIG.repo });
  }
  if (primaryBtn) primaryBtn.href = RELEASES_URL;
  if (primaryLabel) primaryLabel.textContent = t('download.btnReleases');
  if (navDownloadBtn) navDownloadBtn.href = RELEASES_URL;
  if (shaBtn) shaBtn.classList.add('hidden');

  if (list) {
    list.textContent = '';
    const box = document.createElement('div');
    box.className = 'release-empty';
    const h3 = document.createElement('h3');
    h3.textContent = t('dyn.emptyTitle');
    const p = document.createElement('p');
    p.textContent = t('dyn.emptyDesc');
    const a = document.createElement('a');
    a.className = 'btn-secondary';
    a.href = RELEASES_URL;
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
    renderFallbackState('empty');
    return;
  }

  const latest = valid.find((r) => !r.prerelease) || valid[0];
  const primaryAsset = pickPrimaryAsset(latest.assets);

  const navBadge = document.getElementById('nav-version-badge');
  const statusText = document.getElementById('release-status-text');
  const heroTag = document.getElementById('hero-tag-badge');
  const heroName = document.getElementById('hero-asset-name');
  const heroSize = document.getElementById('hero-asset-size');
  const heroDownloads = document.getElementById('hero-asset-downloads');
  const primaryBtn = document.getElementById('primary-download-btn');
  const primaryLabel = document.getElementById('primary-download-label');
  const navDownloadBtn = document.getElementById('nav-download-btn');
  const psCmd = document.getElementById('ps-verify-cmd');
  const notice = document.getElementById('release-notice');

  if (notice) notice.classList.add('hidden');
  if (navBadge) navBadge.textContent = latest.tag_name;
  if (heroTag) heroTag.textContent = latest.tag_name;
  if (statusText) {
    statusText.textContent = t('dyn.latestLive', {
      tag: latest.tag_name,
      date: formatDate(latest.published_at || latest.created_at),
    });
  }

  if (primaryAsset) {
    if (heroName) heroName.textContent = primaryAsset.name;
    if (heroSize) heroSize.textContent = formatBytes(primaryAsset.size);
    if (heroDownloads) {
      heroDownloads.textContent = t('dyn.downloadsCount', {
        count: formatNumber(primaryAsset.download_count),
      });
    }
    if (primaryBtn) primaryBtn.href = primaryAsset.browser_download_url;
    if (primaryLabel) primaryLabel.textContent = t('dyn.downloadDirect', { name: primaryAsset.name });
    if (navDownloadBtn) navDownloadBtn.href = primaryAsset.browser_download_url;
    if (psCmd) psCmd.textContent = `Get-FileHash .\\${primaryAsset.name} -Algorithm SHA256`;
  } else {
    if (primaryBtn) primaryBtn.href = latest.html_url || RELEASES_URL;
    if (primaryLabel) primaryLabel.textContent = t('download.btnReleases');
    if (navDownloadBtn) navDownloadBtn.href = latest.html_url || RELEASES_URL;
  }

  currentSha256 = extractSha256FromBody(latest.body);
  const shaBtn = document.getElementById('copy-sha-btn');
  const shaPreview = document.getElementById('hero-sha-preview');
  if (shaBtn && shaPreview) {
    if (currentSha256) {
      shaPreview.textContent = `${currentSha256.slice(0, 12)}…`;
      shaBtn.classList.remove('hidden');
    } else {
      shaBtn.classList.add('hidden');
    }
  }

  const list = document.getElementById('releases-list');
  if (!list) return;
  list.textContent = '';

  valid.forEach((rel, index) => {
    const card = document.createElement('article');
    card.className = `release-item${index === 0 ? ' is-latest' : ''}`;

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

    if (index === 0) {
      const badge = document.createElement('span');
      badge.className = 'tag-badge';
      badge.textContent = rel.prerelease ? t('dyn.prereleaseBadge') : t('dyn.latestBadge');
      titleWrap.appendChild(badge);
    }

    const dateEl = document.createElement('a');
    dateEl.className = 'release-date link-subtle';
    dateEl.href = rel.html_url;
    dateEl.target = '_blank';
    dateEl.rel = 'noopener noreferrer';
    dateEl.textContent = `${formatDate(rel.published_at || rel.created_at)} ↗`;

    top.append(titleWrap, dateEl);
    card.appendChild(top);

    const bodyEl = document.createElement('div');
    bodyEl.className = 'release-body';
    renderReleaseNotes(bodyEl, rel.body);
    card.appendChild(bodyEl);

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

        const meta = document.createElement('span');
        meta.className = 'asset-meta';
        meta.textContent = `${formatBytes(asset.size)} · ${t('dyn.downloadsCount', {
          count: formatNumber(asset.download_count),
        })}`;

        info.append(name, meta);

        const iconWrap = document.createElement('span');
        iconWrap.className = 'asset-dl-icon';
        iconWrap.appendChild(createDownloadSvg());

        a.append(info, iconWrap);
        grid.appendChild(a);
      });

      card.appendChild(grid);
    } else {
      const noAssets = document.createElement('p');
      noAssets.className = 'release-date';
      noAssets.textContent = t('dyn.noAssets');
      card.appendChild(noAssets);
    }

    list.appendChild(card);
  });
}

async function fetchReleases(manual = false) {
  try {
    const res = await fetch(API_RELEASES, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
    });

    if (res.status === 403) {
      cachedReleases = null;
      cachedErrorState = 'rate_limit';
      renderFallbackState('rate_limit');
      return;
    }

    if (!res.ok) {
      cachedReleases = null;
      cachedErrorState = 'empty';
      renderFallbackState('empty');
      return;
    }

    const data = await res.json();
    cachedReleases = Array.isArray(data) ? data : [];
    cachedErrorState = null;
    renderReleases(cachedReleases);
    if (manual) showToast(t('dyn.refreshed'));
  } catch {
    cachedReleases = null;
    cachedErrorState = 'empty';
    renderFallbackState('empty');
  }
}

function wireEvents() {
  document.getElementById('lang-toggle')?.addEventListener('click', () => {
    currentLang = currentLang === 'es' ? 'en' : 'es';
    localStorage.setItem('craftdeck-web-lang', currentLang);
    applyStaticTranslations();
    window.dispatchEvent(new CustomEvent('craftdeck:lang-changed'));
    if (cachedReleases && cachedReleases.length > 0) {
      renderReleases(cachedReleases);
    } else {
      renderFallbackState(cachedErrorState || 'empty');
    }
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
}

applyStaticTranslations();
wireEvents();
fetchReleases(false);
