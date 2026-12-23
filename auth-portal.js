// CraftDeck Web Auth & Account Portal (Supabase PKCE + Desktop Handoff + Mojang Link + 5-Language i18n)
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm';
import esDict from './locales/auth-es.js';

const DESKTOP_STATE_RE = /^[A-Za-z0-9_-]{16,128}$/;
const USERNAME_RE = /^[A-Za-z0-9_.-]{3,24}$/;
const MC_USER_RE = /^[A-Za-z0-9_]{3,16}$/;
const HANDOFF_STORAGE_KEY = 'craftdeck_desktop_handoff_v1';
const LANG_STORAGE_KEY = 'craftdeck-web-lang';
const SUPPORTED_LANGS = ['es', 'en', 'pt', 'fr', 'de'];
const INTL_LOCALES = Object.freeze({
  es: 'es-ES',
  en: 'en-US',
  pt: 'pt-BR',
  fr: 'fr-FR',
  de: 'de-DE',
});
const LOCALE_CACHE = { es: esDict };

let currentLang = detectInitialLang();
let supabase = null;
let siteUrl = window.location.origin;
const langChangeHooks = new Set();
const bannerStates = new Map();

function $(id) {
  return document.getElementById(id);
}

function detectInitialLang() {
  try {
    const params = new URLSearchParams(window.location.search);
    const qLang = (params.get('lang') || '').trim().toLowerCase().slice(0, 2);
    if (SUPPORTED_LANGS.includes(qLang)) return qLang;
  } catch {
    // ignore URL parse error
  }
  try {
    const saved = (localStorage.getItem(LANG_STORAGE_KEY) || '').trim().toLowerCase().slice(0, 2);
    if (SUPPORTED_LANGS.includes(saved)) return saved;
  } catch {
    // ignore storage error
  }
  const browserLangs =
    Array.isArray(navigator.languages) && navigator.languages.length > 0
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
    const mod = await import(`./locales/auth-${lang}.js`);
    LOCALE_CACHE[lang] = mod.default || esDict;
    return LOCALE_CACHE[lang];
  } catch {
    return esDict;
  }
}

function t(key, vars = {}) {
  const dict = LOCALE_CACHE[currentLang] || esDict;
  let str = dict[key] || esDict[key] || key;
  for (const [k, v] of Object.entries(vars)) {
    str = str.replaceAll(`{${k}}`, String(v));
  }
  return str;
}

function applyPortalTranslations(page) {
  document.documentElement.lang = currentLang;
  const langLabel = $('lang-label');
  if (langLabel) langLabel.textContent = currentLang.toUpperCase();

  document.querySelectorAll('.lang-option[data-lang-option]').forEach((btn) => {
    btn.setAttribute('aria-selected', String(btn.getAttribute('data-lang-option') === currentLang));
  });

  if (page === 'account') {
    document.title = t('account.pageTitle');
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', t('account.pageDesc'));
  } else if (page === 'login') {
    document.title = t('login.pageTitle');
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', t('login.pageDesc'));
  }

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key) el.setAttribute('placeholder', t(key));
  });

  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const key = el.getAttribute('data-i18n-aria');
    if (key) el.setAttribute('aria-label', t(key));
  });

  for (const [elId, state] of bannerStates.entries()) {
    if (!state || !state.key) continue;
    const el = $(elId);
    if (!el || el.classList.contains('hidden')) continue;
    el.textContent = t(state.key, state.vars || {});
    el.className = `status-banner status-banner--${state.tone}`;
  }

  for (const fn of langChangeHooks) {
    try {
      fn();
    } catch {
      // keep other hooks running
    }
  }
}

async function setLanguage(lang, page) {
  const next = SUPPORTED_LANGS.includes(lang) ? lang : 'es';
  await ensureLocaleLoaded(next);
  currentLang = next;
  try {
    localStorage.setItem(LANG_STORAGE_KEY, currentLang);
  } catch {
    // ignore storage error
  }
  applyPortalTranslations(page);
  window.dispatchEvent(new CustomEvent('craftdeck:lang-changed'));
}

function wireLanguagePicker(page) {
  const toggleBtn = $('lang-toggle');
  const menu = $('lang-menu');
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
      if (lang) await setLanguage(lang, page);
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

function setBanner(elId, message, tone = 'info') {
  const el = $(elId);
  if (!el) return;
  bannerStates.delete(elId);
  el.textContent = message;
  el.className = `status-banner status-banner--${tone}`;
}

function setBannerKey(elId, key, vars = {}, tone = 'info') {
  const el = $(elId);
  if (!el) return;
  bannerStates.set(elId, { key, vars, tone });
  el.textContent = t(key, vars);
  el.className = `status-banner status-banner--${tone}`;
}

function hideBanner(elId) {
  const el = $(elId);
  if (!el) return;
  bannerStates.delete(elId);
  el.className = 'status-banner hidden';
  el.textContent = '';
}

function captureDesktopHandoffParams() {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('desktop') === '1') {
      const port = Number.parseInt(params.get('port') || '', 10);
      const state = String(params.get('state') || '').trim();
      if (Number.isInteger(port) && port >= 1024 && port <= 65535 && DESKTOP_STATE_RE.test(state)) {
        const payload = { port, state, savedAt: Date.now() };
        sessionStorage.setItem(HANDOFF_STORAGE_KEY, JSON.stringify(payload));
        return payload;
      }
    }
    const raw = sessionStorage.getItem(HANDOFF_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || Date.now() - Number(parsed.savedAt || 0) > 15 * 60 * 1000) {
      sessionStorage.removeItem(HANDOFF_STORAGE_KEY);
      return null;
    }
    if (
      Number.isInteger(parsed.port) &&
      parsed.port >= 1024 &&
      parsed.port <= 65535 &&
      DESKTOP_STATE_RE.test(String(parsed.state || ''))
    ) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function clearDesktopHandoff() {
  try {
    sessionStorage.removeItem(HANDOFF_STORAGE_KEY);
  } catch {
    // ignore
  }
}

function submitDesktopHandoff(session, handoff) {
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = `http://127.0.0.1:${handoff.port}/craftdeck/auth/callback`;
  form.style.display = 'none';

  const fields = {
    access_token: session.access_token || '',
    refresh_token: session.refresh_token || '',
    expires_at: String(session.expires_at || ''),
    state: handoff.state,
  };
  for (const [k, v] of Object.entries(fields)) {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = k;
    input.value = v;
    form.appendChild(input);
  }
  document.body.appendChild(form);
  clearDesktopHandoff();
  form.submit();
}

async function initSupabase() {
  const resp = await fetch('/api/auth-config', { cache: 'no-store' });
  if (!resp.ok) {
    const err = new Error(t('err.configLoad', { status: resp.status }));
    err.i18nKey = 'err.configLoad';
    err.i18nVars = { status: resp.status };
    throw err;
  }
  const cfg = await resp.json();
  if (!cfg || !cfg.configured || !cfg.supabaseUrl || !cfg.supabasePublishableKey) {
    const err = new Error(t('err.configPending'));
    err.i18nKey = 'err.configPending';
    err.i18nVars = {};
    throw err;
  }
  siteUrl = String(cfg.siteUrl || window.location.origin).replace(/\/+$/, '');
  supabase = createClient(cfg.supabaseUrl, cfg.supabasePublishableKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      flowType: 'pkce',
    },
  });
  return cfg;
}

function safeAvatarUrl(raw) {
  const s = String(raw || '').trim();
  if (!s) return 'assets/appicon-96.webp';
  try {
    const u = new URL(s);
    if (u.protocol === 'https:') return u.toString();
  } catch {
    // fallback
  }
  return 'assets/appicon-96.webp';
}

function renderBadges(container, profile, mfaEnabled = false) {
  if (!container) return;
  container.textContent = '';
  const items = [];
  const roleMap = {
    staff: { label: t('account.badge.staff'), cls: 'badge-chip--amber' },
    founder: { label: t('account.badge.founder'), cls: 'badge-chip--amber' },
    beta_tester: { label: t('account.badge.betaTester'), cls: 'badge-chip--emerald' },
    user: { label: t('account.badge.member'), cls: '' },
  };
  items.push(roleMap[profile.role] || roleMap.user);

  if (mfaEnabled) {
    items.push({ label: t('account.badge.mfaActive'), cls: 'badge-chip--emerald' });
  }
  if (profile.discord_id) {
    items.push({ label: t('account.badge.discordLinked'), cls: 'badge-chip--discord' });
  }
  if (profile.minecraft_uuid) {
    items.push({ label: t('account.badge.mcLinked'), cls: 'badge-chip--emerald' });
  }
  if (profile.beta_channel) {
    items.push({ label: t('account.badge.betaChannel'), cls: 'badge-chip--emerald' });
  }
  if (Array.isArray(profile.badges)) {
    for (const b of profile.badges) {
      const clean = String(b || '').trim();
      if (clean) items.push({ label: clean, cls: 'badge-chip--emerald' });
    }
  }

  for (const item of items) {
    const chip = document.createElement('span');
    chip.className = `badge-chip ${item.cls}`.trim();
    chip.textContent = item.label;
    container.appendChild(chip);
  }
}

async function setupLoginPage() {
  const tabBtns = Array.from(document.querySelectorAll('[data-auth-tab]'));
  const formSignIn = $('form-signin');
  const formSignUp = $('form-signup');
  const formOtp = $('form-otp');
  const otpSwitchWrap = $('otp-switch-signup-wrap');

  const switchAuthTab = (target) => {
    const allowed = ['signin', 'signup', 'otp'];
    const activeTab = allowed.includes(target) ? target : 'signin';
    tabBtns.forEach((b) => {
      const active = b.getAttribute('data-auth-tab') === activeTab;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
    formSignIn?.classList.toggle('hidden', activeTab !== 'signin');
    formSignUp?.classList.toggle('hidden', activeTab !== 'signup');
    formOtp?.classList.toggle('hidden', activeTab !== 'otp');
    otpSwitchWrap?.classList.add('hidden');
    hideBanner('auth-status');
  };

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => switchAuthTab(btn.getAttribute('data-auth-tab')));
  });

  // Handle initial query/hash state (?tab=, ?deleted=1, Supabase error callbacks)
  try {
    const url = new URL(window.location.href);
    const hashParams = new URLSearchParams(url.hash.replace(/^#/, ''));
    const tabParam = url.searchParams.get('tab');
    if (tabParam === 'signup' || tabParam === 'otp' || tabParam === 'signin') {
      switchAuthTab(tabParam);
    }

    const errCode = url.searchParams.get('error_code') || hashParams.get('error_code') || '';
    const errRaw = url.searchParams.get('error') || hashParams.get('error') || '';
    const errDesc = url.searchParams.get('error_description') || hashParams.get('error_description') || '';

    let modifiedUrl = false;
    if (url.searchParams.get('deleted') === '1') {
      setBannerKey('auth-status', 'login.deletedBanner', {}, 'info');
      url.searchParams.delete('deleted');
      modifiedUrl = true;
    } else if (errCode || errRaw || errDesc) {
      if (/otp_expired/i.test(errCode) || /expired/i.test(errDesc)) {
        setBannerKey('auth-status', 'login.errLinkExpired', {}, 'warn');
      } else if (/pkce|code verifier|bad_code_verifier/i.test(`${errCode} ${errDesc}`)) {
        setBannerKey('auth-status', 'login.errPkceMismatch', {}, 'warn');
      } else if (errDesc) {
        setBanner('auth-status', errDesc, 'err');
      } else {
        setBannerKey('auth-status', 'login.otpErr', {}, 'err');
      }
      for (const k of ['error', 'error_code', 'error_description']) {
        url.searchParams.delete(k);
        hashParams.delete(k);
      }
      const nextHash = hashParams.toString();
      url.hash = nextHash ? `#${nextHash}` : '';
      modifiedUrl = true;
    }
    if (modifiedUrl) {
      const nextSearch = url.searchParams.toString();
      window.history.replaceState({}, '', url.pathname + (nextSearch ? `?${nextSearch}` : '') + url.hash);
    }
  } catch {
    // ignore URL parse errors
  }

  const handoff = captureDesktopHandoffParams();
  if (handoff) {
    $('desktop-handoff-banner')?.classList.remove('hidden');
  }

  try {
    await initSupabase();
  } catch (err) {
    if (err && err.i18nKey) setBannerKey('auth-status', err.i18nKey, err.i18nVars || {}, 'warn');
    else setBanner('auth-status', err.message, 'warn');
    for (const id of [
      'btn-oauth-google',
      'btn-oauth-discord',
      'btn-signin-submit',
      'btn-signup-submit',
      'btn-otp-submit',
    ]) {
      const btn = $(id);
      if (btn) btn.disabled = true;
    }
    return;
  }

  let mfaChallengeActive = false;
  let handoffDispatched = false;
  let activeMfaFactorId = '';
  let justSignedUp = false;
  let otpSent = false;
  let signupPendingConfirm = false;
  let otpCooldownSec = 0;
  let otpCooldownTimer = null;
  let signupCooldownSec = 0;
  let signupCooldownTimer = null;

  const loginPrimaryPanel = $('login-primary-panel');
  const mfaChallengeForm = $('form-mfa-challenge');
  const mfaLoginInput = $('mfa-login-code');
  const mfaLoginVerifyBtn = $('btn-mfa-login-verify');
  const mfaLoginCancelBtn = $('btn-mfa-login-cancel');
  const otpSubmit = $('btn-otp-submit');
  const otpResendBtn = $('btn-otp-resend');
  const signupSubmit = $('btn-signup-submit');
  const signupResendBtn = $('btn-signup-resend');

  const syncLoginDynamicButtons = () => {
    if (otpSubmit) otpSubmit.textContent = t(otpSent ? 'login.otpVerifyBtn' : 'login.otpSendBtn');
    if (signupSubmit) signupSubmit.textContent = t(signupPendingConfirm ? 'login.signupVerifyBtn' : 'login.pwCreateBtn');
    if (otpResendBtn) {
      otpResendBtn.disabled = otpCooldownSec > 0;
      otpResendBtn.textContent = otpCooldownSec > 0 ? t('login.resendIn', { seconds: otpCooldownSec }) : t('login.resendCode');
    }
    if (signupResendBtn) {
      signupResendBtn.disabled = signupCooldownSec > 0;
      signupResendBtn.textContent = signupCooldownSec > 0 ? t('login.resendIn', { seconds: signupCooldownSec }) : t('login.resendCode');
    }
  };
  langChangeHooks.add(syncLoginDynamicButtons);

  const startOtpCooldown = (seconds = 60) => {
    if (otpCooldownTimer) window.clearInterval(otpCooldownTimer);
    otpCooldownSec = seconds;
    syncLoginDynamicButtons();
    otpCooldownTimer = window.setInterval(() => {
      otpCooldownSec = Math.max(0, otpCooldownSec - 1);
      syncLoginDynamicButtons();
      if (otpCooldownSec === 0 && otpCooldownTimer) {
        window.clearInterval(otpCooldownTimer);
        otpCooldownTimer = null;
      }
    }, 1000);
  };

  const startSignupCooldown = (seconds = 60) => {
    if (signupCooldownTimer) window.clearInterval(signupCooldownTimer);
    signupCooldownSec = seconds;
    syncLoginDynamicButtons();
    signupCooldownTimer = window.setInterval(() => {
      signupCooldownSec = Math.max(0, signupCooldownSec - 1);
      syncLoginDynamicButtons();
      if (signupCooldownSec === 0 && signupCooldownTimer) {
        window.clearInterval(signupCooldownTimer);
        signupCooldownTimer = null;
      }
    }, 1000);
  };

  const dispatchPostAuth = (session) => {
    if (handoffDispatched) return;
    handoffDispatched = true;
    const activeHandoff = captureDesktopHandoffParams();
    if (activeHandoff) {
      setBannerKey('auth-status', 'login.handoffConnecting', {}, 'ok');
      const retryWrap = $('desktop-handoff-retry');
      const retryBtn = $('btn-retry-handoff');
      if (retryWrap && retryBtn) {
        retryWrap.classList.remove('hidden');
        retryBtn.onclick = () => submitDesktopHandoff(session, activeHandoff);
      }
      submitDesktopHandoff(session, activeHandoff);
      return;
    }
    window.location.replace(justSignedUp ? '/account?welcome=2fa' : '/account');
  };

  const handleAuthenticated = async (session) => {
    if (mfaChallengeActive || handoffDispatched) return;
    try {
      const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal && aal.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') {
        const { data: factors } = await supabase.auth.mfa.listFactors();
        const verified =
          factors && Array.isArray(factors.totp) ? factors.totp.find((f) => f.status === 'verified') : null;
        if (verified && verified.id) {
          mfaChallengeActive = true;
          activeMfaFactorId = verified.id;
          loginPrimaryPanel?.classList.add('hidden');
          mfaChallengeForm?.classList.remove('hidden');
          setBannerKey('auth-status', 'login.mfaPromptBanner', {}, 'info');
          window.setTimeout(() => mfaLoginInput?.focus(), 60);
          return;
        }
      }
    } catch {
      // Fallback safely if MFA check is unavailable
    }
    dispatchPostAuth(session);
  };

  mfaChallengeForm?.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    hideBanner('auth-status');
    const code = String(mfaLoginInput?.value || '').replace(/\s+/g, '');
    if (!/^\d{6}$/.test(code)) {
      setBannerKey('auth-status', 'login.mfaCodeInvalid', {}, 'warn');
      return;
    }
    if (mfaLoginVerifyBtn) mfaLoginVerifyBtn.disabled = true;
    try {
      const { error } = await supabase.auth.mfa.challengeAndVerify({
        factorId: activeMfaFactorId,
        code,
      });
      if (error) throw error;
      const { data: freshData } = await supabase.auth.getSession();
      mfaChallengeActive = false;
      activeMfaFactorId = '';
      mfaChallengeForm.classList.add('hidden');
      dispatchPostAuth((freshData && freshData.session) || null);
    } catch (err) {
      if (err && err.message) setBanner('auth-status', err.message, 'err');
      else setBannerKey('auth-status', 'login.mfaVerifyErr', {}, 'err');
    } finally {
      if (mfaLoginVerifyBtn) mfaLoginVerifyBtn.disabled = false;
    }
  });

  mfaLoginCancelBtn?.addEventListener('click', async () => {
    await supabase.auth.signOut();
    mfaChallengeActive = false;
    activeMfaFactorId = '';
    if (mfaLoginInput) mfaLoginInput.value = '';
    mfaChallengeForm?.classList.add('hidden');
    loginPrimaryPanel?.classList.remove('hidden');
    hideBanner('auth-status');
  });

  const { data: sessionData } = await supabase.auth.getSession();
  if (sessionData && sessionData.session) {
    await handleAuthenticated(sessionData.session);
    return;
  }

  supabase.auth.onAuthStateChange((event, session) => {
    if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session) {
      void handleAuthenticated(session);
    }
  });

  const redirectTarget = `${window.location.origin}/login`;
  const startOAuth = async (provider) => {
    hideBanner('auth-status');
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: redirectTarget },
    });
    if (error) {
      setBannerKey('auth-status', 'login.oauthErr', { provider, error: error.message }, 'err');
    }
  };

  $('btn-oauth-google')?.addEventListener('click', () => startOAuth('google'));
  $('btn-oauth-discord')?.addEventListener('click', () => startOAuth('discord'));

  // ── 1. Sign In (Password) Flow ─────────────────────────
  const signinEmailInput = $('signin-email');
  const signinPassInput = $('signin-password');
  const signinSubmitBtn = $('btn-signin-submit');
  const pwForgotBtn = $('btn-pw-forgot');

  pwForgotBtn?.addEventListener('click', async () => {
    const email = String(signinEmailInput?.value || '').trim();
    if (!email) {
      setBannerKey('auth-status', 'login.pwEmailFirst', {}, 'warn');
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${siteUrl}/account?recovery=1`,
    });
    if (error) {
      setBanner('auth-status', error.message, 'err');
    } else {
      setBannerKey('auth-status', 'login.pwRecoverySent', { email }, 'ok');
    }
  });

  formSignIn?.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    hideBanner('auth-status');
    const email = String(signinEmailInput?.value || '').trim();
    const password = String(signinPassInput?.value || '');
    if (!email || !password) return;

    if (signinSubmitBtn) signinSubmitBtn.disabled = true;
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (data && data.session) handleAuthenticated(data.session);
    } catch (err) {
      if (err && err.message) setBanner('auth-status', err.message, 'err');
      else setBannerKey('auth-status', 'login.pwInvalidCreds', {}, 'err');
    } finally {
      if (signinSubmitBtn) signinSubmitBtn.disabled = false;
    }
  });

  // ── 2. Sign Up (Email + Password + Code Confirm) Flow ──
  let signupEmail = '';
  const signupEmailInput = $('signup-email');
  const signupPassFields = $('signup-password-fields');
  const signupPassInput = $('signup-password');
  const signupPassConfirm = $('signup-password-confirm');
  const signupCodeGroup = $('signup-code-group');
  const signupCodeInput = $('signup-code');
  const signupVerifyActions = $('signup-verify-actions');
  const signupResetBtn = $('btn-signup-reset');

  const resetSignUpForm = () => {
    signupPendingConfirm = false;
    signupEmail = '';
    if (signupCooldownTimer) {
      window.clearInterval(signupCooldownTimer);
      signupCooldownTimer = null;
    }
    signupCooldownSec = 0;
    if (signupEmailInput) signupEmailInput.disabled = false;
    if (signupPassInput) {
      signupPassInput.value = '';
      signupPassInput.required = true;
    }
    if (signupPassConfirm) {
      signupPassConfirm.value = '';
      signupPassConfirm.required = true;
    }
    signupPassFields?.classList.remove('hidden');
    signupCodeGroup?.classList.add('hidden');
    signupVerifyActions?.classList.add('hidden');
    if (signupCodeInput) signupCodeInput.value = '';
    syncLoginDynamicButtons();
    hideBanner('auth-status');
  };

  signupResetBtn?.addEventListener('click', resetSignUpForm);

  signupResendBtn?.addEventListener('click', async () => {
    if (!signupEmail || signupCooldownSec > 0) return;
    hideBanner('auth-status');
    signupResendBtn.disabled = true;
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: signupEmail,
        options: { emailRedirectTo: redirectTarget },
      });
      if (error) throw error;
      startSignupCooldown(60);
      setBannerKey('auth-status', 'login.signupResent', { email: signupEmail }, 'ok');
    } catch (err) {
      if (err && err.message) setBanner('auth-status', err.message, 'err');
      else setBannerKey('auth-status', 'login.otpErr', {}, 'err');
      syncLoginDynamicButtons();
    }
  });

  formSignUp?.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    hideBanner('auth-status');

    if (signupSubmit) signupSubmit.disabled = true;
    try {
      if (!signupPendingConfirm) {
        const email = String(signupEmailInput?.value || '').trim();
        const password = String(signupPassInput?.value || '');
        const confirmPw = String(signupPassConfirm?.value || '');
        if (!email) return;
        if (password.length < 8) {
          setBannerKey('auth-status', 'account.pwMinLen', {}, 'warn');
          return;
        }
        if (password !== confirmPw) {
          setBannerKey('auth-status', 'account.pwMismatch', {}, 'warn');
          return;
        }
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: redirectTarget },
        });
        if (error) throw error;

        if (data && data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          setBannerKey('auth-status', 'login.signupAlreadyExists', {}, 'warn');
          return;
        }
        if (data && data.session) {
          justSignedUp = true;
          handleAuthenticated(data.session);
          return;
        }

        signupPendingConfirm = true;
        signupEmail = email;
        if (signupEmailInput) signupEmailInput.disabled = true;
        if (signupPassInput) signupPassInput.required = false;
        if (signupPassConfirm) signupPassConfirm.required = false;
        signupPassFields?.classList.add('hidden');
        signupCodeGroup?.classList.remove('hidden');
        signupVerifyActions?.classList.remove('hidden');
        startSignupCooldown(60);
        setBannerKey('auth-status', 'login.pwAccountCreated', { email }, 'ok');
        window.setTimeout(() => signupCodeInput?.focus(), 60);
      } else {
        const token = String(signupCodeInput?.value || '').replace(/\D/g, '');
        if (!/^\d{6,8}$/.test(token)) {
          setBannerKey('auth-status', 'login.otpInvalidFormat', {}, 'warn');
          return;
        }
        const { data, error } = await supabase.auth.verifyOtp({
          email: signupEmail,
          token,
          type: 'signup',
        });
        if (error) throw error;
        if (data && data.session) {
          justSignedUp = true;
          handleAuthenticated(data.session);
        }
      }
    } catch (err) {
      if (err && err.message) setBanner('auth-status', err.message, 'err');
      else setBannerKey('auth-status', 'login.otpErr', {}, 'err');
    } finally {
      if (signupSubmit) signupSubmit.disabled = false;
    }
  });

  // ── 3. OTP Flow (Existing Accounts Only — never sends signup button email) ──
  let otpEmail = '';
  const otpCodeGroup = $('otp-code-group');
  const otpActions = $('otp-actions');
  const otpReset = $('btn-otp-reset');
  const otpEmailInput = $('otp-email');
  const otpCodeInput = $('otp-code');
  const otpGoSignUpBtn = $('btn-otp-go-signup');

  const resetOtpForm = () => {
    otpSent = false;
    otpEmail = '';
    if (otpCooldownTimer) {
      window.clearInterval(otpCooldownTimer);
      otpCooldownTimer = null;
    }
    otpCooldownSec = 0;
    otpCodeGroup?.classList.add('hidden');
    otpActions?.classList.add('hidden');
    otpSwitchWrap?.classList.add('hidden');
    if (otpEmailInput) otpEmailInput.disabled = false;
    if (otpCodeInput) otpCodeInput.value = '';
    syncLoginDynamicButtons();
    hideBanner('auth-status');
  };

  otpReset?.addEventListener('click', resetOtpForm);

  otpGoSignUpBtn?.addEventListener('click', () => {
    const emailToCarry = String(otpEmailInput?.value || otpEmail || '').trim();
    switchAuthTab('signup');
    if (emailToCarry && signupEmailInput && !signupEmailInput.disabled) {
      signupEmailInput.value = emailToCarry;
    }
    window.setTimeout(() => signupPassInput?.focus(), 60);
  });

  otpResendBtn?.addEventListener('click', async () => {
    if (!otpEmail || otpCooldownSec > 0) return;
    hideBanner('auth-status');
    otpResendBtn.disabled = true;
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: otpEmail,
        options: {
          shouldCreateUser: false,
          emailRedirectTo: redirectTarget,
        },
      });
      if (error) throw error;
      startOtpCooldown(60);
      setBannerKey('auth-status', 'login.otpSentBanner', { email: otpEmail }, 'ok');
    } catch (err) {
      if (err && err.message) setBanner('auth-status', err.message, 'err');
      else setBannerKey('auth-status', 'login.otpErr', {}, 'err');
      syncLoginDynamicButtons();
    }
  });

  formOtp?.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    hideBanner('auth-status');
    otpSwitchWrap?.classList.add('hidden');
    const email = String(otpEmailInput?.value || '').trim();
    if (!email) return;

    if (otpSubmit) otpSubmit.disabled = true;
    try {
      if (!otpSent) {
        const { error } = await supabase.auth.signInWithOtp({
          email,
          options: {
            shouldCreateUser: false,
            emailRedirectTo: redirectTarget,
          },
        });
        if (error) {
          const msg = String(error.message || '');
          if (/signups not allowed|user not found|signup.*disabled/i.test(msg)) {
            setBannerKey('auth-status', 'login.otpNoAccount', { email }, 'warn');
            otpSwitchWrap?.classList.remove('hidden');
            return;
          }
          throw error;
        }
        otpSent = true;
        otpEmail = email;
        if (otpEmailInput) otpEmailInput.disabled = true;
        otpCodeGroup?.classList.remove('hidden');
        otpActions?.classList.remove('hidden');
        startOtpCooldown(60);
        setBannerKey('auth-status', 'login.otpSentBanner', { email }, 'ok');
        window.setTimeout(() => otpCodeInput?.focus(), 60);
      } else {
        const token = String(otpCodeInput?.value || '').replace(/\D/g, '');
        if (!/^\d{6,8}$/.test(token)) {
          setBannerKey('auth-status', 'login.otpInvalidFormat', {}, 'warn');
          return;
        }
        const { data, error } = await supabase.auth.verifyOtp({
          email: otpEmail,
          token,
          type: 'email',
        });
        if (error) throw error;
        if (data && data.session) handleAuthenticated(data.session);
      }
    } catch (err) {
      if (err && err.message) setBanner('auth-status', err.message, 'err');
      else setBannerKey('auth-status', 'login.otpErr', {}, 'err');
    } finally {
      if (otpSubmit) otpSubmit.disabled = false;
    }
  });
}

async function setupAccountPage() {
  try {
    await initSupabase();
  } catch (err) {
    if (err && err.i18nKey) setBannerKey('account-status', err.i18nKey, err.i18nVars || {}, 'warn');
    else setBanner('account-status', err.message, 'warn');
    return;
  }

  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData || !sessionData.session) {
    window.location.replace('/login');
    return;
  }

  try {
    const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal && aal.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') {
      window.location.replace('/login');
      return;
    }
  } catch {
    // ignore MFA check error on initial load
  }

  let recoveryMode =
    new URLSearchParams(window.location.search).get('recovery') === '1' ||
    window.location.hash.includes('type=recovery');

  const user = sessionData.session.user;
  $('acc-email').textContent = user.email || '';

  let verifiedMfaFactorId = '';
  let pendingMfaFactorId = '';
  let currentProfile = null;
  let mfaUiState = 'loading';
  let syncUiState = { status: 'loading', updatedAt: null, schemaVersion: null };

  const mfaStatusChip = $('mfa-status-chip');
  const mfaStatusText = $('mfa-status-text');
  const mfaStartBtn = $('btn-mfa-start');
  const mfaEnrollPanel = $('mfa-enroll-panel');
  const mfaQrImg = $('mfa-qr-img');
  const mfaSecretCode = $('mfa-secret-code');
  const mfaCopyBtn = $('btn-mfa-copy-secret');
  const mfaEnrollForm = $('form-mfa-enroll-verify');
  const mfaEnrollCodeInput = $('mfa-enroll-code');
  const mfaEnrollConfirmBtn = $('btn-mfa-enroll-confirm');
  const mfaEnrollCancelBtn = $('btn-mfa-enroll-cancel');
  const mfaActivePanel = $('mfa-active-panel');
  const mfaDisableBtn = $('btn-mfa-disable');
  const mfaDisableStepupForm = $('form-mfa-disable-stepup');
  const mfaDisableCodeInput = $('mfa-disable-code');

  const deleteConfirmInput = $('delete-confirm-input');
  const deleteConfirmBtn = $('btn-delete-account-confirm');

  const updateDeleteConfirmEnabled = () => {
    if (!deleteConfirmInput || !deleteConfirmBtn) return;
    const expected = t('account.deleteKeyword').toUpperCase();
    deleteConfirmBtn.disabled = String(deleteConfirmInput.value || '').trim().toUpperCase() !== expected;
  };

  const renderSyncStatusUI = () => {
    const statusEl = $('sync-status-text');
    const clearBtn = $('btn-clear-sync');
    if (!statusEl) return;
    if (syncUiState.status === 'loading') {
      statusEl.textContent = t('account.syncChecking');
      clearBtn?.classList.add('hidden');
    } else if (syncUiState.status === 'error') {
      statusEl.textContent = t('account.syncErr');
      clearBtn?.classList.add('hidden');
    } else if (syncUiState.status === 'none') {
      statusEl.textContent = t('account.syncEmpty');
      clearBtn?.classList.add('hidden');
    } else if (syncUiState.status === 'synced') {
      const when = new Date(syncUiState.updatedAt).toLocaleString(INTL_LOCALES[currentLang] || 'es-ES');
      statusEl.textContent = t('account.syncLast', { date: when, version: syncUiState.schemaVersion });
      clearBtn?.classList.remove('hidden');
    }
  };

  const renderMfaStatusUI = () => {
    if (mfaUiState === 'active') {
      if (mfaStatusChip) {
        mfaStatusChip.textContent = t('account.mfaChipOn');
        mfaStatusChip.className = 'badge-chip badge-chip--emerald';
      }
      if (mfaStatusText) mfaStatusText.textContent = t('account.mfaActiveText');
    } else if (mfaUiState === 'inactive') {
      if (mfaStatusChip) {
        mfaStatusChip.textContent = t('account.mfaChipOff');
        mfaStatusChip.className = 'badge-chip';
      }
      if (mfaStatusText) mfaStatusText.textContent = t('account.mfaInactiveText');
    } else if (mfaUiState === 'error') {
      if (mfaStatusText) mfaStatusText.textContent = t('account.mfaCheckErr');
    } else {
      if (mfaStatusChip) mfaStatusChip.textContent = t('account.mfaChipOff');
      if (mfaStatusText) mfaStatusText.textContent = t('account.mfaChecking');
    }
  };

  const renderProfile = (profile) => {
    const fallbackName = user.email ? user.email.split('@')[0] : t('account.fallbackPlayer');
    const name = profile.display_name || fallbackName;
    $('acc-display-name').textContent = name;
    const avatarEl = $('acc-avatar');
    if (avatarEl) {
      const preferred = profile.minecraft_uuid
        ? `https://mc-heads.net/avatar/${profile.minecraft_uuid}/128`
        : profile.avatar_url;
      avatarEl.src = safeAvatarUrl(preferred);
    }
    $('prof-display-name').value = profile.display_name || '';
    $('prof-username').value = profile.username || '';
    $('toggle-beta-channel').checked = Boolean(profile.beta_channel);
    $('acc-plan-chip').textContent = t('account.planChip', {
      plan: String(profile.plan || 'free').toUpperCase(),
    });
    $('acc-quota-chip').textContent = t('account.quotaChip', {
      tier: String(profile.ai_quota_tier || 'standard'),
    });
    renderBadges($('acc-badges'), profile, Boolean(verifiedMfaFactorId));

    const mcPreview = $('mc-linked-preview');
    const mcUnlink = $('btn-mc-unlink');
    if (profile.minecraft_uuid && profile.minecraft_username) {
      $('mc-head-img').src = `https://mc-heads.net/avatar/${profile.minecraft_uuid}/128`;
      $('mc-linked-name').textContent = profile.minecraft_username;
      $('mc-linked-uuid').textContent = profile.minecraft_uuid;
      mcPreview?.classList.remove('hidden');
      mcUnlink?.classList.remove('hidden');
    } else {
      mcPreview?.classList.add('hidden');
      mcUnlink?.classList.add('hidden');
    }
  };

  langChangeHooks.add(() => {
    if (currentProfile) renderProfile(currentProfile);
    renderMfaStatusUI();
    renderSyncStatusUI();
    updateDeleteConfirmEnabled();
  });

  const loadProfile = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, username, display_name, avatar_url, minecraft_uuid, minecraft_username, discord_id, discord_username, role, badges, plan, ai_quota_tier, beta_channel')
      .eq('id', user.id)
      .single();
    if (error) {
      setBannerKey('account-status', 'account.profileLoadErr', { error: error.message }, 'err');
      return;
    }
    currentProfile = data;
    renderProfile(data);
  };

  const mfaWelcomeModal = $('mfa-welcome-modal');
  const mfaWelcomeEnableBtn = $('btn-mfa-welcome-enable');
  const mfaWelcomeLaterBtn = $('btn-mfa-welcome-later');
  const mfaCardEl = $('card-mfa');
  const mfaDismissKey = `craftdeck_mfa_prompt_dismissed_${user.id}`;
  let welcomeModalChecked = false;

  const isMfaPromptDismissed = () => {
    try {
      return localStorage.getItem(mfaDismissKey) === '1';
    } catch {
      return false;
    }
  };

  const dismissMfaPrompt = () => {
    try {
      localStorage.setItem(mfaDismissKey, '1');
    } catch {
      // ignore storage errors
    }
    mfaWelcomeModal?.classList.add('hidden');
  };

  const shouldPromptNewAccountMfa = (hasVerifiedMfa) => {
    if (recoveryMode || hasVerifiedMfa || isMfaPromptDismissed()) return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('welcome') === '2fa') return true;
    const createdAtMs = Date.parse(String(user.created_at || ''));
    if (!Number.isNaN(createdAtMs)) {
      const ageMs = Date.now() - createdAtMs;
      if (ageMs >= 0 && ageMs <= 15 * 60 * 1000) return true;
    }
    return false;
  };

  const stripWelcomeQuery = () => {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('welcome')) {
        url.searchParams.delete('welcome');
        const nextSearch = url.searchParams.toString();
        window.history.replaceState({}, '', url.pathname + (nextSearch ? `?${nextSearch}` : '') + url.hash);
      }
    } catch {
      // ignore
    }
  };

  mfaWelcomeLaterBtn?.addEventListener('click', dismissMfaPrompt);
  mfaWelcomeModal?.addEventListener('click', (ev) => {
    if (ev.target === mfaWelcomeModal) dismissMfaPrompt();
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && mfaWelcomeModal && !mfaWelcomeModal.classList.contains('hidden')) {
      dismissMfaPrompt();
    }
  });
  mfaWelcomeEnableBtn?.addEventListener('click', () => {
    dismissMfaPrompt();
    mfaCardEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    mfaStartBtn?.click();
  });

  const loadMfaStatus = async () => {
    try {
      const { data: factors, error } = await supabase.auth.mfa.listFactors();
      if (error) throw error;
      const verified =
        factors && Array.isArray(factors.totp) ? factors.totp.find((f) => f.status === 'verified') : null;
      verifiedMfaFactorId = verified ? verified.id : '';

      if (verifiedMfaFactorId) {
        mfaUiState = 'active';
        mfaStartBtn?.classList.add('hidden');
        mfaEnrollPanel?.classList.add('hidden');
        mfaActivePanel?.classList.remove('hidden');
        mfaDisableStepupForm?.classList.add('hidden');
        mfaDisableBtn?.classList.remove('hidden');
        mfaWelcomeModal?.classList.add('hidden');
      } else {
        mfaUiState = 'inactive';
        mfaStartBtn?.classList.remove('hidden');
        mfaActivePanel?.classList.add('hidden');
        mfaDisableStepupForm?.classList.add('hidden');
        if (!welcomeModalChecked) {
          welcomeModalChecked = true;
          if (shouldPromptNewAccountMfa(false)) {
            stripWelcomeQuery();
            mfaWelcomeModal?.classList.remove('hidden');
            window.setTimeout(() => mfaWelcomeEnableBtn?.focus(), 60);
          }
        }
      }
      renderMfaStatusUI();
      if (currentProfile) renderBadges($('acc-badges'), currentProfile, Boolean(verifiedMfaFactorId));
    } catch {
      mfaUiState = 'error';
      renderMfaStatusUI();
    }
  };

  mfaStartBtn?.addEventListener('click', async () => {
    hideBanner('account-status');
    mfaStartBtn.disabled = true;
    try {
      const { data: existing } = await supabase.auth.mfa.listFactors();
      const unverified =
        existing && Array.isArray(existing.totp) ? existing.totp.filter((f) => f.status === 'unverified') : [];
      for (const f of unverified) {
        await supabase.auth.mfa.unenroll({ factorId: f.id });
      }
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: 'CraftDeck Authenticator',
        issuer: 'CraftDeck',
      });
      if (error) throw error;
      if (!data || !data.id || !data.totp) {
        const err = new Error(t('account.mfaBadTotp'));
        err.i18nKey = 'account.mfaBadTotp';
        throw err;
      }
      pendingMfaFactorId = data.id;
      const qr = String(data.totp.qr_code || '');
      if (qr.startsWith('data:image/svg+xml')) {
        mfaQrImg.src = qr;
      } else {
        mfaQrImg.removeAttribute('src');
      }
      mfaSecretCode.textContent = String(data.totp.secret || '');
      if (mfaEnrollCodeInput) mfaEnrollCodeInput.value = '';
      mfaStartBtn.classList.add('hidden');
      mfaEnrollPanel?.classList.remove('hidden');
      setBannerKey('account-status', 'account.mfaScanHint', {}, 'info');
      window.setTimeout(() => mfaEnrollCodeInput?.focus(), 60);
    } catch (err) {
      if (err && err.i18nKey) setBannerKey('account-status', err.i18nKey, {}, 'err');
      else if (err && err.message) setBanner('account-status', err.message, 'err');
      else setBannerKey('account-status', 'account.mfaEnrollStartErr', {}, 'err');
    } finally {
      mfaStartBtn.disabled = false;
    }
  });

  mfaCopyBtn?.addEventListener('click', async () => {
    const secret = String(mfaSecretCode?.textContent || '').trim();
    if (!secret) return;
    try {
      await navigator.clipboard.writeText(secret);
      setBannerKey('account-status', 'account.mfaCopied', {}, 'ok');
    } catch {
      setBannerKey('account-status', 'account.mfaCopyManual', {}, 'warn');
    }
  });

  mfaEnrollCancelBtn?.addEventListener('click', async () => {
    hideBanner('account-status');
    if (pendingMfaFactorId) {
      try {
        await supabase.auth.mfa.unenroll({ factorId: pendingMfaFactorId });
      } catch {
        // ignore
      }
      pendingMfaFactorId = '';
    }
    mfaEnrollPanel?.classList.add('hidden');
    mfaStartBtn?.classList.remove('hidden');
  });

  mfaEnrollForm?.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    hideBanner('account-status');
    const code = String(mfaEnrollCodeInput?.value || '').replace(/\s+/g, '');
    if (!/^\d{6}$/.test(code)) {
      setBannerKey('account-status', 'account.mfaCodeInvalid', {}, 'warn');
      return;
    }
    if (!pendingMfaFactorId) return;
    if (mfaEnrollConfirmBtn) mfaEnrollConfirmBtn.disabled = true;
    try {
      const { error } = await supabase.auth.mfa.challengeAndVerify({
        factorId: pendingMfaFactorId,
        code,
      });
      if (error) throw error;
      pendingMfaFactorId = '';
      setBannerKey('account-status', 'account.mfaActivated', {}, 'ok');
      await loadMfaStatus();
    } catch (err) {
      if (err && err.message) setBanner('account-status', err.message, 'err');
      else setBannerKey('account-status', 'account.mfaVerifyErr', {}, 'err');
    } finally {
      if (mfaEnrollConfirmBtn) mfaEnrollConfirmBtn.disabled = false;
    }
  });

  mfaDisableBtn?.addEventListener('click', async () => {
    hideBanner('account-status');
    if (!verifiedMfaFactorId) return;
    try {
      const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal && aal.currentLevel === 'aal2') {
        const { error } = await supabase.auth.mfa.unenroll({ factorId: verifiedMfaFactorId });
        if (error) throw error;
        setBannerKey('account-status', 'account.mfaDisabled', {}, 'info');
        await loadMfaStatus();
        return;
      }
      mfaDisableBtn.classList.add('hidden');
      mfaDisableStepupForm?.classList.remove('hidden');
      window.setTimeout(() => mfaDisableCodeInput?.focus(), 60);
    } catch (err) {
      if (err && err.message) setBanner('account-status', err.message, 'err');
      else setBannerKey('account-status', 'account.mfaDisableErr', {}, 'err');
    }
  });

  mfaDisableStepupForm?.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    hideBanner('account-status');
    const code = String(mfaDisableCodeInput?.value || '').replace(/\s+/g, '');
    if (!/^\d{6}$/.test(code) || !verifiedMfaFactorId) {
      setBannerKey('account-status', 'account.mfaCodeInvalid', {}, 'warn');
      return;
    }
    try {
      const { error: verErr } = await supabase.auth.mfa.challengeAndVerify({
        factorId: verifiedMfaFactorId,
        code,
      });
      if (verErr) throw verErr;
      const { error } = await supabase.auth.mfa.unenroll({ factorId: verifiedMfaFactorId });
      if (error) throw error;
      if (mfaDisableCodeInput) mfaDisableCodeInput.value = '';
      setBannerKey('account-status', 'account.mfaDisabled', {}, 'info');
      await loadMfaStatus();
    } catch (err) {
      if (err && err.message) setBanner('account-status', err.message, 'err');
      else setBannerKey('account-status', 'account.mfaDisableCodeInvalid', {}, 'err');
    }
  });

  const loadSyncStatus = async () => {
    const { data, error } = await supabase
      .from('user_preferences_sync')
      .select('schema_version, updated_at')
      .eq('user_id', user.id)
      .maybeSingle();
    if (error) {
      syncUiState = { status: 'error', updatedAt: null, schemaVersion: null };
    } else if (!data) {
      syncUiState = { status: 'none', updatedAt: null, schemaVersion: null };
    } else {
      syncUiState = {
        status: 'synced',
        updatedAt: data.updated_at,
        schemaVersion: data.schema_version,
      };
    }
    renderSyncStatusUI();
  };

  await Promise.all([loadProfile(), loadSyncStatus(), loadMfaStatus()]);

  // Password change & recovery flow
  const pwCardEl = $('card-password');
  const pwFormEl = $('form-change-password');
  const pwNewInput = $('pw-new');
  const pwConfirmInput = $('pw-new-confirm');
  const pwSaveBtn = $('btn-pw-save');

  const stripRecoveryQuery = () => {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('recovery')) {
        url.searchParams.delete('recovery');
        const nextSearch = url.searchParams.toString();
        window.history.replaceState({}, '', url.pathname + (nextSearch ? `?${nextSearch}` : '') + url.hash);
      }
    } catch {
      // ignore
    }
  };

  const activateRecoveryHighlight = () => {
    recoveryMode = true;
    mfaWelcomeModal?.classList.add('hidden');
    stripRecoveryQuery();
    setBannerKey('account-status', 'account.pwRecoveryBanner', {}, 'info');
    pwCardEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => pwNewInput?.focus(), 120);
  };

  supabase.auth.onAuthStateChange((event) => {
    if (event === 'PASSWORD_RECOVERY') {
      activateRecoveryHighlight();
    }
  });

  if (recoveryMode) {
    activateRecoveryHighlight();
  }

  pwFormEl?.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    hideBanner('account-status');
    const newPw = String(pwNewInput?.value || '');
    const confirmPw = String(pwConfirmInput?.value || '');
    if (newPw.length < 8) {
      setBannerKey('account-status', 'account.pwMinLen', {}, 'warn');
      return;
    }
    if (newPw !== confirmPw) {
      setBannerKey('account-status', 'account.pwMismatch', {}, 'warn');
      return;
    }
    if (pwSaveBtn) pwSaveBtn.disabled = true;
    try {
      const { error } = await supabase.auth.updateUser({ password: newPw });
      if (error) throw error;
      if (pwNewInput) pwNewInput.value = '';
      if (pwConfirmInput) pwConfirmInput.value = '';
      recoveryMode = false;
      setBannerKey('account-status', 'account.pwUpdated', {}, 'ok');
    } catch (err) {
      if (err && err.message) setBanner('account-status', err.message, 'err');
      else setBannerKey('account-status', 'account.pwUpdateErr', {}, 'err');
    } finally {
      if (pwSaveBtn) pwSaveBtn.disabled = false;
    }
  });

  // Update profile
  $('form-profile')?.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    hideBanner('account-status');
    const displayName = String($('prof-display-name').value || '').trim();
    const rawUser = String($('prof-username').value || '').trim();
    if (rawUser && !USERNAME_RE.test(rawUser)) {
      setBannerKey('account-status', 'account.profileUsernameInvalid', {}, 'warn');
      return;
    }
    const { error } = await supabase
      .from('profiles')
      .update({
        display_name: displayName,
        username: rawUser || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);
    if (error) {
      setBanner('account-status', error.message, 'err');
      return;
    }
    setBannerKey('account-status', 'account.profileSaved', {}, 'ok');
    await loadProfile();
  });

  // Minecraft link
  $('btn-mc-verify')?.addEventListener('click', async () => {
    hideBanner('account-status');
    const mcInput = $('mc-username-input');
    const mcBtn = $('btn-mc-verify');
    const username = String(mcInput?.value || '').trim();
    if (!MC_USER_RE.test(username)) {
      setBannerKey('account-status', 'account.mcInvalid', {}, 'warn');
      return;
    }
    if (mcBtn) mcBtn.disabled = true;
    try {
      const resp = await fetch(`/api/minecraft-profile?username=${encodeURIComponent(username)}`);
      const payload = await resp.json();
      if (!resp.ok) {
        const err = new Error(payload.error || t('account.mcNotFound'));
        if (!payload.error) err.i18nKey = 'account.mcNotFound';
        throw err;
      }
      const { error } = await supabase
        .from('profiles')
        .update({
          minecraft_uuid: payload.uuid,
          minecraft_username: payload.username,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);
      if (error) throw error;
      setBannerKey('account-status', 'account.mcLinked', { username: payload.username }, 'ok');
      if (mcInput) mcInput.value = '';
      await loadProfile();
    } catch (err) {
      if (err && err.i18nKey) setBannerKey('account-status', err.i18nKey, {}, 'err');
      else if (err && err.message) setBanner('account-status', err.message, 'err');
      else setBannerKey('account-status', 'account.mcLinkErr', {}, 'err');
    } finally {
      if (mcBtn) mcBtn.disabled = false;
    }
  });

  $('btn-mc-unlink')?.addEventListener('click', async () => {
    hideBanner('account-status');
    const { error } = await supabase
      .from('profiles')
      .update({
        minecraft_uuid: null,
        minecraft_username: null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);
    if (error) {
      setBanner('account-status', error.message, 'err');
      return;
    }
    setBannerKey('account-status', 'account.mcUnlinked', {}, 'info');
    await loadProfile();
  });

  // Beta channel toggle
  $('toggle-beta-channel')?.addEventListener('change', async (ev) => {
    hideBanner('account-status');
    const enabled = Boolean(ev.target.checked);
    const { error } = await supabase
      .from('profiles')
      .update({
        beta_channel: enabled,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);
    if (error) {
      ev.target.checked = Boolean(currentProfile && currentProfile.beta_channel);
      setBanner('account-status', error.message, 'err');
      return;
    }
    setBannerKey('account-status', enabled ? 'account.betaEnabled' : 'account.betaDisabled', {}, 'ok');
    await loadProfile();
  });

  // Clear cloud sync
  $('btn-clear-sync')?.addEventListener('click', async () => {
    hideBanner('account-status');
    const { error } = await supabase.from('user_preferences_sync').delete().eq('user_id', user.id);
    if (error) {
      setBanner('account-status', error.message, 'err');
      return;
    }
    setBannerKey('account-status', 'account.syncCleared', {}, 'info');
    await loadSyncStatus();
  });

  // Sign out
  $('btn-sign-out')?.addEventListener('click', async () => {
    await supabase.auth.signOut();
    window.location.replace('/login');
  });

  // Self-service account deletion (Danger Zone)
  const deleteOpenBtn = $('btn-delete-account-open');
  const deleteModal = $('delete-account-modal');
  const deleteForm = $('form-delete-account');
  const deleteCancelBtn = $('btn-delete-account-cancel');
  const deleteMfaGroup = $('delete-mfa-group');
  const deleteMfaInput = $('delete-mfa-code');

  const closeDeleteModal = () => {
    deleteModal?.classList.add('hidden');
    if (deleteConfirmInput) deleteConfirmInput.value = '';
    if (deleteMfaInput) deleteMfaInput.value = '';
    if (deleteConfirmBtn) deleteConfirmBtn.disabled = true;
    hideBanner('delete-modal-status');
  };

  deleteOpenBtn?.addEventListener('click', async () => {
    hideBanner('account-status');
    hideBanner('delete-modal-status');
    if (deleteConfirmInput) deleteConfirmInput.value = '';
    if (deleteMfaInput) {
      deleteMfaInput.value = '';
      deleteMfaInput.required = false;
    }
    if (deleteConfirmBtn) deleteConfirmBtn.disabled = true;
    deleteMfaGroup?.classList.add('hidden');

    if (verifiedMfaFactorId) {
      try {
        const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
        if (!aal || aal.currentLevel !== 'aal2') {
          deleteMfaGroup?.classList.remove('hidden');
          if (deleteMfaInput) deleteMfaInput.required = true;
        }
      } catch {
        deleteMfaGroup?.classList.remove('hidden');
        if (deleteMfaInput) deleteMfaInput.required = true;
      }
    }

    deleteModal?.classList.remove('hidden');
    window.setTimeout(() => deleteConfirmInput?.focus(), 60);
  });

  deleteConfirmInput?.addEventListener('input', updateDeleteConfirmEnabled);

  deleteCancelBtn?.addEventListener('click', closeDeleteModal);
  deleteModal?.addEventListener('click', (ev) => {
    if (ev.target === deleteModal) closeDeleteModal();
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && deleteModal && !deleteModal.classList.contains('hidden')) {
      closeDeleteModal();
    }
  });

  deleteForm?.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    hideBanner('delete-modal-status');
    const keyword = t('account.deleteKeyword');
    if (String(deleteConfirmInput?.value || '').trim().toUpperCase() !== keyword.toUpperCase()) {
      setBannerKey('delete-modal-status', 'account.deleteKeywordErr', { keyword }, 'warn');
      return;
    }

    if (deleteConfirmBtn) deleteConfirmBtn.disabled = true;
    try {
      const mfaRequiredVisible = deleteMfaGroup && !deleteMfaGroup.classList.contains('hidden');
      if (mfaRequiredVisible) {
        const code = String(deleteMfaInput?.value || '').replace(/\s+/g, '');
        if (!/^\d{6}$/.test(code) || !verifiedMfaFactorId) {
          setBannerKey('delete-modal-status', 'account.deleteMfaInvalid', {}, 'warn');
          return;
        }
        const { error: mfaErr } = await supabase.auth.mfa.challengeAndVerify({
          factorId: verifiedMfaFactorId,
          code,
        });
        if (mfaErr) throw mfaErr;
      }

      const { error } = await supabase.rpc('delete_my_account');
      if (error) {
        if (String(error.message || '').includes('MFA_REQUIRED')) {
          deleteMfaGroup?.classList.remove('hidden');
          if (deleteMfaInput) deleteMfaInput.required = true;
          setBannerKey('delete-modal-status', 'account.deleteMfaRequired', {}, 'warn');
          window.setTimeout(() => deleteMfaInput?.focus(), 60);
          return;
        }
        throw error;
      }

      try {
        localStorage.removeItem(mfaDismissKey);
      } catch {
        // ignore
      }
      await supabase.auth.signOut({ scope: 'local' });
      window.location.replace('/login?deleted=1');
    } catch (err) {
      if (err && err.message) setBanner('delete-modal-status', err.message, 'err');
      else setBannerKey('delete-modal-status', 'account.deleteErr', {}, 'err');
    } finally {
      updateDeleteConfirmEnabled();
    }
  });
}

async function bootstrap() {
  const page = document.body?.dataset?.page;
  await ensureLocaleLoaded(currentLang);
  applyPortalTranslations(page);
  wireLanguagePicker(page);
  if (page === 'login') {
    await setupLoginPage();
  } else if (page === 'account') {
    await setupAccountPage();
  }
}

bootstrap();
