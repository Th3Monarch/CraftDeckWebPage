# Supabase SQL Migrations & Hardening — CraftDeck Web V5

El esquema vivo de Supabase **no** reside en este repositorio. Estas migraciones son **no destructivas e idempotentes** y están listas para revisarse y ejecutarse manualmente en **Supabase Dashboard → SQL Editor**.

## Archivos incluidos

1. [`20261223_01_hardening_rls_and_delete_account.sql`](migrations/20261223_01_hardening_rls_and_delete_account.sql)
   - Activa RLS en `profiles`, `user_preferences_sync`, `download_events` y `release_counters` (protegido con `to_regclass()`).
   - Añade trigger `guard_profile_privileged_columns()` que bloquea desde sesiones cliente cualquier modificación a `id`, `role`, `plan`, `ai_quota_tier`, `badges` o `created_at` (solo `service_role` puede cambiarlos).
   - Endurece `public.delete_my_account()` (`SECURITY DEFINER`, `SET search_path = ''`, verificación estricta de `auth.uid()`, revocado de `PUBLIC` y concedido solo a `authenticated`).

2. [`20261223_02_persistent_rate_limits.sql`](migrations/20261223_02_persistent_rate_limits.sql)
   - Crea `public.api_rate_limits` (RLS activado, sin acceso para `anon`/`authenticated`).
   - Crea `public.consume_rate_limit(p_bucket, p_window_seconds, p_max_hits)` atómica y exclusiva de `service_role`.
   - Permite que `/api/ai`, `/api/cf`, `/api/gdrive-token`, `/api/minecraft-profile` y `/api/updates` compartan cuotas globales persistentes entre todas las instancias de Vercel.

## Variables de entorno en Vercel (Production)

| Variable | Uso | Obligatoria |
| --- | --- | --- |
| `SUPABASE_URL` | URL del proyecto Supabase | Sí |
| `SUPABASE_PUBLISHABLE_KEY` (o `SUPABASE_ANON_KEY`) | Clave pública cliente | Sí |
| `SUPABASE_SERVICE_ROLE_KEY` | **Solo servidor** — habilita rate limiting persistente via RPC | Recomendada |
| `CLOUDFLARE_ACCOUNT_ID` | Proxy `/api/ai` | Para IA |
| `CLOUDFLARE_API_TOKEN` | Proxy `/api/ai` | Para IA |
| `CURSEFORGE_API_KEY` | Proxy `/api/cf` | Para CurseForge |
| `GDRIVE_CLIENT_ID` | OAuth `/api/gdrive-token` + `/api/auth-config` | Para Google Drive |
| `GDRIVE_CLIENT_SECRET` | **Solo servidor** — intercambio PKCE `/api/gdrive-token` | Para Google Drive |
| `GITHUB_TOKEN` | Evita rate limit de GitHub API en `/api/updates` | Opcional |

> **Nunca** expongas `SUPABASE_SERVICE_ROLE_KEY`, `CLOUDFLARE_API_TOKEN`, `CURSEFORGE_API_KEY` ni `GDRIVE_CLIENT_SECRET` en el frontend o en `api/auth-config.js`.

## Verificación posterior en SQL Editor

```sql
-- Confirmar RLS activo
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('profiles', 'user_preferences_sync', 'download_events', 'release_counters', 'api_rate_limits');

-- Confirmar políticas
SELECT tablename, policyname, cmd, roles
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
```

Antes de aplicar la migración 01, verifica también si existen políticas previas con otros nombres (`DROP POLICY` manual si hubiera políticas permisivas antiguas como `USING (true)` en `profiles` o `user_preferences_sync`).
