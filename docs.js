// CraftDeck Documentation Center — interactive search, scrollspy, copy buttons & 5-language chrome (zero innerHTML)
(() => {
  const LANG_KEY = 'craftdeck-web-lang';
  const SUPPORTED = ['es', 'en', 'pt', 'fr', 'de'];

  const UI_I18N = {
    es: {
      pageTitle: 'Documentación — CraftDeck v4.2.0',
      navHome: 'Inicio',
      navAccount: 'Mi Cuenta',
      navDownload: 'Descargar',
      tocToggle: 'Índice de documentación',
      searchLabel: 'Buscar en la documentación',
      searchPlaceholder: 'Ej: Java, Paper, Geyser, backup…',
      noResults: 'No se encontraron secciones para esa búsqueda.',
      copy: 'Copiar',
      copied: 'Copiado',
      heroTitle: 'Documentación oficial de CraftDeck',
      heroDesc: 'Guía técnica completa y verificada para CraftDeck v4.2.0 en Windows 10/11 (x64) y Linux x86_64 (Beta).',
      langNote: '',
    },
    en: {
      pageTitle: 'Documentation — CraftDeck v4.2.0',
      navHome: 'Home',
      navAccount: 'My Account',
      navDownload: 'Download',
      tocToggle: 'Documentation index',
      searchLabel: 'Search documentation',
      searchPlaceholder: 'e.g. Java, Paper, Geyser, backup…',
      noResults: 'No sections match that search.',
      copy: 'Copy',
      copied: 'Copied',
      heroTitle: 'Official CraftDeck Documentation',
      heroDesc: 'Verified technical guide for CraftDeck v4.2.0 on Windows 10/11 (x64) and Linux x86_64 (Beta).',
      langNote: 'Navigation and controls are localized in English. Detailed guide body is currently maintained in Spanish while full translations are prepared.',
    },
    pt: {
      pageTitle: 'Documentação — CraftDeck v4.2.0',
      navHome: 'Início',
      navAccount: 'Minha Conta',
      navDownload: 'Baixar',
      tocToggle: 'Índice da documentação',
      searchLabel: 'Pesquisar na documentação',
      searchPlaceholder: 'Ex: Java, Paper, Geyser, backup…',
      noResults: 'Nenhuma seção encontrada para essa pesquisa.',
      copy: 'Copiar',
      copied: 'Copiado',
      heroTitle: 'Documentação oficial do CraftDeck',
      heroDesc: 'Guia técnico verificado para CraftDeck v4.2.0 no Windows 10/11 (x64) e Linux x86_64 (Beta).',
      langNote: 'A navegação e os controles estão em português. O conteúdo detalhado do guia é mantido em espanhol enquanto preparamos a tradução completa.',
    },
    fr: {
      pageTitle: 'Documentation — CraftDeck v4.2.0',
      navHome: 'Accueil',
      navAccount: 'Mon Compte',
      navDownload: 'Télécharger',
      tocToggle: 'Index de la documentation',
      searchLabel: 'Rechercher dans la documentation',
      searchPlaceholder: 'Ex : Java, Paper, Geyser, backup…',
      noResults: 'Aucune section ne correspond à cette recherche.',
      copy: 'Copier',
      copied: 'Copié',
      heroTitle: 'Documentation officielle CraftDeck',
      heroDesc: 'Guide technique vérifié pour CraftDeck v4.2.0 sur Windows 10/11 (x64) et Linux x86_64 (Beta).',
      langNote: 'La navigation et les contrôles sont en français. Le corps détaillé du guide est actuellement maintenu en espagnol pendant la préparation des traductions complètes.',
    },
    de: {
      pageTitle: 'Dokumentation — CraftDeck v4.2.0',
      navHome: 'Startseite',
      navAccount: 'Mein Konto',
      navDownload: 'Herunterladen',
      tocToggle: 'Dokumentationsindex',
      searchLabel: 'Dokumentation durchsuchen',
      searchPlaceholder: 'z. B. Java, Paper, Geyser, Backup…',
      noResults: 'Keine Abschnitte für diese Suche gefunden.',
      copy: 'Kopieren',
      copied: 'Kopiert',
      heroTitle: 'Offizielle CraftDeck-Dokumentation',
      heroDesc: 'Verifizierter technischer Leitfaden für CraftDeck v4.2.0 unter Windows 10/11 (x64) und Linux x86_64 (Beta).',
      langNote: 'Navigation und Steuerelemente sind auf Deutsch. Der ausführliche Text wird derzeit auf Spanisch gepflegt, während die vollständigen Übersetzungen vorbereitet werden.',
    },
  };

  function detectLang() {
    const saved = String(localStorage.getItem(LANG_KEY) || '').trim().toLowerCase().slice(0, 2);
    if (SUPPORTED.includes(saved)) return saved;
    const nav = String(navigator.language || 'es').toLowerCase().slice(0, 2);
    return SUPPORTED.includes(nav) ? nav : 'es';
  }

  let currentLang = detectLang();
  let toastTimer = null;

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function applyLang(lang) {
    currentLang = SUPPORTED.includes(lang) ? lang : 'es';
    localStorage.setItem(LANG_KEY, currentLang);
    document.documentElement.lang = currentLang;
    const dict = UI_I18N[currentLang];
    document.title = dict.pageTitle;

    const label = document.getElementById('lang-label');
    if (label) label.textContent = currentLang.toUpperCase();
    document.querySelectorAll('[data-lang-option]').forEach((btn) => {
      btn.setAttribute('aria-selected', String(btn.getAttribute('data-lang-option') === currentLang));
    });

    document.querySelectorAll('[data-docs-i18n]').forEach((el) => {
      const key = el.getAttribute('data-docs-i18n');
      if (key && dict[key]) el.textContent = dict[key];
    });

    const search = document.getElementById('docs-search');
    if (search) search.placeholder = dict.searchPlaceholder;

    const note = document.getElementById('docs-lang-note');
    if (note) {
      if (dict.langNote) {
        note.textContent = dict.langNote;
        note.classList.remove('hidden');
      } else {
        note.classList.add('hidden');
      }
    }

    document.querySelectorAll('.docs-copy-btn').forEach((btn) => {
      if (btn.dataset.copied !== '1') btn.textContent = dict.copy;
    });

    window.dispatchEvent(new CustomEvent('craftdeck:lang-changed'));
  }

  function wireLangPicker() {
    const toggle = document.getElementById('lang-toggle');
    const menu = document.getElementById('lang-menu');
    if (!toggle || !menu) return;

    const close = () => {
      menu.classList.add('hidden');
      toggle.setAttribute('aria-expanded', 'false');
    };

    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = toggle.getAttribute('aria-expanded') === 'true';
      menu.classList.toggle('hidden', open);
      toggle.setAttribute('aria-expanded', String(!open));
    });

    menu.querySelectorAll('[data-lang-option]').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyLang(btn.getAttribute('data-lang-option'));
        close();
      });
    });

    document.addEventListener('click', (e) => {
      if (!menu.classList.contains('hidden') && !e.target.closest('.lang-picker')) {
        close();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.classList.contains('hidden')) close();
    });
  }

  function wireTocAndSearch() {
    const sidebar = document.getElementById('docs-sidebar');
    const tocToggle = document.getElementById('docs-toc-toggle');
    const searchInput = document.getElementById('docs-search');
    const noResults = document.getElementById('docs-no-results');
    const links = Array.from(document.querySelectorAll('.docs-nav-link'));
    const sections = Array.from(document.querySelectorAll('.docs-section'));
    const groups = Array.from(document.querySelectorAll('.docs-nav-group'));

    tocToggle?.addEventListener('click', () => {
      const open = sidebar?.classList.toggle('is-open');
      tocToggle.setAttribute('aria-expanded', String(Boolean(open)));
    });

    links.forEach((link) => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 960 && sidebar) {
          sidebar.classList.remove('is-open');
          tocToggle?.setAttribute('aria-expanded', 'false');
        }
      });
    });

    searchInput?.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      let visibleCount = 0;

      sections.forEach((sec) => {
        const text = sec.textContent.toLowerCase();
        const match = !q || text.includes(q);
        sec.classList.toggle('hidden', !match);
        const navLink = document.querySelector(`.docs-nav-link[href="#${sec.id}"]`);
        if (navLink) navLink.classList.toggle('hidden', !match);
        if (match) visibleCount += 1;
      });

      groups.forEach((group) => {
        const hasVisible = Array.from(group.querySelectorAll('.docs-nav-link')).some(
          (l) => !l.classList.contains('hidden'),
        );
        group.classList.toggle('hidden', !hasVisible);
      });

      noResults?.classList.toggle('hidden', visibleCount > 0);
    });

    if ('IntersectionObserver' in window && sections.length > 0) {
      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries.find((e) => e.isIntersecting);
          if (!visible) return;
          const id = visible.target.id;
          links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === `#${id}`));
        },
        { rootMargin: '-20% 0px -65% 0px', threshold: 0.01 },
      );
      sections.forEach((sec) => observer.observe(sec));
    }
  }

  function wireCopyButtons() {
    document.querySelectorAll('.docs-code-wrap').forEach((wrap) => {
      const codeEl = wrap.querySelector('code');
      if (!codeEl) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'docs-copy-btn';
      btn.textContent = UI_I18N[currentLang].copy;
      btn.addEventListener('click', async () => {
        const text = codeEl.textContent || '';
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          // ignore clipboard denial
        }
        btn.dataset.copied = '1';
        btn.textContent = UI_I18N[currentLang].copied;
        showToast(UI_I18N[currentLang].copied);
        setTimeout(() => {
          btn.dataset.copied = '0';
          btn.textContent = UI_I18N[currentLang].copy;
        }, 1600);
      });
      wrap.appendChild(btn);
    });
  }

  function init() {
    wireLangPicker();
    wireTocAndSearch();
    wireCopyButtons();
    applyLang(currentLang);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
