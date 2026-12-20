// CraftDeck Web Portal — Single-Source-of-Truth Releases, Interactive UI & ES/EN i18n
import { RELEASE_CONFIG } from './release-config.js';

const TRANSLATIONS = {
  es: {
    'page.title': 'CraftDeck {tag} — Gestor de Servidores Minecraft para Windows y Linux',
    'a11y.skip': 'Saltar al contenido principal',
    'a11y.langToggle': 'Cambiar idioma a inglés',
    'a11y.menuOpen': 'Abrir menú de navegación',
    'a11y.menuClose': 'Cerrar menú de navegación',
    'nav.download': 'Descargar',
    'nav.features': 'Funciones',
    'nav.how': 'Cómo funciona',
    'nav.engines': 'Motores',
    'nav.showcase': 'Vista previa',
    'nav.requirements': 'Requisitos',
    'nav.docs': 'Documentación',
    'nav.changelog': 'Changelog',
    'nav.faq': 'FAQ',
    'hero.statusFallback': '{tag} · GitHub Releases',
    'hero.betaBadge': 'Beta activa',
    'hero.titleStart': 'Tu Servidor de Minecraft.',
    'hero.titleAccent': 'Tus Reglas. Un Solo Panel.',
    'hero.subtitle':
      'Crea, configura, administra y personaliza tus servidores de Minecraft desde una potente aplicación de escritorio.',
    'hero.ctaPrimary': 'Descargar CraftDeck',
    'hero.ctaSecondary': 'Explorar funciones',
    'hero.metaLinux': 'Linux x86_64 (Beta)',
    'hero.metaLicense': 'Open Source · GPLv3',
    'hero.previewBadge': 'Captura real',
    'download.winTitle': 'CraftDeck para Windows 10 / 11 (64-bit)',
    'download.winSub': 'Instalador Setup + Portable',
    'download.btnWinSetup': 'Descargar Setup (.exe)',
    'download.btnWinPortable': 'Portable (.exe)',
    'download.linuxTitle': 'CraftDeck para Linux (x86_64 · Beta)',
    'download.linuxSub': 'AppImage universal + .deb',
    'download.btnLinuxAppImage': 'Descargar .AppImage',
    'download.btnLinuxDeb': 'Paquete .deb',
    'download.sourceLabel': 'Fuente oficial:',
    'download.btnAll': 'Ver historial',
    'download.refresh': '↻ Actualizar',
    'engines.eyebrow': 'Motores compatibles',
    'engines.title': '11 motores vía MCJars API v2',
    'engines.pluginsRec': 'Plugins · Recomendado',
    'engines.pluginsAdv': 'Plugins · Avanzado',
    'engines.pluginsMulti': 'Plugins · Multihilo',
    'engines.pluginsClassic': 'Plugins · Clásico',
    'engines.modsLight': 'Mods · Ligero',
    'engines.modsComm': 'Mods · Comunidad',
    'engines.modsModern': 'Mods · Moderno',
    'engines.modsClassic': 'Mods · Clásico',
    'engines.hybrid': 'Híbrido · Mods+Plugins',
    'engines.vanilla': 'Oficial Mojang',
    'engines.note':
      'Con respaldo automático a APIs oficiales y verificación criptográfica fail-closed (SHA-256 / SHA-1 / MD5) en cada descarga.',
    'showcase.eyebrow': 'Producto real',
    'showcase.title': 'Conoce CraftDeck por dentro',
    'showcase.desc': 'Capturas reales extraídas de la aplicación de escritorio, sin maquetas inventadas.',
    'showcase.tabConsole': 'Consola y gestión',
    'showcase.tabWizard': 'Asistente y config',
    'showcase.tabAddons': 'Mods, plugins y Crossplay',
    'showcase.tabNetwork': 'Red, backups y temas',
    'showcase.tabTrailer': 'Tráiler oficial',
    'showcase.consoleTitle': 'Control total del servidor y consola limpia',
    'showcase.consoleDesc':
      'Monitorea estado, memoria RAM, CPU y jugadores conectados mientras ejecutas comandos o revisas filtros INFO/WARN/ERROR sin códigos ANSI rotos.',
    'showcase.consoleH1': 'Telemetría SVG en tiempo real (RAM / CPU / PID)',
    'showcase.consoleH2': 'Macros editables e historial de comandos',
    'showcase.consoleH3': 'Diagnóstico inteligente de crashes y logs',
    'showcase.wizSubEngines': 'Paso 1 · Motores',
    'showcase.wizSubConfig': 'Paso 3 · RAM y puerto',
    'showcase.wizardTitle': 'Creación y configuración guiada en 3 pasos',
    'showcase.wizardDesc':
      'Selecciona tu motor, versión de Minecraft, RAM asignada, puerto e icono personalizado. El guardado de server.properties protege tus cambios con Detener → Guardar → Reiniciar.',
    'showcase.wizardH1': 'MCJars v2 + respaldo automático oficial',
    'showcase.wizardH2': 'Alertas de builds experimentales / snapshots',
    'showcase.wizardH3': 'Editor visual MOTD y control de EULA',
    'showcase.addonsTitle': 'Modrinth, CurseForge y Crossplay en 1 clic',
    'showcase.addonsDesc':
      'Gestiona mods, plugins, modpacks multi-versión y datapacks. Activa o desactiva archivos .jar con un interruptor y habilita Bedrock Crossplay con GeyserMC + Floodgate oficiales.',
    'showcase.addonsH1': 'Selector dual Mods / Plugins en híbridos',
    'showcase.addonsH2': 'Verificación SHA-512 y dependencias automáticas',
    'showcase.addonsH3': 'Aviso preventivo para puerto UDP 19132',
    'showcase.networkTitle': 'Conectividad sin fricción, backups y automatización',
    'showcase.networkDesc':
      'Comparte tu servidor vía Pinggy.io (Go puro), playit.gg, Tailscale o Radmin VPN con Firewall en 1 clic. Incluye backups ZIP seguros con restauración, clonado de instancias y webhooks de Discord.',
    'showcase.networkH1': 'Invitaciones listas para Java y Bedrock',
    'showcase.networkH2': 'Backups ZIP transaccionales y anti-symlinks',
    'showcase.networkH3': '7 temas y 10 fondos HD integrados',
    'showcase.themesTitle': 'Fondos integrados del Estudio de Personalización',
    'showcase.themesMeta': '4 de 10 fondos HD incluidos en la app',
    'showcase.trailerTitle': 'Tráiler oficial de presentación',
    'showcase.trailerDesc': 'Un recorrido rápido de 30 segundos en 1080p por las principales capacidades de CraftDeck.',
    'showcase.trailerH1': 'Reproducción bajo demanda (preload optimizado)',
    'showcase.trailerH2': 'Resolución 1920×1080 · 60 fps',
    'showcase.note':
      'Nota: Las capturas provienen de grabaciones reales de la serie v4.x (v4.0.3). Las vistas de Backups y Estudio de Personalización usan las imágenes de tema incluidas en la app.',
    'features.eyebrow': 'Capacidades verificadas',
    'features.title': 'Todo lo que necesitas para administrar tu servidor',
    'features.desc': 'Funcionalidades reales implementadas en CraftDeck {tag}, sin rellenos ni promesas infladas.',
    'features.f1Title': '11 motores vía MCJars v2',
    'features.f1Desc':
      'PaperMC, Purpur, Folia, Spigot, Fabric, Quilt, NeoForge, Forge, Arclight (Fabric/Neo/Forge), Mohist y Vanilla desde MC 1.8 hasta 26.4.',
    'features.f2Title': 'Modrinth y CurseForge integrados',
    'features.f2Desc':
      'Instala mods, plugins, modpacks multi-versión y datapacks. Selector dual en híbridos con SHA-512 y resolución de dependencias.',
    'features.f3Title': 'Java portable automático',
    'features.f3Desc':
      'Detecta tu Java instalado y descarga Eclipse Temurin JRE 8, 17, 21 o 25 desde Adoptium v3 con SHA-256 sin tocar tu PATH del sistema.',
    'features.f4Title': 'Crossplay Java + Bedrock',
    'features.f4Desc':
      'Instala GeyserMC y Floodgate oficiales en 1 clic (SHA-256), detecta el puerto UDP 19132 y genera invitaciones para PC, móvil y consola.',
    'features.f5Title': 'Conectividad sin abrir puertos',
    'features.f5Desc':
      'Túnel Pinggy.io integrado en Go puro, playit.gg firmado, Tailscale, Radmin VPN, UPnP y reglas de Windows Firewall en 1 clic.',
    'features.f6Title': 'Backups seguros y mundos',
    'features.f6Desc':
      'Respaldos ZIP transaccionales con restauración validada, clonado de instancias, tareas programadas y reinicio rápido de Nether/End.',
    'features.f7Title': 'Asistente IA integrado (0 MB RAM)',
    'features.f7Desc':
      '7 modelos en la nube vía Cloudflare Workers AI con acciones seguras de 1 clic, guía offline automática y soporte opcional para Ollama/LM Studio.',
    'features.f8Title': 'Discord Webhook, OAuth2 y Rich Presence',
    'features.f8Desc':
      'Alertas editables por webhook, inicio de sesión OAuth2 PKCE sin guardar tokens en disco y Rich Presence nativo con controles de privacidad.',
    'features.f9Title': 'Temas, perfiles y 5 idiomas',
    'features.f9Desc':
      '7 temas visuales, 10 fondos HD, 26 iconos, perfiles JSON y traducción completa (989 claves) en Español, English, Português, Français y Deutsch.',
    'how.eyebrow': 'En menos de 3 minutos',
    'how.title': 'Cómo funciona',
    'how.desc': 'Pensado para que cualquiera pueda levantar y compartir un mundo sin peleas técnicas.',
    'how.s1Title': 'Crea tu servidor',
    'how.s1Desc':
      'Abre CraftDeck, pulsa en Nuevo, elige la versión de Minecraft y asigna memoria RAM. La app verifica o instala el Java portable adecuado automáticamente.',
    'how.s2Title': 'Configura motor, mods y plugins',
    'how.s2Desc':
      'Elige PaperMC, Purpur, Fabric, Forge o cualquiera de los 11 motores. Añade mods, plugins, modpacks o GeyserMC para Bedrock desde la tienda integrada.',
    'how.s3Title': 'Conecta y juega',
    'how.s3Desc':
      'Inicia el servidor y comparte la invitación desde LAN, Pinggy.io, playit.gg, Tailscale o Radmin VPN con Firewall configurado en 1 clic.',
    'req.eyebrow': 'Datos verificados',
    'req.title': 'Compatibilidad y requisitos',
    'req.desc': 'CraftDeck es ligero; la mayor parte del consumo de RAM y CPU depende del servidor Java y tus mods.',
    'req.osTitle': 'Sistemas operativos compatibles',
    'req.winName': 'Windows 10 / 11 (x64)',
    'req.winDesc': 'Instalador Setup multilenguaje NSIS (5.59 MB) o Portable .exe (16.02 MB · WebView2)',
    'req.winStatus': 'Disponible',
    'req.linuxName': 'Linux (x86_64)',
    'req.linuxDesc': '.AppImage (7.00 MB, auto-actualizable) y .deb (5.67 MB) · Ubuntu 22.04+, Debian 12+, Mint 22+, Fedora 39+, Arch (libgtk-3-0, libwebkit2gtk-4.1-0)',
    'req.linuxStatus': 'Beta',
    'req.javaTitle': 'Compatibilidad con Java (Adoptium v3)',
    'req.javaBadge': 'Auto-portable',
    'req.javaDesc':
      'Instalación portable en 1 clic con verificación SHA-256 sin modificar las variables de entorno de tu sistema.',
    'req.appTitle': 'Consumo de CraftDeck (App)',
    'req.appDiskLabel': 'Peso en disco',
    'req.appRamLabel': 'RAM en reposo',
    'req.appCpuLabel': 'Uso de CPU',
    'req.appNote': 'Interfaz nativa sobre WebView2 / WebKitGTK sin el consumo pesado de Electron.',
    'req.srvTitle': 'Carga del Servidor Minecraft (Java)',
    'req.srvBadge': 'Configurable',
    'req.srvRamLabel': 'RAM asignada',
    'req.srvMinLabel': 'Mínimo base',
    'req.srvDriverLabel': 'Depende de',
    'req.srvDriverVal': 'Mods / Chunks',
    'req.srvNote':
      "Incluye preset Aikar's Flags para optimizar la recolección de basura en Java según la carga real de tu mundo.",
    'req.t1Tag': 'Mínimo / Amigos',
    'req.t1Title': 'Vanilla o Paper ligero',
    'req.t1Use': 'Partidas privadas de 2 a 5 jugadores sin colecciones grandes de mods.',
    'req.t1S1': 'CPU de 4 núcleos',
    'req.t1S2': '2–3 GB asignados al servidor',
    'req.t1S3': 'SSD recomendado',
    'req.t2Tag': 'Recomendado',
    'req.t2Title': 'Host + jugar en la misma PC',
    'req.t2Use': 'Para abrir el servidor, jugar a la vez, usar plugins y Bedrock Crossplay fluido.',
    'req.t2S1': 'CPU de 6+ núcleos',
    'req.t2S2': '4–6 GB asignados al servidor',
    'req.t2S3': 'SSD recomendado',
    'req.t3Tag': 'Avanzado / Modpacks',
    'req.t3Title': 'Modpacks e híbridos',
    'req.t3Use': 'Arclight, Mohist, Forge o NeoForge con modpacks exigentes y 10+ jugadores.',
    'req.t3S1': 'Buena CPU mononúcleo (single-core)',
    'req.t3S2': "6–10 GB con Aikar's Flags",
    'req.t3S3': 'SSD + conexión por Ethernet',
    'trust.eyebrow': 'Confianza y transparencia',
    'trust.title': 'Código abierto, verificable y directo',
    'trust.desc':
      'Audita el código fuente, comprueba la firma SHA-256 de cada ejecutable y consulta las limitaciones actuales antes de instalar.',
    'trust.osTitle': 'Open source y sin costes ocultos',
    'trust.osDesc':
      'Todo el código fuente en Go, TypeScript, HTML y CSS es público bajo GNU GPLv3. La marca y assets visuales conservan sus derechos en TRADEMARK.md.',
    'trust.licenseLink': 'Licencia GPLv3 ↗',
    'trust.docsBadge': 'Documentación y releases',
    'trust.docsTitle': 'Historial y guías oficiales',
    'trust.docsDesc':
      'Consulta el README técnico, el registro de cambios completo y los archivos SHA256SUMS.txt publicados en cada versión.',
    'trust.readmeLink': 'Documentación ↗',
    'trust.historyLink': 'Ver releases',
    'trust.betaBadge': 'Limitaciones beta',
    'trust.betaTitle': 'Fase de pruebas activa',
    'trust.betaDesc':
      'Puede presentar fallos puntuales en versiones experimentales de Minecraft o plugins recién actualizados. En GNOME sin AppIndicator pide confirmación al cerrar servidores activos; en Linux requiere libgtk-3-0 y libwebkit2gtk-4.1-0.',
    'trust.issuesLink': 'GitHub Issues ↗',
    'verify.title': 'Verificar integridad SHA-256',
    'verify.copy': 'Copiar comando',
    'releases.eyebrow': 'Sincronizado con GitHub Releases',
    'releases.title': 'Changelog y descargas oficiales',
    'releases.openGithub': 'Abrir en GitHub ↗',
    'wn.c1Badge': '0 MB RAM',
    'wn.c1Title': 'Asistente IA y acciones 1-clic',
    'wn.c1Desc':
      '7 modelos en Cloudflare Workers AI (Llama 4 Scout 17B por defecto), 8 acciones con confirmación 1-clic, Guía Instantánea offline y soporte opcional Ollama/LM Studio (127.0.0.1).',
    'wn.c2Badge': '989 claves',
    'wn.c2Title': '5 idiomas e instalador multilenguaje',
    'wn.c2Desc':
      'Interfaz traducida al 100% en ES, EN, PT, FR y DE. Setup NSIS multilenguaje en Windows y detección automática de idioma ($LANG en Linux) en el primer arranque.',
    'wn.c3Badge': 'OAuth2 PKCE',
    'wn.c3Title': 'Discord Login y Rich Presence nativo',
    'wn.c3Desc':
      'Inicio de sesión seguro sin guardar tokens en disco y Rich Presence nativo por IPC (Windows Named Pipe / Linux Unix Socket, incl. Flatpak y Snap) sin exponer IPs.',
    'wn.c4Badge': 'Fix v4.1.0',
    'wn.c4Title': 'Modpacks multi-versión y comunidad',
    'wn.c4Desc':
      'Selector explícito de versión de Minecraft para Modrinth y CurseForge (loader + mc → mc → loader → todas) con re-verificación de Java y enlaces oficiales de redes sociales.',
    'faq.eyebrow': 'Preguntas frecuentes',
    'faq.title': 'Resolvemos tus dudas',
    'faq.q1': '¿Qué es CraftDeck?',
    'faq.a1':
      'CraftDeck es una aplicación de escritorio nativa construida con Go, Wails v2 y TypeScript para crear, configurar, personalizar y administrar servidores locales de Minecraft desde una sola interfaz, sin archivos .bat ni Electron pesado.',
    'faq.q2': '¿CraftDeck es gratis?',
    'faq.a2':
      'Sí. Es 100% gratuito y de código abierto bajo la licencia GNU GPLv3. Todas las descargas oficiales están disponibles directamente en GitHub Releases sin suscripciones ni pagos ocultos.',
    'faq.q3': '¿Necesito conocimientos técnicos?',
    'faq.a3':
      'No. El asistente guiado de 3 pasos te ayuda a elegir motor, versión y RAM, descarga el Java portable correcto de Adoptium automáticamente y prepara el servidor por ti. También incluye un Asistente IA con acciones confirmables en 1 clic.',
    'faq.q4': '¿Puedo instalar mods y plugins?',
    'faq.a4':
      'Sí. CraftDeck integra Modrinth v2 y CurseForge para instalar mods, plugins, modpacks y datapacks. En servidores híbridos como Arclight o Mohist ofrece un selector dual de Mods y Plugins con verificación SHA-512 y resolución de dependencias.',
    'faq.q5': '¿Pueden conectarse jugadores de Java y Bedrock?',
    'faq.a5':
      'Sí. Desde la pestaña de Plugins puedes instalar GeyserMC y Floodgate oficiales en 1 clic (con verificación SHA-256) y preparar el puerto UDP 19132 para que jugadores de PC, móvil y consola entren a tu servidor Java.',
    'faq.q6': '¿Puedo gestionar un servidor sin hosting externo?',
    'faq.a6':
      'Sí. Tu servidor corre localmente en tu propia PC. Para compartirlo con amigos sin abrir puertos en el router puedes usar Pinggy.io integrado en Go puro, playit.gg, Tailscale o Radmin VPN, además de UPnP opcional.',
    'faq.q7': '¿Qué sistemas operativos son compatibles?',
    'faq.a7':
      'Windows 10/11 (x64) está disponible como instalador Setup (NSIS) y binario portable (.exe). Linux (x86_64) está disponible en fase Beta como .AppImage universal y paquete .deb para Ubuntu, Debian y Linux Mint (requiere libgtk-3-0 y libwebkit2gtk-4.1-0).',
    'faq.q8': '¿CraftDeck sigue en beta?',
    'faq.a8':
      'Sí. CraftDeck sigue en beta activa y recibe actualizaciones frecuentes, por lo que pueden aparecer errores puntuales o incompatibilidades con builds experimentales de Minecraft. Si encuentras un fallo, repórtalo en nuestro Discord o abriendo un Issue en GitHub.',
    'cta.eyebrow': 'Gratis · Open Source · GPLv3',
    'cta.title': 'Tu Próximo Mundo de Minecraft Empieza Aquí.',
    'cta.desc': 'Todo lo que necesitas para administrar tu servidor de Minecraft, en un solo lugar.',
    'cta.btnPrimary': 'Obtener CraftDeck',
    'cta.btnDiscord': 'Unirse a Discord',
    'footer.tagline':
      'Gestor local y open source de servidores Minecraft para Windows y Linux (Beta), construido con Go y Wails v2.',
    'footer.colProduct': 'Producto',
    'footer.colResources': 'Recursos',
    'footer.colLegal': 'Legal y contacto',
    'footer.issues': 'Reportar un bug',
    'footer.privacy': 'Política de privacidad',
    'footer.terms': 'Términos de uso',
    'footer.cookies': 'Preferencias de cookies',
    'footer.mojang': 'No es un producto oficial de Minecraft. No aprobado ni asociado con Mojang AB ni Microsoft.',
    'dyn.latestLive': 'Última versión: {tag} · {date}',
    'dyn.downloadsCount': '{count} descargas',
    'dyn.downloadSetup': 'Descargar Setup ({size})',
    'dyn.downloadPortable': 'Portable ({size})',
    'dyn.downloadAppImage': 'Descargar .AppImage ({size})',
    'dyn.downloadDeb': 'Paquete .deb ({size})',
    'dyn.noReleasesPill': 'Versión de respaldo: {tag}',
    'dyn.rateLimit':
      'Límite temporal de la API de GitHub alcanzado. Usa los enlaces directos a GitHub Releases.',
    'dyn.fetchError':
      'No se pudo consultar la API de GitHub en este momento. Los enlaces apuntan a la última release oficial.',
    'dyn.emptyTitle': 'Consulta las versiones en GitHub Releases',
    'dyn.emptyDesc':
      'Abre el repositorio oficial para descargar la última versión verificada de CraftDeck y su archivo SHA256SUMS.txt.',
    'dyn.copied': 'Copiado al portapapeles',
    'dyn.refreshed': 'Releases actualizados',
    'dyn.latestBadge': 'Última',
    'dyn.prereleaseBadge': 'Pre-release',
    'dyn.expandNotes': 'Ver notas y archivos',
    'dyn.collapseNotes': 'Ocultar',
    'dyn.noNotes': 'Sin notas adicionales en este release.',
    'dyn.noAssets': 'Este release no contiene archivos adjuntos todavía.',
  },
  en: {
    'page.title': 'CraftDeck {tag} — Minecraft Server Manager for Windows & Linux',
    'a11y.skip': 'Skip to main content',
    'a11y.langToggle': 'Switch language to Spanish',
    'a11y.menuOpen': 'Open navigation menu',
    'a11y.menuClose': 'Close navigation menu',
    'nav.download': 'Download',
    'nav.features': 'Features',
    'nav.how': 'How it works',
    'nav.engines': 'Engines',
    'nav.showcase': 'Preview',
    'nav.requirements': 'Requirements',
    'nav.docs': 'Documentation',
    'nav.changelog': 'Changelog',
    'nav.faq': 'FAQ',
    'hero.statusFallback': '{tag} · GitHub Releases',
    'hero.betaBadge': 'Active Beta',
    'hero.titleStart': 'Your Minecraft Server.',
    'hero.titleAccent': 'Your Rules. One Dashboard.',
    'hero.subtitle':
      'Create, configure, manage and customize your Minecraft servers from one powerful desktop application.',
    'hero.ctaPrimary': 'Download CraftDeck',
    'hero.ctaSecondary': 'Explore Features',
    'hero.metaLinux': 'Linux x86_64 (Beta)',
    'hero.metaLicense': 'Open Source · GPLv3',
    'hero.previewBadge': 'Real screenshot',
    'download.winTitle': 'CraftDeck for Windows 10 / 11 (64-bit)',
    'download.winSub': 'Setup Installer + Portable',
    'download.btnWinSetup': 'Download Setup (.exe)',
    'download.btnWinPortable': 'Portable (.exe)',
    'download.linuxTitle': 'CraftDeck for Linux (x86_64 · Beta)',
    'download.linuxSub': 'Universal AppImage + .deb',
    'download.btnLinuxAppImage': 'Download .AppImage',
    'download.btnLinuxDeb': '.deb Package',
    'download.sourceLabel': 'Official source:',
    'download.btnAll': 'Release history',
    'download.refresh': '↻ Refresh',
    'engines.eyebrow': 'Supported engines',
    'engines.title': '11 engines via MCJars API v2',
    'engines.pluginsRec': 'Plugins · Recommended',
    'engines.pluginsAdv': 'Plugins · Advanced',
    'engines.pluginsMulti': 'Plugins · Multithreaded',
    'engines.pluginsClassic': 'Plugins · Classic',
    'engines.modsLight': 'Mods · Lightweight',
    'engines.modsComm': 'Mods · Community',
    'engines.modsModern': 'Mods · Modern',
    'engines.modsClassic': 'Mods · Classic',
    'engines.hybrid': 'Hybrid · Mods+Plugins',
    'engines.vanilla': 'Official Mojang',
    'engines.note':
      'Automatic fallback to official APIs with fail-closed cryptographic verification (SHA-256 / SHA-1 / MD5) on every download.',
    'showcase.eyebrow': 'Real product',
    'showcase.title': 'See CraftDeck from the inside',
    'showcase.desc': 'Authentic captures from the desktop application, with zero fabricated mockups.',
    'showcase.tabConsole': 'Console & management',
    'showcase.tabWizard': 'Wizard & config',
    'showcase.tabAddons': 'Mods, plugins & Crossplay',
    'showcase.tabNetwork': 'Network, backups & themes',
    'showcase.tabTrailer': 'Official trailer',
    'showcase.consoleTitle': 'Full server control and a clean console',
    'showcase.consoleDesc':
      'Monitor status, RAM, CPU, and online players while running commands or filtering INFO/WARN/ERROR logs with zero broken ANSI codes.',
    'showcase.consoleH1': 'Real-time SVG telemetry (RAM / CPU / PID)',
    'showcase.consoleH2': 'Editable macros and command history',
    'showcase.consoleH3': 'Smart crash & log diagnostics',
    'showcase.wizSubEngines': 'Step 1 · Engines',
    'showcase.wizSubConfig': 'Step 3 · RAM & port',
    'showcase.wizardTitle': 'Guided 3-step creation and setup',
    'showcase.wizardDesc':
      'Pick your engine, Minecraft version, RAM, port, and custom icon. Safe server.properties saving uses Stop → Save → Restart so changes are never overwritten.',
    'showcase.wizardH1': 'MCJars v2 + automatic official fallback',
    'showcase.wizardH2': 'Warnings for experimental / snapshot builds',
    'showcase.wizardH3': 'Visual MOTD editor and EULA control',
    'showcase.addonsTitle': 'Modrinth, CurseForge & 1-click Crossplay',
    'showcase.addonsDesc':
      'Manage mods, plugins, multi-version modpacks, and datapacks. Toggle .jar files on or off and install official GeyserMC + Floodgate for Bedrock Crossplay.',
    'showcase.addonsH1': 'Dual Mods / Plugins switcher on hybrids',
    'showcase.addonsH2': 'SHA-512 checks and auto-dependencies',
    'showcase.addonsH3': 'Proactive UDP 19132 port notice',
    'showcase.networkTitle': 'Zero-friction networking, backups & automation',
    'showcase.networkDesc':
      'Share your server via pure-Go Pinggy.io, playit.gg, Tailscale, or Radmin VPN with 1-click Firewall rules. Includes safe ZIP backups, instance cloning, and Discord webhooks.',
    'showcase.networkH1': 'Ready-to-share Java & Bedrock invites',
    'showcase.networkH2': 'Transactional anti-symlink ZIP backups',
    'showcase.networkH3': '7 themes & 10 built-in HD wallpapers',
    'showcase.themesTitle': 'Built-in Customization Studio wallpapers',
    'showcase.themesMeta': '4 of 10 HD wallpapers bundled inside the app',
    'showcase.trailerTitle': 'Official launch trailer',
    'showcase.trailerDesc': 'A quick 30-second 1080p walkthrough of CraftDeck’s core capabilities.',
    'showcase.trailerH1': 'On-demand playback (optimized preload)',
    'showcase.trailerH2': '1920×1080 · 60 fps',
    'showcase.note':
      'Note: Screenshots come from real v4.x recordings (v4.0.3). Backups and Customization Studio are represented using the genuine theme assets bundled in the app.',
    'features.eyebrow': 'Verified capabilities',
    'features.title': 'Everything you need to manage your server',
    'features.desc': 'Real features implemented in CraftDeck {tag}, with zero filler or inflated claims.',
    'features.f1Title': '11 engines via MCJars v2',
    'features.f1Desc':
      'PaperMC, Purpur, Folia, Spigot, Fabric, Quilt, NeoForge, Forge, Arclight (Fabric/Neo/Forge), Mohist, and Vanilla from MC 1.8 to 26.4.',
    'features.f2Title': 'Modrinth & CurseForge built in',
    'features.f2Desc':
      'Install mods, plugins, multi-version modpacks, and datapacks. Dual switcher on hybrid servers with SHA-512 verification and dependency resolution.',
    'features.f3Title': 'Automatic portable Java',
    'features.f3Desc':
      'Detects local Java and installs Eclipse Temurin JRE 8, 17, 21, or 25 from Adoptium v3 with SHA-256 without touching your system PATH.',
    'features.f4Title': 'Java + Bedrock Crossplay',
    'features.f4Desc':
      'Installs official GeyserMC and Floodgate in 1 click (SHA-256), detects UDP port 19132, and formats invites for PC, mobile, and console.',
    'features.f5Title': 'No port-forwarding required',
    'features.f5Desc':
      'Built-in pure-Go Pinggy.io tunnel, signed playit.gg CLI, Tailscale, Radmin VPN, UPnP, and 1-click Windows Firewall rules.',
    'features.f6Title': 'Safe backups & world tools',
    'features.f6Desc':
      'Transactional ZIP backups with validated restore, instance cloning, scheduled tasks, and fast Nether/End reset.',
    'features.f7Title': 'Built-in AI Assistant (0 MB RAM)',
    'features.f7Desc':
      '7 cloud models via Cloudflare Workers AI with safe 1-click action confirmations, automatic offline guide, and optional local Ollama/LM Studio support.',
    'features.f8Title': 'Discord Webhooks, OAuth2 & Rich Presence',
    'features.f8Desc':
      'Customizable webhook alerts, browser-based OAuth2 PKCE login with no tokens stored on disk, and privacy-safe native Rich Presence.',
    'features.f9Title': 'Themes, profiles & 5 languages',
    'features.f9Desc':
      '7 visual themes, 10 HD wallpapers, 26 icons, JSON profiles, and full translation (989 keys) in Spanish, English, Portuguese, French, and German.',
    'how.eyebrow': 'Ready in under 3 minutes',
    'how.title': 'How it works',
    'how.desc': 'Designed so anyone can launch and share a world without wrestling with command lines.',
    'how.s1Title': 'Create your server',
    'how.s1Desc':
      'Open CraftDeck, click New, choose a Minecraft version, and allocate RAM. The app automatically checks or installs the right portable Java version.',
    'how.s2Title': 'Configure your engine, mods and plugins',
    'how.s2Desc':
      'Pick PaperMC, Purpur, Fabric, Forge, or any of the 11 engines. Add mods, plugins, modpacks, or GeyserMC for Bedrock from the built-in store.',
    'how.s3Title': 'Connect and play',
    'how.s3Desc':
      'Start the server and share your invite via LAN, Pinggy.io, playit.gg, Tailscale, or Radmin VPN with 1-click Firewall setup.',
    'req.eyebrow': 'Verified specs',
    'req.title': 'Compatibility and requirements',
    'req.desc': 'CraftDeck itself is lightweight; most RAM and CPU usage comes from the Java server and your mods.',
    'req.osTitle': 'Supported operating systems',
    'req.winName': 'Windows 10 / 11 (x64)',
    'req.winDesc': 'Multilingual NSIS Setup installer (5.59 MB) or Portable .exe (16.02 MB · WebView2)',
    'req.winStatus': 'Available',
    'req.linuxName': 'Linux (x86_64)',
    'req.linuxDesc': 'Auto-updating .AppImage (7.00 MB) & .deb (5.67 MB) · Ubuntu 22.04+, Debian 12+, Mint 22+, Fedora 39+, Arch (libgtk-3-0, libwebkit2gtk-4.1-0)',
    'req.linuxStatus': 'Beta',
    'req.javaTitle': 'Java compatibility (Adoptium v3)',
    'req.javaBadge': 'Auto-portable',
    'req.javaDesc':
      'One-click portable installation with SHA-256 verification without modifying your system environment variables.',
    'req.appTitle': 'CraftDeck App Footprint',
    'req.appDiskLabel': 'Binary size',
    'req.appRamLabel': 'Idle RAM',
    'req.appCpuLabel': 'CPU usage',
    'req.appNote': 'Native WebView2 / WebKitGTK UI without heavy Electron memory overhead.',
    'req.srvTitle': 'Minecraft Server Workload (Java)',
    'req.srvBadge': 'Configurable',
    'req.srvRamLabel': 'Allocated RAM',
    'req.srvMinLabel': 'Base default',
    'req.srvDriverLabel': 'Scales with',
    'req.srvDriverVal': 'Mods / Chunks',
    'req.srvNote':
      "Includes Aikar's Flags preset to optimize Java garbage collection based on your world’s real workload.",
    'req.t1Tag': 'Minimum / Friends',
    'req.t1Title': 'Vanilla or light Paper',
    'req.t1Use': 'Private sessions for 2 to 5 players without heavy mod collections.',
    'req.t1S1': '4-core CPU',
    'req.t1S2': '2–3 GB allocated to server',
    'req.t1S3': 'SSD recommended',
    'req.t2Tag': 'Recommended',
    'req.t2Title': 'Host + play on the same PC',
    'req.t2Use': 'Run the server, play at the same time, use plugins, and host smooth Bedrock Crossplay.',
    'req.t2S1': '6+ core CPU',
    'req.t2S2': '4–6 GB allocated to server',
    'req.t2S3': 'SSD recommended',
    'req.t3Tag': 'Heavy / Modpacks',
    'req.t3Title': 'Modpacks & hybrids',
    'req.t3Use': 'Arclight, Mohist, Forge, or NeoForge with demanding modpacks and 10+ players.',
    'req.t3S1': 'Strong single-core CPU performance',
    'req.t3S2': "6–10 GB with Aikar's Flags",
    'req.t3S3': 'SSD + wired Ethernet',
    'trust.eyebrow': 'Trust & transparency',
    'trust.title': 'Open source, verifiable, and straightforward',
    'trust.desc':
      'Audit the source code, verify the SHA-256 checksum of every binary, and review current beta limitations before installing.',
    'trust.osTitle': 'Open source with zero hidden fees',
    'trust.osDesc':
      'All source code in Go, TypeScript, HTML, and CSS is public under GNU GPLv3. Brand marks and visual assets are reserved in TRADEMARK.md.',
    'trust.licenseLink': 'GPLv3 License ↗',
    'trust.docsBadge': 'Docs & releases',
    'trust.docsTitle': 'Official history and documentation',
    'trust.docsDesc':
      'Read the technical README, full changelog, and SHA256SUMS.txt files published alongside every release.',
    'trust.readmeLink': 'Documentation ↗',
    'trust.historyLink': 'View releases',
    'trust.betaBadge': 'Beta limitations',
    'trust.betaTitle': 'Active testing phase',
    'trust.betaDesc':
      'Occasional bugs may appear with experimental Minecraft builds or newly updated plugins. On GNOME without AppIndicator, closing with active servers prompts confirmation; Linux requires libgtk-3-0 and libwebkit2gtk-4.1-0.',
    'trust.issuesLink': 'GitHub Issues ↗',
    'verify.title': 'Verify SHA-256 integrity',
    'verify.copy': 'Copy command',
    'releases.eyebrow': 'Synced with GitHub Releases',
    'releases.title': 'Changelog & official downloads',
    'releases.openGithub': 'Open on GitHub ↗',
    'wn.c1Badge': '0 MB RAM',
    'wn.c1Title': 'AI Assistant & 1-click actions',
    'wn.c1Desc':
      '7 Cloudflare Workers AI models (Llama 4 Scout 17B default), 8 actions with 1-click confirmation, offline Instant Guide fallback, and optional Ollama/LM Studio (127.0.0.1).',
    'wn.c2Badge': '989 keys',
    'wn.c2Title': '5 languages & multilingual Setup',
    'wn.c2Desc':
      '100% translated UI in ES, EN, PT, FR, and DE. Multilingual Windows NSIS Setup installer with automatic first-launch language detection ($LANG on Linux).',
    'wn.c3Badge': 'OAuth2 PKCE',
    'wn.c3Title': 'Discord Login & native Rich Presence',
    'wn.c3Desc':
      'Secure browser login with no tokens stored on disk and native IPC Rich Presence (Windows Named Pipe / Linux Unix Socket, incl. Flatpak & Snap) without exposing IPs.',
    'wn.c4Badge': 'Fix v4.1.0',
    'wn.c4Title': 'Multi-version modpacks & community',
    'wn.c4Desc':
      'Explicit Minecraft version picker for Modrinth & CurseForge modpacks (loader + mc → mc → loader → all) with auto Java re-check and official social links.',
    'faq.eyebrow': 'FAQ',
    'faq.title': 'Frequently asked questions',
    'faq.q1': 'What is CraftDeck?',
    'faq.a1':
      'CraftDeck is a native desktop application built with Go, Wails v2, and TypeScript to create, configure, customize, and manage local Minecraft servers from one interface—no .bat scripts and no heavy Electron runtime.',
    'faq.q2': 'Is CraftDeck free?',
    'faq.a2':
      'Yes. It is 100% free and open source under the GNU GPLv3 license. All official builds are published directly on GitHub Releases with zero subscriptions or hidden fees.',
    'faq.q3': 'Do I need technical knowledge?',
    'faq.a3':
      'No. The guided 3-step wizard helps you pick an engine, version, and RAM, automatically downloads the right portable Adoptium Java runtime, and prepares the server for you. It also includes an AI Assistant with 1-click confirmed actions.',
    'faq.q4': 'Can I install mods?',
    'faq.a4':
      'Yes. CraftDeck integrates Modrinth v2 and CurseForge to install mods, plugins, modpacks, and datapacks. On hybrid servers like Arclight or Mohist, it offers a dual Mods & Plugins switcher with SHA-512 checks and dependency resolution.',
    'faq.q5': 'Can Java and Bedrock players connect?',
    'faq.a5':
      'Yes. From the Plugins tab you can install official GeyserMC and Floodgate in 1 click (with SHA-256 verification) and configure UDP port 19132 so PC, mobile, and console Bedrock players can join your Java server.',
    'faq.q6': 'Can I manage a server without external hosting?',
    'faq.a6':
      'Yes. Your server runs locally on your own PC. To share it with friends without router port forwarding, use the built-in pure-Go Pinggy.io tunnel, playit.gg, Tailscale, or Radmin VPN, plus optional UPnP.',
    'faq.q7': 'Which operating systems are supported?',
    'faq.a7':
      'Windows 10/11 (x64) is available as a Setup installer (NSIS) and portable executable (.exe). Linux (x86_64) is available in Beta as a universal .AppImage and .deb package for Ubuntu, Debian, and Linux Mint (requires libgtk-3-0 and libwebkit2gtk-4.1-0).',
    'faq.q8': 'Is CraftDeck still in beta?',
    'faq.a8':
      'Yes. CraftDeck is in active beta and receives frequent updates, so occasional edge-case bugs or incompatibilities with experimental Minecraft builds can happen. Please report issues on Discord or GitHub Issues.',
    'cta.eyebrow': 'Free · Open Source · GPLv3',
    'cta.title': 'Your Next Minecraft World Starts Here.',
    'cta.desc': 'Everything you need to manage your Minecraft server, in one place.',
    'cta.btnPrimary': 'Get CraftDeck',
    'cta.btnDiscord': 'Join Discord',
    'footer.tagline':
      'Local open-source Minecraft server manager for Windows and Linux (Beta), built with Go and Wails v2.',
    'footer.colProduct': 'Product',
    'footer.colResources': 'Resources',
    'footer.colLegal': 'Legal & contact',
    'footer.issues': 'Report a bug',
    'footer.privacy': 'Privacy policy',
    'footer.terms': 'Terms of use',
    'footer.cookies': 'Cookie preferences',
    'footer.mojang': 'Not an official Minecraft product. Not approved by or associated with Mojang AB or Microsoft.',
    'dyn.latestLive': 'Latest release: {tag} · {date}',
    'dyn.downloadsCount': '{count} downloads',
    'dyn.downloadSetup': 'Download Setup ({size})',
    'dyn.downloadPortable': 'Portable ({size})',
    'dyn.downloadAppImage': 'Download .AppImage ({size})',
    'dyn.downloadDeb': '.deb Package ({size})',
    'dyn.noReleasesPill': 'Fallback version: {tag}',
    'dyn.rateLimit':
      'GitHub API rate limit reached temporarily. Links point directly to GitHub Releases.',
    'dyn.fetchError':
      'Could not reach GitHub API right now. Download links point to the latest official release.',
    'dyn.emptyTitle': 'Browse releases on GitHub',
    'dyn.emptyDesc':
      'Open the official repository to download the latest verified CraftDeck build and its SHA256SUMS.txt file.',
    'dyn.copied': 'Copied to clipboard',
    'dyn.refreshed': 'Releases refreshed',
    'dyn.latestBadge': 'Latest',
    'dyn.prereleaseBadge': 'Pre-release',
    'dyn.expandNotes': 'Show notes & files',
    'dyn.collapseNotes': 'Hide',
    'dyn.noNotes': 'No additional release notes provided.',
    'dyn.noAssets': 'This release has no attached assets yet.',
  },
};

function detectInitialOs() {
  const ua = (navigator.userAgent || '').toLowerCase();
  if (ua.includes('linux') && !ua.includes('android')) return 'linux';
  return 'windows';
}

let currentLang =
  localStorage.getItem('craftdeck-web-lang') ||
  (navigator.language && navigator.language.toLowerCase().startsWith('en') ? 'en' : 'es');
if (currentLang !== 'en' && currentLang !== 'es') currentLang = 'es';

let activeOsTab = detectInitialOs();
let activeVerifyOs = activeOsTab;
let activeTag = RELEASE_CONFIG.fallbackRelease.tag;
let activeWinAssetName = RELEASE_CONFIG.fallbackRelease.windowsSetup.name;
let activeLinuxAssetName = RELEASE_CONFIG.fallbackRelease.linuxAppImage.name;
let activeShaSumsUrl = RELEASE_CONFIG.fallbackRelease.sha256SumsUrl;
let activeBodySha256 = '';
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
    return String(iso).slice(0, 10);
  }
}

function formatNumber(n) {
  try {
    return new Intl.NumberFormat(currentLang === 'en' ? 'en-US' : 'es-ES').format(n || 0);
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

function extractSha256FromBody(body) {
  if (!body) return '';
  const match = body.match(/\b[a-fA-F0-9]{64}\b/);
  return match ? match[0].toLowerCase() : '';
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

function resolveActiveSha256() {
  const tagMap = RELEASE_CONFIG.verifiedHashes && RELEASE_CONFIG.verifiedHashes[activeTag];
  const assetName = activeOsTab === 'linux' ? activeLinuxAssetName : activeWinAssetName;
  if (tagMap && tagMap[assetName]) return tagMap[assetName];
  return activeBodySha256 || '';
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
  activeBodySha256 = '';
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
  activeBodySha256 = extractSha256FromBody(latest.body);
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

    const collapsible = document.createElement('div');
    collapsible.className = `release-collapsible${isLatest ? '' : ' hidden'}`;

    if (!isLatest) {
      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'release-toggle-btn';
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.textContent = t('dyn.expandNotes');
      toggleBtn.addEventListener('click', () => {
        const expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
        toggleBtn.setAttribute('aria-expanded', String(!expanded));
        toggleBtn.textContent = expanded ? t('dyn.expandNotes') : t('dyn.collapseNotes');
        collapsible.classList.toggle('hidden', expanded);
      });
      topActions.appendChild(toggleBtn);
    }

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

async function fetchReleases(manual = false) {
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
    cachedReleases = Array.isArray(data) ? data : [];
    cachedErrorState = null;
    renderReleases(cachedReleases);
    if (manual) showToast(t('dyn.refreshed'));
  } catch {
    cachedReleases = null;
    cachedErrorState = 'empty';
    applyFallbackReleaseUI('empty');
  }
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
      document.querySelectorAll('[data-wizard-view]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      document.getElementById('wizard-view-engines')?.classList.toggle('hidden', view !== 'engines');
      document.getElementById('wizard-view-config')?.classList.toggle('hidden', view !== 'config');
      const titleEl = document.getElementById('wizard-window-title');
      if (titleEl) {
        titleEl.textContent =
          currentLang === 'en'
            ? view === 'config'
              ? 'CraftDeck — Setup Wizard (3/3)'
              : 'CraftDeck — Setup Wizard (1/3)'
            : view === 'config'
              ? 'CraftDeck — Asistente de creación (3/3)'
              : 'CraftDeck — Asistente de creación (1/3)';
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
    document.body.classList.toggle('drawer-open', open);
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
    { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
  );

  targets.forEach((el) => observer.observe(el));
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
      applyFallbackReleaseUI(cachedErrorState);
    }
  });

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
  wireFaqAccordion();
  wireMobileDrawer();
  wireRevealObserver();
}

applyStaticTranslations();
setOsTab(activeOsTab);
setVerifyTab(activeVerifyOs);
applyFallbackReleaseUI(null);
wireEvents();
fetchReleases(false);
