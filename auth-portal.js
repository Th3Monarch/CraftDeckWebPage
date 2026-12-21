// CraftDeck Web Auth & Account Portal (Supabase PKCE + Desktop Handoff + Mojang Link)
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm';

const DESKTOP_STATE_RE = /^[A-Za-z0-9_-]{16,128}$/;
const USERNAME_RE = /^[A-Za-z0-9_.-]{3,24}$/;
const MC_USER_RE = /^[A-Za-z0-9_]{3,16}$/;
const HANDOFF_STORAGE_KEY = 'craftdeck_desktop_handoff_v1';

let supabase = null;
let siteUrl = window.location.origin;

function $(id) {
  return document.getElementById(id);
}

function setBanner(elId, message, tone = 'info') {
  const el = $(elId);
  if (!el) return;
  el.textContent = message;
  el.className = `status-banner status-banner--${tone}`;
}

function hideBanner(elId) {
  const el = $(elId);
  if (!el) return;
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
    throw new Error(`No se pudo cargar la configuración (HTTP ${resp.status}).`);
  }
  const cfg = await resp.json();
  if (!cfg || !cfg.configured || !cfg.supabaseUrl || !cfg.supabasePublishableKey) {
    throw new Error('El sistema de cuentas aún está terminando su configuración.');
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
  container.textContent = '';
  const items = [];
  const roleMap = {
    staff: { label: 'Staff', cls: 'badge-chip--amber' },
    founder: { label: 'Fundador', cls: 'badge-chip--amber' },
    beta_tester: { label: 'Beta Tester', cls: 'badge-chip--emerald' },
    user: { label: 'Miembro', cls: '' },
  };
  const roleInfo = roleMap[profile.role] || roleMap.user;
  items.push(roleInfo);

  if (mfaEnabled) {
    items.push({ label: '2FA Activo', cls: 'badge-chip--emerald' });
  }
  if (profile.discord_id) {
    items.push({ label: 'Discord vinculado', cls: 'badge-chip--discord' });
  }
  if (profile.minecraft_uuid) {
    items.push({ label: 'Minecraft vinculado', cls: 'badge-chip--emerald' });
  }
  if (profile.beta_channel) {
    items.push({ label: 'Canal Beta', cls: 'badge-chip--emerald' });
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
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.get('deleted') === '1') {
      setBanner(
        'auth-status',
        'Tu Cuenta CraftDeck fue eliminada permanentemente. Puedes crear una nueva cuenta cuando quieras.',
        'info',
      );
      url.searchParams.delete('deleted');
      const nextSearch = url.searchParams.toString();
      window.history.replaceState({}, '', url.pathname + (nextSearch ? `?${nextSearch}` : '') + url.hash);
    }
  } catch {
    // ignore
  }

  const handoff = captureDesktopHandoffParams();
  if (handoff) {
    const banner = $('desktop-handoff-banner');
    if (banner) banner.classList.remove('hidden');
  }

  try {
    await initSupabase();
  } catch (err) {
    setBanner('auth-status', err.message, 'warn');
    for (const id of ['btn-oauth-google', 'btn-oauth-discord', 'btn-otp-submit', 'btn-pw-submit']) {
      const btn = $(id);
      if (btn) btn.disabled = true;
    }
    return;
  }

  let mfaChallengeActive = false;
  let handoffDispatched = false;
  let activeMfaFactorId = '';
  let justSignedUp = false;

  const loginPrimaryPanel = $('login-primary-panel');
  const mfaChallengeForm = $('form-mfa-challenge');
  const mfaLoginInput = $('mfa-login-code');
  const mfaLoginVerifyBtn = $('btn-mfa-login-verify');
  const mfaLoginCancelBtn = $('btn-mfa-login-cancel');

  const dispatchPostAuth = (session) => {
    if (handoffDispatched) return;
    handoffDispatched = true;
    const activeHandoff = captureDesktopHandoffParams();
    if (activeHandoff) {
      setBanner('auth-status', 'Sesión iniciada. Conectando con CraftDeck Desktop...', 'ok');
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
        const verified = factors && Array.isArray(factors.totp)
          ? factors.totp.find((f) => f.status === 'verified')
          : null;
        if (verified && verified.id) {
          mfaChallengeActive = true;
          activeMfaFactorId = verified.id;
          loginPrimaryPanel?.classList.add('hidden');
          mfaChallengeForm?.classList.remove('hidden');
          setBanner('auth-status', 'Tu cuenta tiene 2FA activo. Introduce el código de 6 dígitos de tu app autenticadora.', 'info');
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
      setBanner('auth-status', 'Introduce un código válido de 6 dígitos.', 'warn');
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
      setBanner('auth-status', err.message || 'Código 2FA inválido o expirado.', 'err');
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
      setBanner('auth-status', `Error iniciando sesión con ${provider}: ${error.message}`, 'err');
    }
  };

  $('btn-oauth-google')?.addEventListener('click', () => startOAuth('google'));
  $('btn-oauth-discord')?.addEventListener('click', () => startOAuth('discord'));

  // Tabs
  const tabBtns = Array.from(document.querySelectorAll('[data-auth-tab]'));
  const formOtp = $('form-otp');
  const formPw = $('form-password');
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-auth-tab');
      tabBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      formOtp?.classList.toggle('hidden', target !== 'otp');
      formPw?.classList.toggle('hidden', target !== 'password');
      hideBanner('auth-status');
    });
  });

  // OTP Flow
  let otpSent = false;
  let otpEmail = '';
  const otpCodeGroup = $('otp-code-group');
  const otpSubmit = $('btn-otp-submit');
  const otpReset = $('btn-otp-reset');
  const otpEmailInput = $('otp-email');
  const otpCodeInput = $('otp-code');

  otpReset?.addEventListener('click', () => {
    otpSent = false;
    otpEmail = '';
    otpCodeGroup?.classList.add('hidden');
    otpReset.classList.add('hidden');
    if (otpEmailInput) otpEmailInput.disabled = false;
    if (otpCodeInput) otpCodeInput.value = '';
    if (otpSubmit) otpSubmit.textContent = 'Enviar código';
    hideBanner('auth-status');
  });

  formOtp?.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    hideBanner('auth-status');
    const email = String(otpEmailInput?.value || '').trim();
    if (!email) return;

    if (otpSubmit) otpSubmit.disabled = true;
    try {
      if (!otpSent) {
        const { error } = await supabase.auth.signInWithOtp({
          email,
          options: { emailRedirectTo: redirectTarget },
        });
        if (error) throw error;
        otpSent = true;
        otpEmail = email;
        if (otpEmailInput) otpEmailInput.disabled = true;
        otpCodeGroup?.classList.remove('hidden');
        otpReset?.classList.remove('hidden');
        if (otpSubmit) otpSubmit.textContent = 'Verificar código';
        setBanner('auth-status', `Enviamos un código de verificación y enlace mágico a ${email}.`, 'ok');
      } else {
        const token = String(otpCodeInput?.value || '').trim();
        if (!token) {
          setBanner('auth-status', 'Ingresa el código recibido por correo.', 'warn');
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
      setBanner('auth-status', err.message || 'No se pudo completar el acceso.', 'err');
    } finally {
      if (otpSubmit) otpSubmit.disabled = false;
    }
  });

  // Password Flow
  let signupMode = false;
  const pwSubmit = $('btn-pw-submit');
  const pwModeBtn = $('btn-pw-mode');
  const pwForgotBtn = $('btn-pw-forgot');
  const pwEmailInput = $('pw-email');
  const pwPassInput = $('pw-password');

  pwModeBtn?.addEventListener('click', () => {
    signupMode = !signupMode;
    if (pwSubmit) pwSubmit.textContent = signupMode ? 'Crear cuenta' : 'Iniciar sesión';
    pwModeBtn.textContent = signupMode ? 'Ya tengo cuenta' : 'Crear cuenta nueva';
    if (pwPassInput) pwPassInput.setAttribute('autocomplete', signupMode ? 'new-password' : 'current-password');
    hideBanner('auth-status');
  });

  pwForgotBtn?.addEventListener('click', async () => {
    const email = String(pwEmailInput?.value || '').trim();
    if (!email) {
      setBanner('auth-status', 'Escribe tu correo electrónico primero.', 'warn');
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${siteUrl}/account?recovery=1`,
    });
    if (error) {
      setBanner('auth-status', error.message, 'err');
    } else {
      setBanner('auth-status', `Enviamos un enlace de recuperación a ${email}.`, 'ok');
    }
  });

  formPw?.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    hideBanner('auth-status');
    const email = String(pwEmailInput?.value || '').trim();
    const password = String(pwPassInput?.value || '');
    if (!email || !password) return;

    if (pwSubmit) pwSubmit.disabled = true;
    try {
      if (signupMode) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: redirectTarget },
        });
        if (error) throw error;
        if (data && data.session) {
          justSignedUp = true;
          handleAuthenticated(data.session);
        } else {
          setBanner('auth-status', 'Cuenta creada. Revisa tu correo para confirmarla e iniciar sesión.', 'ok');
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (data && data.session) handleAuthenticated(data.session);
      }
    } catch (err) {
      setBanner('auth-status', err.message || 'Credenciales inválidas.', 'err');
    } finally {
      if (pwSubmit) pwSubmit.disabled = false;
    }
  });
}

async function setupAccountPage() {
  try {
    await initSupabase();
  } catch (err) {
    setBanner('account-status', err.message, 'warn');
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

  const renderProfile = (profile) => {
    const fallbackName = user.email ? user.email.split('@')[0] : 'Jugador';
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
    $('acc-plan-chip').textContent = `Plan ${String(profile.plan || 'free').toUpperCase()}`;
    $('acc-quota-chip').textContent = `IA: ${String(profile.ai_quota_tier || 'standard')}`;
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

  const loadProfile = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, username, display_name, avatar_url, minecraft_uuid, minecraft_username, discord_id, discord_username, role, badges, plan, ai_quota_tier, beta_channel')
      .eq('id', user.id)
      .single();
    if (error) {
      setBanner('account-status', `Error cargando perfil: ${error.message}`, 'err');
      return;
    }
    currentProfile = data;
    renderProfile(data);
  };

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
      const verified = factors && Array.isArray(factors.totp)
        ? factors.totp.find((f) => f.status === 'verified')
        : null;
      verifiedMfaFactorId = verified ? verified.id : '';

      if (verifiedMfaFactorId) {
        if (mfaStatusChip) {
          mfaStatusChip.textContent = 'Activa';
          mfaStatusChip.className = 'badge-chip badge-chip--emerald';
        }
        if (mfaStatusText) mfaStatusText.textContent = 'Tu cuenta está protegida con Google Authenticator.';
        mfaStartBtn?.classList.add('hidden');
        mfaEnrollPanel?.classList.add('hidden');
        mfaActivePanel?.classList.remove('hidden');
        mfaDisableStepupForm?.classList.add('hidden');
        mfaDisableBtn?.classList.remove('hidden');
        mfaWelcomeModal?.classList.add('hidden');
      } else {
        if (mfaStatusChip) {
          mfaStatusChip.textContent = 'Desactivada';
          mfaStatusChip.className = 'badge-chip';
        }
        if (mfaStatusText) mfaStatusText.textContent = 'Añade una capa extra gratis con códigos de 6 dígitos.';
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
      if (currentProfile) renderBadges($('acc-badges'), currentProfile, Boolean(verifiedMfaFactorId));
    } catch {
      if (mfaStatusText) mfaStatusText.textContent = 'No se pudo comprobar el estado de 2FA.';
    }
  };

  mfaStartBtn?.addEventListener('click', async () => {
    hideBanner('account-status');
    mfaStartBtn.disabled = true;
    try {
      const { data: existing } = await supabase.auth.mfa.listFactors();
      const unverified = existing && Array.isArray(existing.totp)
        ? existing.totp.filter((f) => f.status === 'unverified')
        : [];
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
        throw new Error('Supabase no devolvió los datos TOTP esperados.');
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
      setBanner('account-status', 'Escanea el código QR con Google Authenticator e ingresa el código de 6 dígitos.', 'info');
      window.setTimeout(() => mfaEnrollCodeInput?.focus(), 60);
    } catch (err) {
      setBanner('account-status', err.message || 'No se pudo iniciar la configuración de 2FA.', 'err');
    } finally {
      mfaStartBtn.disabled = false;
    }
  });

  mfaCopyBtn?.addEventListener('click', async () => {
    const secret = String(mfaSecretCode?.textContent || '').trim();
    if (!secret) return;
    try {
      await navigator.clipboard.writeText(secret);
      setBanner('account-status', 'Clave secreta copiada al portapapeles.', 'ok');
    } catch {
      setBanner('account-status', 'Copia manualmente la clave secreta.', 'warn');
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
      setBanner('account-status', 'Introduce un código válido de 6 dígitos.', 'warn');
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
      setBanner('account-status', '¡2FA con Google Authenticator activado correctamente!', 'ok');
      await loadMfaStatus();
    } catch (err) {
      setBanner('account-status', err.message || 'Código inválido. Verifica la hora de tu teléfono y reintenta.', 'err');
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
        setBanner('account-status', '2FA desactivado para tu cuenta.', 'info');
        await loadMfaStatus();
        return;
      }
      mfaDisableBtn.classList.add('hidden');
      mfaDisableStepupForm?.classList.remove('hidden');
      window.setTimeout(() => mfaDisableCodeInput?.focus(), 60);
    } catch (err) {
      setBanner('account-status', err.message || 'No se pudo desactivar 2FA.', 'err');
    }
  });

  mfaDisableStepupForm?.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    hideBanner('account-status');
    const code = String(mfaDisableCodeInput?.value || '').replace(/\s+/g, '');
    if (!/^\d{6}$/.test(code) || !verifiedMfaFactorId) {
      setBanner('account-status', 'Introduce un código válido de 6 dígitos.', 'warn');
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
      setBanner('account-status', '2FA desactivado para tu cuenta.', 'info');
      await loadMfaStatus();
    } catch (err) {
      setBanner('account-status', err.message || 'Código 2FA inválido.', 'err');
    }
  });

  const loadSyncStatus = async () => {
    const { data, error } = await supabase
      .from('user_preferences_sync')
      .select('schema_version, updated_at')
      .eq('user_id', user.id)
      .maybeSingle();
    const statusEl = $('sync-status-text');
    const clearBtn = $('btn-clear-sync');
    if (error) {
      statusEl.textContent = 'No se pudo consultar el estado de sincronización.';
      clearBtn?.classList.add('hidden');
      return;
    }
    if (!data) {
      statusEl.textContent = 'Aún no hay preferencias sincronizadas desde CraftDeck Desktop.';
      clearBtn?.classList.add('hidden');
      return;
    }
    const when = new Date(data.updated_at).toLocaleString('es-ES');
    statusEl.textContent = `Última sincronización: ${when} (esquema v${data.schema_version}).`;
    clearBtn?.classList.remove('hidden');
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
    setBanner('account-status', 'Enlace de recuperación verificado. Elige tu nueva contraseña abajo.', 'info');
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
      setBanner('account-status', 'La nueva contraseña debe tener al menos 8 caracteres.', 'warn');
      return;
    }
    if (newPw !== confirmPw) {
      setBanner('account-status', 'Las contraseñas no coinciden.', 'warn');
      return;
    }
    if (pwSaveBtn) pwSaveBtn.disabled = true;
    try {
      const { error } = await supabase.auth.updateUser({ password: newPw });
      if (error) throw error;
      if (pwNewInput) pwNewInput.value = '';
      if (pwConfirmInput) pwConfirmInput.value = '';
      recoveryMode = false;
      setBanner('account-status', 'Contraseña actualizada correctamente.', 'ok');
    } catch (err) {
      setBanner('account-status', err.message || 'No se pudo actualizar la contraseña.', 'err');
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
      setBanner('account-status', 'El usuario debe tener entre 3 y 24 caracteres válidos.', 'warn');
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
    setBanner('account-status', 'Perfil actualizado correctamente.', 'ok');
    await loadProfile();
  });

  // Minecraft link
  $('btn-mc-verify')?.addEventListener('click', async () => {
    hideBanner('account-status');
    const mcInput = $('mc-username-input');
    const mcBtn = $('btn-mc-verify');
    const username = String(mcInput?.value || '').trim();
    if (!MC_USER_RE.test(username)) {
      setBanner('account-status', 'Escribe un nombre válido de Minecraft (3-16 caracteres).', 'warn');
      return;
    }
    if (mcBtn) mcBtn.disabled = true;
    try {
      const resp = await fetch(`/api/minecraft-profile?username=${encodeURIComponent(username)}`);
      const payload = await resp.json();
      if (!resp.ok) {
        throw new Error(payload.error || 'No se encontró ese jugador.');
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
      setBanner('account-status', `Cuenta de Minecraft vinculada: ${payload.username}.`, 'ok');
      if (mcInput) mcInput.value = '';
      await loadProfile();
    } catch (err) {
      setBanner('account-status', err.message || 'No se pudo vincular Minecraft.', 'err');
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
    setBanner('account-status', 'Cuenta de Minecraft desvinculada.', 'info');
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
    setBanner(
      'account-status',
      enabled ? 'Canal Beta activado para tu cuenta.' : 'Cambiaste de vuelta al canal Estable.',
      'ok',
    );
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
    setBanner('account-status', 'Datos sincronizados eliminados de la nube.', 'info');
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
  const deleteConfirmInput = $('delete-confirm-input');
  const deleteConfirmBtn = $('btn-delete-account-confirm');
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

  deleteConfirmInput?.addEventListener('input', () => {
    const ok = String(deleteConfirmInput.value || '').trim().toUpperCase() === 'ELIMINAR';
    if (deleteConfirmBtn) deleteConfirmBtn.disabled = !ok;
  });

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
    if (String(deleteConfirmInput?.value || '').trim().toUpperCase() !== 'ELIMINAR') {
      setBanner('delete-modal-status', 'Escribe exactamente ELIMINAR para confirmar.', 'warn');
      return;
    }

    if (deleteConfirmBtn) deleteConfirmBtn.disabled = true;
    try {
      const mfaRequiredVisible = deleteMfaGroup && !deleteMfaGroup.classList.contains('hidden');
      if (mfaRequiredVisible) {
        const code = String(deleteMfaInput?.value || '').replace(/\s+/g, '');
        if (!/^\d{6}$/.test(code) || !verifiedMfaFactorId) {
          setBanner('delete-modal-status', 'Introduce un código 2FA válido de 6 dígitos.', 'warn');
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
          setBanner('delete-modal-status', 'Confirma con tu código 2FA de 6 dígitos para eliminar la cuenta.', 'warn');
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
      setBanner('delete-modal-status', err.message || 'No se pudo eliminar la cuenta.', 'err');
    } finally {
      const ok = String(deleteConfirmInput?.value || '').trim().toUpperCase() === 'ELIMINAR';
      if (deleteConfirmBtn) deleteConfirmBtn.disabled = !ok;
    }
  });
}

const page = document.body?.dataset?.page;
if (page === 'login') {
  setupLoginPage();
} else if (page === 'account') {
  setupAccountPage();
}
