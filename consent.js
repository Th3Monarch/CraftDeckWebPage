// Consent-gated analytics & cookie banner (equal Reject / Accept buttons, zero non-essential load before permission)
(() => {
const CONSENT_STORAGE_KEY = 'craftdeck-cookie-consent';

// Free analytics option: Google Tag Manager / Google Analytics (100% free).
// Loaded ONLY after the user explicitly clicks "Accept" in the cookie banner.
const ANALYTICS_CONFIG = {
  googleTagId: 'GTM-N2PG586D',
};

let analyticsLoaded = false;

function isConfiguredTagId(id) {
  return typeof id === 'string' && /^(G|GTM)-[A-Z0-9]{6,}$/i.test(id.trim());
}

function loadAnalyticsIfPermitted() {
  if (analyticsLoaded) return;
  const id = ANALYTICS_CONFIG.googleTagId;
  if (!isConfiguredTagId(id)) return;

  analyticsLoaded = true;
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;
  gtag('js', new Date());

  const script = document.createElement('script');
  script.async = true;
  if (/^GTM-/i.test(id)) {
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
  } else {
    gtag('config', id, { anonymize_ip: true });
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  }
  document.head.appendChild(script);
}

const SUPPORTED_CONSENT_LANGS = ['es', 'en', 'pt', 'fr', 'de'];

function getLang() {
  const saved = (localStorage.getItem('craftdeck-web-lang') || '').trim().toLowerCase().slice(0, 2);
  if (SUPPORTED_CONSENT_LANGS.includes(saved)) return saved;
  const htmlLang = (document.documentElement.lang || '').trim().toLowerCase().slice(0, 2);
  return SUPPORTED_CONSENT_LANGS.includes(htmlLang) ? htmlLang : 'es';
}

function copyFor(lang) {
  if (lang === 'en') {
    return {
      title: 'Cookies & analytics preference',
      body: 'We only use essential browser storage for your language choice. Optional usage analytics only load if you click Accept.',
      policy: 'Privacy policy',
      reject: 'Reject',
      accept: 'Accept',
    };
  }
  if (lang === 'pt') {
    return {
      title: 'Preferências de cookies e análise',
      body: 'Usamos apenas armazenamento essencial do navegador para lembrar seu idioma. A análise opcional só é carregada se você clicar em Aceitar.',
      policy: 'Política de privacidade',
      reject: 'Rejeitar',
      accept: 'Aceitar',
    };
  }
  if (lang === 'fr') {
    return {
      title: 'Préférences de cookies et d’analyse',
      body: 'Nous utilisons uniquement le stockage essentiel du navigateur pour mémoriser votre langue. L’analyse optionnelle ne se charge que si vous cliquez sur Accepter.',
      policy: 'Politique de confidentialité',
      reject: 'Refuser',
      accept: 'Accepter',
    };
  }
  if (lang === 'de') {
    return {
      title: 'Cookie- und Analyse-Einstellungen',
      body: 'Wir nutzen nur notwendigen Browser-Speicher für deine Sprachwahl. Optionale Nutzungsanalysen werden erst geladen, wenn du auf Akzeptieren klickst.',
      policy: 'Datenschutzerklärung',
      reject: 'Ablehnen',
      accept: 'Akzeptieren',
    };
  }
  return {
    title: 'Preferencias de cookies y analítica',
    body: 'Solo usamos almacenamiento técnico para recordar tu idioma. La analítica opcional únicamente se carga si pulsas Aceptar.',
    policy: 'Política de privacidad',
    reject: 'Rechazar',
    accept: 'Aceptar',
  };
}

function removeBanner() {
  document.getElementById('cookie-banner')?.remove();
}

function showConsentBanner() {
  removeBanner();
  const strings = copyFor(getLang());

  const banner = document.createElement('aside');
  banner.id = 'cookie-banner';
  banner.className = 'cookie-banner';
  banner.setAttribute('role', 'dialog');
  banner.setAttribute('aria-live', 'polite');
  banner.setAttribute('aria-label', strings.title);

  const textWrap = document.createElement('div');
  textWrap.className = 'cookie-text';

  const strong = document.createElement('strong');
  strong.textContent = strings.title;

  const p = document.createElement('p');
  p.textContent = `${strings.body} `;

  const link = document.createElement('a');
  link.href = 'privacidad.html';
  link.className = 'link-subtle';
  link.textContent = strings.policy;
  p.appendChild(link);

  textWrap.append(strong, p);

  const actions = document.createElement('div');
  actions.className = 'cookie-actions';

  const rejectBtn = document.createElement('button');
  rejectBtn.type = 'button';
  rejectBtn.className = 'cookie-btn';
  rejectBtn.textContent = strings.reject;
  rejectBtn.addEventListener('click', () => {
    localStorage.setItem(CONSENT_STORAGE_KEY, 'rejected');
    removeBanner();
  });

  const acceptBtn = document.createElement('button');
  acceptBtn.type = 'button';
  acceptBtn.className = 'cookie-btn';
  acceptBtn.textContent = strings.accept;
  acceptBtn.addEventListener('click', () => {
    localStorage.setItem(CONSENT_STORAGE_KEY, 'accepted');
    removeBanner();
    loadAnalyticsIfPermitted();
  });

  actions.append(rejectBtn, acceptBtn);
  banner.append(textWrap, actions);
  document.body.appendChild(banner);
}

function initConsent() {
  const status = localStorage.getItem(CONSENT_STORAGE_KEY);
  if (status === 'accepted') {
    loadAnalyticsIfPermitted();
  } else if (status !== 'rejected') {
    showConsentBanner();
  }

  document.querySelectorAll('[data-open-cookie-settings]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      showConsentBanner();
    });
  });

  window.addEventListener('craftdeck:lang-changed', () => {
    if (document.getElementById('cookie-banner')) {
      showConsentBanner();
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initConsent);
} else {
  initConsent();
}
})();
