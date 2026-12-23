// 5-language switcher for privacidad.html & terminos.html (zero innerHTML)
(() => {
  const LANG_KEY = 'craftdeck-web-lang';
  const SUPPORTED = ['es', 'en', 'pt', 'fr', 'de'];

  const LEGAL_COPY = {
    privacy: {
      es: {
        pageTitle: 'Política de Privacidad — CraftDeck',
        back: '← Volver a inicio',
        eyebrow: 'Privacidad y cookies',
        title: 'Política de Privacidad',
        updated: 'Última actualización: 23/12/2026',
        s1Title: '1. Quién trata los datos (Responsable)',
        s2Title: '2. Qué datos se tratan y servicios utilizados',
        s3Title: '3. Almacenamiento local y cookies',
        s4Title: '4. Plazos de conservación y eliminación de cuenta',
        s5Title: '5. Derechos de las personas usuarias y marco legal',
        s6Title: '6. Nota sobre validación legal continua',
        ctaHome: 'Volver a CraftDeck',
        ctaCookies: 'Cambiar preferencias de cookies',
        langNote: '',
      },
      en: {
        pageTitle: 'Privacy Policy — CraftDeck',
        back: '← Back to home',
        eyebrow: 'Privacy & cookies',
        title: 'Privacy Policy',
        updated: 'Last updated: 2026-12-23',
        s1Title: '1. Data controller',
        s2Title: '2. Data processed and services used',
        s3Title: '3. Local storage & cookies',
        s4Title: '4. Retention periods & account deletion',
        s5Title: '5. User rights & legal framework',
        s6Title: '6. Note on ongoing legal review',
        ctaHome: 'Back to CraftDeck',
        ctaCookies: 'Change cookie preferences',
        langNote: 'Section headings and navigation are shown in English. The binding reference text below is currently provided in Spanish pending formal multi-jurisdiction legal translation.',
      },
      pt: {
        pageTitle: 'Política de Privacidade — CraftDeck',
        back: '← Voltar ao início',
        eyebrow: 'Privacidade e cookies',
        title: 'Política de Privacidade',
        updated: 'Última atualização: 23/12/2026',
        s1Title: '1. Responsável pelo tratamento',
        s2Title: '2. Dados tratados e serviços utilizados',
        s3Title: '3. Armazenamento local e cookies',
        s4Title: '4. Prazos de retenção e exclusão de conta',
        s5Title: '5. Direitos do usuário e marco legal',
        s6Title: '6. Nota sobre validação jurídica contínua',
        ctaHome: 'Voltar ao CraftDeck',
        ctaCookies: 'Alterar preferências de cookies',
        langNote: 'Os títulos das seções e a navegação estão em português. O texto completo abaixo é mantido em espanhol enquanto preparamos uma revisão jurídica formal em todos os idiomas.',
      },
      fr: {
        pageTitle: 'Politique de Confidentialité — CraftDeck',
        back: '← Retour à l’accueil',
        eyebrow: 'Confidentialité et cookies',
        title: 'Politique de Confidentialité',
        updated: 'Dernière mise à jour : 23/12/2026',
        s1Title: '1. Responsable du traitement',
        s2Title: '2. Données traitées et services utilisés',
        s3Title: '3. Stockage local et cookies',
        s4Title: '4. Durées de conservation et suppression du compte',
        s5Title: '5. Droits des utilisateurs et cadre juridique',
        s6Title: '6. Note sur la validation juridique continue',
        ctaHome: 'Retour à CraftDeck',
        ctaCookies: 'Modifier les préférences de cookies',
        langNote: 'Les titres de sections et la navigation sont en français. Le texte de référence complet ci-dessous est maintenu en espagnol en attendant une traduction juridique formelle.',
      },
      de: {
        pageTitle: 'Datenschutzerklärung — CraftDeck',
        back: '← Zurück zur Startseite',
        eyebrow: 'Datenschutz und Cookies',
        title: 'Datenschutzerklärung',
        updated: 'Zuletzt aktualisiert: 23.12.2026',
        s1Title: '1. Verantwortlicher',
        s2Title: '2. Verarbeitete Daten und genutzte Dienste',
        s3Title: '3. Lokaler Speicher und Cookies',
        s4Title: '4. Speicherdauer und Kontolöschung',
        s5Title: '5. Nutzerrechte und Rechtsrahmen',
        s6Title: '6. Hinweis zur laufenden rechtlichen Prüfung',
        ctaHome: 'Zurück zu CraftDeck',
        ctaCookies: 'Cookie-Einstellungen ändern',
        langNote: 'Abschnittstitel und Navigation werden auf Deutsch angezeigt. Der vollständige Referenztext unten liegt bis zur formellen juristischen Übersetzung auf Spanisch vor.',
      },
    },
    terms: {
      es: {
        pageTitle: 'Términos y Condiciones — CraftDeck',
        back: '← Volver a inicio',
        eyebrow: 'Condiciones de uso',
        title: 'Términos y Condiciones',
        updated: 'Última actualización: 23/12/2026',
        s1Title: '1. Objeto de la plataforma',
        s2Title: '2. Licencia del software y marca',
        s3Title: '3. Cuenta CraftDeck y uso aceptable de APIs',
        s4Title: '4. Respaldos en Google Drive y servicios de terceros',
        s5Title: '5. Garantía y responsabilidad',
        s6Title: '6. Aviso de marca y legislación aplicable',
        ctaHome: 'Volver a CraftDeck',
        ctaPrivacy: 'Ver Política de Privacidad',
        langNote: '',
      },
      en: {
        pageTitle: 'Terms of Use — CraftDeck',
        back: '← Back to home',
        eyebrow: 'Terms of use',
        title: 'Terms and Conditions',
        updated: 'Last updated: 2026-12-23',
        s1Title: '1. Purpose of the platform',
        s2Title: '2. Software license & trademark',
        s3Title: '3. CraftDeck Account & acceptable API use',
        s4Title: '4. Google Drive backups & third-party services',
        s5Title: '5. Warranty disclaimer & liability',
        s6Title: '6. Trademark notice & governing law',
        ctaHome: 'Back to CraftDeck',
        ctaPrivacy: 'View Privacy Policy',
        langNote: 'Section headings and navigation are shown in English. The binding reference text below is currently provided in Spanish pending formal legal translation.',
      },
      pt: {
        pageTitle: 'Termos e Condições — CraftDeck',
        back: '← Voltar ao início',
        eyebrow: 'Condições de uso',
        title: 'Termos e Condições',
        updated: 'Última atualização: 23/12/2026',
        s1Title: '1. Objeto da plataforma',
        s2Title: '2. Licença do software e marca',
        s3Title: '3. Conta CraftDeck e uso aceitável das APIs',
        s4Title: '4. Backups no Google Drive e serviços de terceiros',
        s5Title: '5. Garantia e responsabilidade',
        s6Title: '6. Aviso de marca e legislação aplicável',
        ctaHome: 'Voltar ao CraftDeck',
        ctaPrivacy: 'Ver Política de Privacidade',
        langNote: 'Os títulos das seções e a navegação estão em português. O texto completo abaixo é mantido em espanhol enquanto preparamos uma revisão jurídica formal.',
      },
      fr: {
        pageTitle: 'Conditions d’Utilisation — CraftDeck',
        back: '← Retour à l’accueil',
        eyebrow: 'Conditions d’utilisation',
        title: 'Conditions Générales',
        updated: 'Dernière mise à jour : 23/12/2026',
        s1Title: '1. Objet de la plateforme',
        s2Title: '2. Licence logicielle et marque',
        s3Title: '3. Compte CraftDeck et usage acceptable des API',
        s4Title: '4. Sauvegardes Google Drive et services tiers',
        s5Title: '5. Garantie et responsabilité',
        s6Title: '6. Mention de marque et droit applicable',
        ctaHome: 'Retour à CraftDeck',
        ctaPrivacy: 'Voir la Politique de Confidentialité',
        langNote: 'Les titres de sections et la navigation sont en français. Le texte de référence complet ci-dessous est maintenu en espagnol en attendant une traduction juridique formelle.',
      },
      de: {
        pageTitle: 'Nutzungsbedingungen — CraftDeck',
        back: '← Zurück zur Startseite',
        eyebrow: 'Nutzungsbedingungen',
        title: 'Allgemeine Bedingungen',
        updated: 'Zuletzt aktualisiert: 23.12.2026',
        s1Title: '1. Zweck der Plattform',
        s2Title: '2. Softwarelizenz und Markenrecht',
        s3Title: '3. CraftDeck-Konto und zulässige API-Nutzung',
        s4Title: '4. Google-Drive-Backups und Drittdienste',
        s5Title: '5. Gewährleistung und Haftung',
        s6Title: '6. Markenhinweis und geltendes Recht',
        ctaHome: 'Zurück zu CraftDeck',
        ctaPrivacy: 'Datenschutzerklärung ansehen',
        langNote: 'Abschnittstitel und Navigation werden auf Deutsch angezeigt. Der vollständige Referenztext unten liegt bis zur formellen juristischen Übersetzung auf Spanisch vor.',
      },
    },
  };

  function detectLang() {
    const saved = String(localStorage.getItem(LANG_KEY) || '').trim().toLowerCase().slice(0, 2);
    if (SUPPORTED.includes(saved)) return saved;
    const nav = String(navigator.language || 'es').toLowerCase().slice(0, 2);
    return SUPPORTED.includes(nav) ? nav : 'es';
  }

  function applyLang(lang) {
    const page = document.body.getAttribute('data-legal-page') || 'privacy';
    const set = LEGAL_COPY[page] || LEGAL_COPY.privacy;
    const safeLang = SUPPORTED.includes(lang) ? lang : 'es';
    const dict = set[safeLang] || set.es;

    localStorage.setItem(LANG_KEY, safeLang);
    document.documentElement.lang = safeLang;
    document.title = dict.pageTitle;

    const label = document.getElementById('lang-label');
    if (label) label.textContent = safeLang.toUpperCase();
    document.querySelectorAll('[data-lang-option]').forEach((btn) => {
      btn.setAttribute('aria-selected', String(btn.getAttribute('data-lang-option') === safeLang));
    });

    document.querySelectorAll('[data-legal-i18n]').forEach((el) => {
      const key = el.getAttribute('data-legal-i18n');
      if (key && dict[key]) el.textContent = dict[key];
    });

    const note = document.getElementById('legal-lang-note');
    if (note) {
      if (dict.langNote) {
        note.textContent = dict.langNote;
        note.classList.remove('hidden');
      } else {
        note.classList.add('hidden');
      }
    }

    window.dispatchEvent(new CustomEvent('craftdeck:lang-changed'));
  }

  function init() {
    const toggle = document.getElementById('lang-toggle');
    const menu = document.getElementById('lang-menu');
    const close = () => {
      menu?.classList.add('hidden');
      toggle?.setAttribute('aria-expanded', 'false');
    };

    toggle?.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = toggle.getAttribute('aria-expanded') === 'true';
      menu?.classList.toggle('hidden', open);
      toggle.setAttribute('aria-expanded', String(!open));
    });

    menu?.querySelectorAll('[data-lang-option]').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyLang(btn.getAttribute('data-lang-option'));
        close();
      });
    });

    document.addEventListener('click', (e) => {
      if (menu && !menu.classList.contains('hidden') && !e.target.closest('.lang-picker')) close();
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu && !menu.classList.contains('hidden')) close();
    });

    applyLang(detectLang());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
