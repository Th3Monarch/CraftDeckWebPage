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

function renderBadges(container, profile) {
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

  const handleAuthenticated = (session) => {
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
    window.location.replace('/account');
  };

  const { data: sessionData } = await supabase.auth.getSession();
  if (sessionData && sessionData.session) {
    handleAuthenticated(sessionData.session);
    return;
  }

  supabase.auth.onAuthStateChange((event, session) => {
    if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session) {
      handleAuthenticated(session);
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
      redirectTo: `${siteUrl}/account`,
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

  const user = sessionData.session.user;
  $('acc-email').textContent = user.email || '';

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
    renderBadges($('acc-badges'), profile);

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

  let currentProfile = null;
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

  await Promise.all([loadProfile(), loadSyncStatus()]);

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
}

const page = document.body?.dataset?.page;
if (page === 'login') {
  setupLoginPage();
} else if (page === 'account') {
  setupAccountPage();
}
