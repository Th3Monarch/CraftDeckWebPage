// CraftDeck Download Portal — Live GitHub Releases Integration + ES/EN i18n

const CONFIG = {
  owner: 'Th3Monarch',
  repo: 'CraftDeck-V4',
  defaultAssetName: 'CraftDeck V4.0.3.exe',
};

const REPO_URL = `https://github.com/${CONFIG.owner}/${CONFIG.repo}`;
const RELEASES_URL = `${REPO_URL}/releases`;
const API_RELEASES = `https://api.github.com/repos/${CONFIG.owner}/${CONFIG.repo}/releases?per_page=10`;

const TRANSLATIONS = {
  es: {
    'nav.download': 'Descargar',
    'nav.trailer': 'Tráiler',
    'nav.features': 'Funciones',
    'nav.requirements': 'Requisitos',
    'nav.community': 'Comunidad',
    'nav.releases': 'Versiones',
    'nav.cta': 'Descargar .exe',
    'hero.checking': 'Consultando GitHub Releases...',
    'hero.titleStart': 'Tus servidores de Minecraft,',
    'hero.titleAccent': 'en un solo .exe',
    'hero.subtitle':
      'Crea y administra servidores con 11 motores vía MCJars v2 (incluido Arclight Fabric), tienda dual Modrinth Mods + Plugins, túnel Pinggy.io en Go puro (0 virus), Tailscale & Radmin VPN con Firewall 1-clic y Estudio de Personalización en un solo .exe nativo para Windows.',
    'download.windowsTitle': 'CraftDeck para Windows (64-bit)',
    'download.portable': 'Portable sin instalador',
    'download.btnPrimary': 'Descargar ejecutable (.exe)',
    'download.btnPortable': 'Versión Portable (.exe)',
    'download.btnLinuxAppImage': 'Linux (.AppImage)',
    'download.btnLinuxDeb': 'Linux (.deb)',
    'download.btnReleases': 'Ver Releases en GitHub',
    'download.btnAll': 'Todas las versiones',
    'download.sourceLabel': 'Fuente oficial:',
    'download.refresh': '↻ Actualizar release',
    'trailer.eyebrow': 'Tráiler oficial · 1080p 60fps',
    'trailer.title': 'Mira CraftDeck v4.0 en acción',
    'features.eyebrow': 'Diseñado para jugar sin fricción',
    'features.title': 'Todo lo que necesitas, incluido',
    'features.mcjarsTitle': '11 Motores vía MCJars API v2',
    'features.mcjarsDesc':
      'PaperMC, Purpur, Folia, Spigot, Fabric, Quilt, NeoForge, Forge, Arclight (Fabric/NeoForge/Forge), Mohist y Vanilla con respaldo automático a APIs oficiales.',
    'features.modrinthTitle': 'Modrinth v2 Dual (Mods + Plugins)',
    'features.modrinthDesc':
      'En servidores híbridos (Arclight/Mohist) detecta el sub-loader exacto y ofrece selector dual Mods y Plugins con SHA-512 y dependencias automáticas.',
    'features.bedrockTitle': 'Bedrock Crossplay en 1 clic',
    'features.bedrockDesc':
      'Instala GeyserMC + Floodgate oficiales (SHA-256), detecta tu puerto UDP 19132 y muestra invitaciones listas para PC, móvil y consola.',
    'features.vpnTitle': 'Tailscale, Radmin VPN y Firewall 1-clic',
    'features.vpnDesc':
      'Panel dedicado con MagicDNS, amigos en línea, instalación oficial winget, invitaciones copiables para WhatsApp/Discord y apertura de Windows Firewall en 1 clic.',
    'features.networkTitle': 'Pinggy.io en Go puro + playit.gg',
    'features.networkDesc':
      'Túnel TCP sin abrir puertos integrado en Go puro (0 descargas, 0 alertas de antivirus) con IP pública en ~3 s, chip en cabecera y soporte playit.gg CLI firmado.',
    'features.customTitle': 'Estudio de Personalización Pro',
    'features.customDesc':
      '7 temas (incl. OLED y Claro), 10 fondos HD integrados, color de acento libre o adaptativo al fondo, 26 iconos, banners, logo dinámico y perfiles JSON.',
    'features.javaTitle': 'Java portable automático',
    'features.javaDesc':
      'Detecta e instala JRE 8, 17, 21 y 25 desde Adoptium v3 en 1 clic sin modificar las variables de tu Windows.',
    'features.consoleTitle': 'Consola limpia, MOTD y server.properties seguro',
    'features.consoleDesc':
      'Limpieza universal de códigos ANSI en todos los loaders, editor MOTD visual, macros editables y guardado seguro con Detener → Guardar → Reiniciar.',
    'features.suiteTitle': 'Seguridad verificada, Backups y alertas Discord',
    'features.suiteDesc':
      'Verificación criptográfica fail-closed en descargas, host key SSH verificado, Firewall privado, backups ZIP seguros, webhooks Discord editables e idioma ES/EN.',
    'req.eyebrow': 'Transparencia antes de descargar',
    'req.title': 'Estado del proyecto, consumo y requisitos de PC',
    'req.betaBadge': 'Fase de pruebas · Beta activa',
    'req.betaTitle': 'En evolución constante (puede tener errores)',
    'req.betaDesc':
      'CraftDeck todavía se encuentra en desarrollo activo y recibe actualizaciones frecuentes, por lo que puede presentar fallos puntuales. Si encuentras alguno, repórtalo y lo corregimos rápido.',
    'req.reportDiscord': 'Reportar en Discord ↗',
    'req.reportGithub': 'Abrir Issue en GitHub ↗',
    'req.osBadge': 'Sistemas operativos',
    'req.osTitle': 'Disponible en Windows y Linux (x86_64)',
    'req.winName': 'Windows 10 / 11 (x64)',
    'req.winDesc': 'Instalador NSIS y ejecutable portable (.exe · WebView2)',
    'req.winStatus': 'Disponible',
    'req.linuxName': 'Linux (x86_64)',
    'req.linuxDesc': 'Paquete universal .AppImage (auto-actualizable) y .deb para Ubuntu/Debian/Mint',
    'req.linuxStatus': 'Beta disponible',
    'req.appTitle': 'Consumo de CraftDeck (App)',
    'req.appDiskLabel': 'Peso en disco',
    'req.appRamLabel': 'RAM en reposo',
    'req.appCpuLabel': 'Uso de CPU',
    'req.appNote': 'Interfaz nativa con WebView2 sin el consumo pesado de Electron.',
    'req.srvTitle': 'Consumo del Servidor Minecraft',
    'req.srvBadge': 'Carga real',
    'req.srvRamLabel': 'RAM asignada',
    'req.srvMinLabel': 'Mínimo base',
    'req.srvDriverLabel': 'Depende de',
    'req.srvDriverVal': 'Mods / Chunks',
    'req.srvNote':
      "Quien consume la RAM y CPU de tu PC es Java ejecutando el mundo, jugadores, plugins y mods (con preset Aikar's Flags incluido).",
    'req.t1Tag': 'Básico · Amigos',
    'req.t1Title': 'Vanilla o Paper ligero',
    'req.t1Use': 'Ideal para partidas privadas de 2 a 5 jugadores sin muchos mods.',
    'req.t1S1': 'CPU de 4 núcleos',
    'req.t1S2': '2–3 GB asignados al servidor',
    'req.t1S3': 'SSD recomendado',
    'req.t2Tag': 'Recomendado',
    'req.t2Title': 'Host + Jugar en la misma PC',
    'req.t2Use': 'Para abrir servidor, jugar a la vez, usar plugins y Crossplay Bedrock fluido.',
    'req.t2S1': 'CPU de 6+ núcleos',
    'req.t2S2': '4–6 GB asignados al servidor',
    'req.t2S3': 'SSD obligatorio',
    'req.t3Tag': 'Pesado',
    'req.t3Title': 'Modpacks e Híbridos',
    'req.t3Use': 'Arclight, Mohist, Forge o NeoForge con colecciones grandes de mods y +10 jugadores.',
    'req.t3S1': 'Buena CPU mononúcleo (single-core)',
    'req.t3S2': "6–10 GB con Aikar's Flags",
    'req.t3S3': 'SSD + conexión por Ethernet',
    'community.eyebrow': 'Comunidad oficial',
    'community.title': 'Únete al Discord oficial de CraftDeck',
    'community.desc':
      'Resuelve dudas sobre Minecraft y CraftDeck con nuestro asistente IA 24/7, abre tickets de soporte, comparte tus servidores y entérate antes que nadie de cada actualización.',
    'community.cta': 'Unirse a Discord',
    'community.chipSupport': 'Soporte por tickets',
    'community.chipAi': 'Asistente IA 24/7',
    'community.chipUpdates': 'Novedades y betas',
    'releases.eyebrow': 'Sincronizado con GitHub Releases',
    'releases.title': 'Historial de versiones y ejecutables',
    'releases.openGithub': 'Abrir en GitHub ↗',
    'verify.title': 'Verificar integridad del ejecutable (PowerShell)',
    'verify.copy': 'Copiar comando',
    'footer.discord': 'Discord',
    'footer.repo': 'Repositorio',
    'footer.issues': 'Reportar un bug',
    'footer.privacy': 'Privacidad',
    'footer.terms': 'Términos',
    'footer.cookies': 'Cookies',
    'footer.mojang': 'No es un producto oficial de Minecraft. No aprobado ni asociado con Mojang AB ni Microsoft.',
    'dyn.latestLive': 'Última versión publicada: {tag} · {date}',
    'dyn.downloadsCount': '{count} descargas',
    'dyn.downloadDirect': 'Descargar {name}',
    'dyn.downloadPortable': 'Portable ({size})',
    'dyn.downloadLinuxAppImage': 'Linux AppImage ({size})',
    'dyn.downloadLinuxDeb': 'Linux .deb ({size})',
    'dyn.noReleasesPill': 'Esperando primera publicación en GitHub Releases',
    'dyn.noReleasesNotice':
      'Aún no hay un Release público en {owner}/{repo} (o el repositorio es privado). En cuanto publiques un tag (por ejemplo v4.0.0) en modo público, esta página detectará automáticamente el ejecutable .exe aquí.',
    'dyn.emptyTitle': 'Sin ejecutables públicos todavía',
    'dyn.emptyDesc':
      'Publica tu primer GitHub Release con el ejecutable compilado (CraftDeck V4.0.3.exe) y aparecerá automáticamente con tamaño, contador de descargas y notas de versión.',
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
    'nav.requirements': 'Requirements',
    'nav.community': 'Community',
    'nav.releases': 'Releases',
    'nav.cta': 'Download .exe',
    'hero.checking': 'Checking GitHub Releases...',
    'hero.titleStart': 'Your Minecraft servers,',
    'hero.titleAccent': 'in a single .exe',
    'hero.subtitle':
      'Create and manage 11 Minecraft server engines via MCJars v2 (including Arclight Fabric), dual Modrinth Mods + Plugins store, zero-virus pure-Go Pinggy.io tunnel, Tailscale & Radmin VPN with 1-click Firewall, and a full Customization Studio in one native Windows .exe.',
    'download.windowsTitle': 'CraftDeck for Windows (64-bit)',
    'download.portable': 'Portable · No installer needed',
    'download.btnPrimary': 'Download executable (.exe)',
    'download.btnPortable': 'Portable version (.exe)',
    'download.btnLinuxAppImage': 'Linux (.AppImage)',
    'download.btnLinuxDeb': 'Linux (.deb)',
    'download.btnReleases': 'Open GitHub Releases',
    'download.btnAll': 'All releases',
    'download.sourceLabel': 'Official source:',
    'download.refresh': '↻ Refresh release',
    'trailer.eyebrow': 'Official trailer · 1080p 60fps',
    'trailer.title': 'See CraftDeck v4.0 in action',
    'features.eyebrow': 'Built for zero-friction hosting',
    'features.title': 'Everything you need, built in',
    'features.mcjarsTitle': '11 Engines via MCJars API v2',
    'features.mcjarsDesc':
      'PaperMC, Purpur, Folia, Spigot, Fabric, Quilt, NeoForge, Forge, Arclight (Fabric/NeoForge/Forge), Mohist, and Vanilla with automatic official API fallback.',
    'features.modrinthTitle': 'Dual Modrinth v2 (Mods + Plugins)',
    'features.modrinthDesc':
      'Detects the exact mod sub-loader on hybrid servers (Arclight/Mohist) and offers a dual Mods & Plugins switcher with SHA-512 verification.',
    'features.bedrockTitle': '1-Click Bedrock Crossplay',
    'features.bedrockDesc':
      'Installs official GeyserMC + Floodgate (SHA-256), detects your UDP 19132 port, and formats ready-to-share invites for PC, mobile, and console.',
    'features.vpnTitle': 'Tailscale, Radmin VPN & 1-Click Firewall',
    'features.vpnDesc':
      'Dedicated panel with MagicDNS, live online peers, official winget installs, WhatsApp/Discord invites, and 1-click Windows Firewall setup.',
    'features.networkTitle': 'Pure-Go Pinggy.io + playit.gg',
    'features.networkDesc':
      'Built-in pure-Go TCP tunnel (0 downloads, 0 antivirus false positives) with a public IP in ~3s, header copy chip, and signed playit.gg CLI.',
    'features.customTitle': 'Pro Customization Studio',
    'features.customDesc':
      '7 themes (incl. OLED & Light), 10 built-in HD wallpapers, free or wallpaper-adaptive accent color, 26 icons, banners, dynamic logo, and JSON profiles.',
    'features.javaTitle': 'Automatic portable Java',
    'features.javaDesc':
      'Detects and installs Adoptium v3 JRE 8, 17, 21, and 25 in 1 click without touching your system PATH.',
    'features.consoleTitle': 'Clean Console, Visual MOTD & Safe Properties',
    'features.consoleDesc':
      'Universal ANSI stripping across all loaders, visual Minecraft MOTD builder, editable macros, and safe Stop → Save → Restart for server.properties.',
    'features.suiteTitle': 'Verified Security, Backups & Discord Alerts',
    'features.suiteDesc':
      'Fail-closed cryptographic download checks, verified SSH Pinggy host key, private Firewall rules, safe ZIP backups, custom Discord webhooks, and ES/EN i18n.',
    'req.eyebrow': 'Transparency before downloading',
    'req.title': 'Project status, resource usage & PC requirements',
    'req.betaBadge': 'Testing phase · Active Beta',
    'req.betaTitle': 'Continuously evolving (bugs may happen)',
    'req.betaDesc':
      'CraftDeck is still under active testing and receives frequent updates, so occasional edge-case bugs can occur. Report any issue and we will patch it fast.',
    'req.reportDiscord': 'Report on Discord ↗',
    'req.reportGithub': 'Open GitHub Issue ↗',
    'req.osBadge': 'Operating systems',
    'req.osTitle': 'Available on Windows · Linux in development',
    'req.winName': 'Windows 10 / 11 (x64)',
    'req.winDesc': 'Portable native .exe executable (WebView2)',
    'req.winStatus': 'Available',
    'req.linuxName': 'Linux (x86_64)',
    'req.linuxDesc': 'Universal .AppImage (auto-updating) and .deb package for Ubuntu/Debian/Mint',
    'req.linuxStatus': 'Beta available',
    'req.appTitle': 'CraftDeck App Footprint',
    'req.appDiskLabel': 'Binary size',
    'req.appRamLabel': 'Idle RAM',
    'req.appCpuLabel': 'CPU usage',
    'req.appNote': 'Native WebView2 UI without heavy Electron memory overhead.',
    'req.srvTitle': 'Minecraft Server Footprint',
    'req.srvBadge': 'Real workload',
    'req.srvRamLabel': 'Allocated RAM',
    'req.srvMinLabel': 'Base default',
    'req.srvDriverLabel': 'Scales with',
    'req.srvDriverVal': 'Mods / Chunks',
    'req.srvNote':
      "Your PC's real RAM and CPU load comes from Java running the world, players, plugins, and mods (built-in Aikar's Flags preset included).",
    'req.t1Tag': 'Basic · Friends',
    'req.t1Title': 'Vanilla or light Paper',
    'req.t1Use': 'Great for private sessions of 2 to 5 players without heavy mods.',
    'req.t1S1': '4-core CPU',
    'req.t1S2': '2–3 GB allocated to server',
    'req.t1S3': 'SSD recommended',
    'req.t2Tag': 'Recommended',
    'req.t2Title': 'Host + Play on the same PC',
    'req.t2Use': 'Run the server, play simultaneously, use plugins, and host Bedrock Crossplay smoothly.',
    'req.t2S1': '6+ core CPU',
    'req.t2S2': '4–6 GB allocated to server',
    'req.t2S3': 'SSD required',
    'req.t3Tag': 'Heavy',
    'req.t3Title': 'Modpacks & Hybrids',
    'req.t3Use': 'Arclight, Mohist, Forge, or NeoForge with large modpacks and 10+ players.',
    'req.t3S1': 'Strong single-core CPU speed',
    'req.t3S2': "6–10 GB with Aikar's Flags",
    'req.t3S3': 'SSD + wired Ethernet',
    'community.eyebrow': 'Official Community',
    'community.title': 'Join the official CraftDeck Discord',
    'community.desc':
      'Get help with Minecraft & CraftDeck from our 24/7 AI assistant, open support tickets, showcase your servers, and get early update news.',
    'community.cta': 'Join Discord',
    'community.chipSupport': 'Ticket support',
    'community.chipAi': '24/7 AI assistant',
    'community.chipUpdates': 'News & early betas',
    'releases.eyebrow': 'Synced with GitHub Releases',
    'releases.title': 'Release history & executables',
    'releases.openGithub': 'Open on GitHub ↗',
    'verify.title': 'Verify executable integrity (PowerShell)',
    'verify.copy': 'Copy command',
    'footer.discord': 'Discord',
    'footer.repo': 'Repository',
    'footer.issues': 'Report a bug',
    'footer.privacy': 'Privacy',
    'footer.terms': 'Terms',
    'footer.cookies': 'Cookies',
    'footer.mojang': 'Not an official Minecraft product. Not approved by or associated with Mojang AB or Microsoft.',
    'dyn.latestLive': 'Latest release: {tag} · {date}',
    'dyn.downloadsCount': '{count} downloads',
    'dyn.downloadDirect': 'Download {name}',
    'dyn.downloadPortable': 'Portable ({size})',
    'dyn.downloadLinuxAppImage': 'Linux AppImage ({size})',
    'dyn.downloadLinuxDeb': 'Linux .deb ({size})',
    'dyn.noReleasesPill': 'Waiting for first public GitHub Release',
    'dyn.noReleasesNotice':
      'No public release was found yet for {owner}/{repo} (or the repo is currently private). Once you publish a public tag (e.g. v4.0.0), this page will automatically surface the .exe download here.',
    'dyn.emptyTitle': 'No public executables yet',
    'dyn.emptyDesc':
      'Publish your first GitHub Release with the compiled executable (CraftDeck V4.0.3.exe) and it will automatically appear here with file size, download count, and changelog.',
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
    return (
      exes.find((a) => /setup.*\.exe$/i.test(a.name)) ||
      exes.find((a) => /craftdeck|minecraftservermanager/i.test(a.name)) ||
      exes[0]
    );
  }
  const zips = assets.filter((a) => /\.(zip|msi)$/i.test(a.name));
  if (zips.length > 0) return zips[0];
  return assets.find((a) => !/\.(sha256|txt|sig)$/i.test(a.name)) || assets[0];
}

function pickPortableAsset(assets, primary) {
  if (!Array.isArray(assets) || assets.length === 0) return null;
  const exes = assets.filter((a) => /\.exe$/i.test(a.name) && (!primary || a.name !== primary.name));
  if (exes.length === 0) return null;
  return exes.find((a) => /portable/i.test(a.name)) || exes.find((a) => /craftdeck/i.test(a.name)) || exes[0];
}

function pickLinuxAppImageAsset(assets) {
  if (!Array.isArray(assets) || assets.length === 0) return null;
  return assets.find((a) => /\.appimage$/i.test(a.name) && !/(arm64|aarch64)/i.test(a.name)) || null;
}

function pickLinuxDebAsset(assets) {
  if (!Array.isArray(assets) || assets.length === 0) return null;
  return assets.find((a) => /\.deb$/i.test(a.name) && !/(arm64|aarch64)/i.test(a.name)) || null;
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

function isSafeHttpUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

// Safe DOM-only inline Markdown renderer (code, links, bold, italic, strikethrough, bare URLs)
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
      const url = match[3];
      if (isSafeHttpUrl(url)) {
        const a = document.createElement('a');
        a.className = 'md-link';
        a.href = url;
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
      const url = match[7];
      if (isSafeHttpUrl(url)) {
        const a = document.createElement('a');
        a.className = 'md-link';
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = url;
        parent.appendChild(a);
      } else {
        parent.appendChild(document.createTextNode(url));
      }
    }

    lastIndex = tokenRe.lastIndex;
  }

  if (lastIndex < text.length) {
    parent.appendChild(document.createTextNode(text.slice(lastIndex)));
  }
}

// Safe DOM-only Markdown renderer (headings, rules, code blocks, quotes, nested & ordered lists, inline formatting)
function renderReleaseNotes(container, body) {
  container.textContent = '';
  if (!body || !body.trim()) {
    const p = document.createElement('p');
    p.className = 'md-p';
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
      const tag = level === 1 ? 'h4' : level === 2 ? 'h5' : 'h6';
      const el = document.createElement(tag);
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
    p.className = 'md-p';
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
  const portableAsset = pickPortableAsset(latest.assets, primaryAsset);
  const linuxAppImage = pickLinuxAppImageAsset(latest.assets);
  const linuxDeb = pickLinuxDebAsset(latest.assets);

  const navBadge = document.getElementById('nav-version-badge');
  const statusText = document.getElementById('release-status-text');
  const heroTag = document.getElementById('hero-tag-badge');
  const heroName = document.getElementById('hero-asset-name');
  const heroSize = document.getElementById('hero-asset-size');
  const heroDownloads = document.getElementById('hero-asset-downloads');
  const primaryBtn = document.getElementById('primary-download-btn');
  const primaryLabel = document.getElementById('primary-download-label');
  const portableBtn = document.getElementById('portable-download-btn');
  const portableLabel = document.getElementById('portable-download-label');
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
    if (psCmd) psCmd.textContent = `Get-FileHash ".\\${primaryAsset.name}" -Algorithm SHA256`;
  } else {
    if (primaryBtn) primaryBtn.href = latest.html_url || RELEASES_URL;
    if (primaryLabel) primaryLabel.textContent = t('download.btnReleases');
    if (navDownloadBtn) navDownloadBtn.href = latest.html_url || RELEASES_URL;
  }

  if (portableBtn && portableLabel) {
    if (portableAsset) {
      portableBtn.href = portableAsset.browser_download_url;
      portableLabel.textContent = t('dyn.downloadPortable', { size: formatBytes(portableAsset.size) });
      portableBtn.classList.remove('hidden');
    } else {
      portableBtn.classList.add('hidden');
    }
  }

  const linuxAppImageBtn = document.getElementById('linux-appimage-btn');
  const linuxAppImageLabel = document.getElementById('linux-appimage-label');
  if (linuxAppImageBtn && linuxAppImageLabel) {
    if (linuxAppImage) {
      linuxAppImageBtn.href = linuxAppImage.browser_download_url;
      linuxAppImageLabel.textContent = t('dyn.downloadLinuxAppImage', { size: formatBytes(linuxAppImage.size) });
      linuxAppImageBtn.classList.remove('hidden');
    } else {
      linuxAppImageBtn.classList.add('hidden');
    }
  }

  const linuxDebBtn = document.getElementById('linux-deb-btn');
  const linuxDebLabel = document.getElementById('linux-deb-label');
  if (linuxDebBtn && linuxDebLabel) {
    if (linuxDeb) {
      linuxDebBtn.href = linuxDeb.browser_download_url;
      linuxDebLabel.textContent = t('dyn.downloadLinuxDeb', { size: formatBytes(linuxDeb.size) });
      linuxDebBtn.classList.remove('hidden');
    } else {
      linuxDebBtn.classList.add('hidden');
    }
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
