-- =============================================================================
-- CraftDeck Web V5 — Migration 01: RLS Hardening & delete_my_account()
-- Non-destructive & idempotent: guards optional tables with to_regclass().
-- Review thoroughly against your live Supabase schema before executing.
-- Do NOT run automatically without inspecting existing policies and triggers.
-- =============================================================================

-- 1. Guard privileged profile columns against client-side privilege escalation
CREATE OR REPLACE FUNCTION public.guard_profile_privileged_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF coalesce(auth.role(), '') <> 'service_role' THEN
    IF NEW.id IS DISTINCT FROM OLD.id THEN
      RAISE EXCEPTION 'Cannot modify profile id' USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF to_jsonb(NEW) -> 'role' IS DISTINCT FROM to_jsonb(OLD) -> 'role' THEN
      RAISE EXCEPTION 'Cannot modify role from client session' USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF to_jsonb(NEW) -> 'plan' IS DISTINCT FROM to_jsonb(OLD) -> 'plan' THEN
      RAISE EXCEPTION 'Cannot modify plan from client session' USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF to_jsonb(NEW) -> 'ai_quota_tier' IS DISTINCT FROM to_jsonb(OLD) -> 'ai_quota_tier' THEN
      RAISE EXCEPTION 'Cannot modify ai_quota_tier from client session' USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF to_jsonb(NEW) -> 'badges' IS DISTINCT FROM to_jsonb(OLD) -> 'badges' THEN
      RAISE EXCEPTION 'Cannot modify badges from client session' USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF to_jsonb(NEW) -> 'created_at' IS DISTINCT FROM to_jsonb(OLD) -> 'created_at' THEN
      RAISE EXCEPTION 'Cannot modify created_at from client session' USING ERRCODE = 'insufficient_privilege';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

-- 2. public.profiles RLS & trigger
DO $$
BEGIN
  IF to_regclass('public.profiles') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY';

    EXECUTE 'DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles';
    EXECUTE 'CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id)';

    EXECUTE 'DROP POLICY IF EXISTS "profiles_insert_own_safe" ON public.profiles';
    EXECUTE $p$
      CREATE POLICY "profiles_insert_own_safe" ON public.profiles
        FOR INSERT TO authenticated
        WITH CHECK (
          auth.uid() = id
          AND coalesce(role, 'user') = 'user'
          AND coalesce(plan, 'free') = 'free'
          AND coalesce(ai_quota_tier, 'standard') = 'standard'
        )
    $p$;

    EXECUTE 'DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles';
    EXECUTE 'CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id)';

    EXECUTE 'DROP TRIGGER IF EXISTS trg_guard_profile_privileged_columns ON public.profiles';
    EXECUTE 'CREATE TRIGGER trg_guard_profile_privileged_columns BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.guard_profile_privileged_columns()';
  END IF;
END
$$;

-- 3. public.user_preferences_sync RLS
DO $$
BEGIN
  IF to_regclass('public.user_preferences_sync') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE public.user_preferences_sync ENABLE ROW LEVEL SECURITY';

    EXECUTE 'DROP POLICY IF EXISTS "prefs_sync_select_own" ON public.user_preferences_sync';
    EXECUTE 'CREATE POLICY "prefs_sync_select_own" ON public.user_preferences_sync FOR SELECT TO authenticated USING (auth.uid() = user_id)';

    EXECUTE 'DROP POLICY IF EXISTS "prefs_sync_insert_own" ON public.user_preferences_sync';
    EXECUTE 'CREATE POLICY "prefs_sync_insert_own" ON public.user_preferences_sync FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id)';

    EXECUTE 'DROP POLICY IF EXISTS "prefs_sync_update_own" ON public.user_preferences_sync';
    EXECUTE 'CREATE POLICY "prefs_sync_update_own" ON public.user_preferences_sync FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id)';

    EXECUTE 'DROP POLICY IF EXISTS "prefs_sync_delete_own" ON public.user_preferences_sync';
    EXECUTE 'CREATE POLICY "prefs_sync_delete_own" ON public.user_preferences_sync FOR DELETE TO authenticated USING (auth.uid() = user_id)';
  END IF;
END
$$;

-- 4. public.download_events RLS (append-only anonymous/authenticated telemetry)
DO $$
BEGIN
  IF to_regclass('public.download_events') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE public.download_events ENABLE ROW LEVEL SECURITY';

    EXECUTE 'DROP POLICY IF EXISTS "download_events_insert_valid" ON public.download_events';
    EXECUTE $p$
      CREATE POLICY "download_events_insert_valid" ON public.download_events
        FOR INSERT TO anon, authenticated
        WITH CHECK (
          length(version) BETWEEN 1 AND 32
          AND channel IN ('stable', 'beta')
        )
    $p$;
    -- Intentionally no SELECT / UPDATE / DELETE policies for anon or authenticated.
  END IF;
END
$$;

-- 5. public.release_counters RLS (read-only public counters)
DO $$
BEGIN
  IF to_regclass('public.release_counters') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE public.release_counters ENABLE ROW LEVEL SECURITY';

    EXECUTE 'DROP POLICY IF EXISTS "release_counters_read_public" ON public.release_counters';
    EXECUTE 'CREATE POLICY "release_counters_read_public" ON public.release_counters FOR SELECT TO anon, authenticated USING (true)';
  END IF;
END
$$;

-- 6. Hardened delete_my_account() SECURITY DEFINER RPC
CREATE OR REPLACE FUNCTION public.delete_my_account()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF to_regclass('public.user_preferences_sync') IS NOT NULL THEN
    DELETE FROM public.user_preferences_sync WHERE user_id = v_uid;
  END IF;

  IF to_regclass('public.profiles') IS NOT NULL THEN
    DELETE FROM public.profiles WHERE id = v_uid;
  END IF;

  DELETE FROM auth.users WHERE id = v_uid;
END;
$$;

REVOKE ALL ON FUNCTION public.delete_my_account() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.delete_my_account() TO authenticated;
