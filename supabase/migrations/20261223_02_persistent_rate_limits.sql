-- =============================================================================
-- CraftDeck Web V5 — Migration 02: Atomic Distributed API Rate Limiting
-- Called exclusively by Vercel serverless functions via SUPABASE_SERVICE_ROLE_KEY.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.api_rate_limits (
  bucket text PRIMARY KEY,
  hits integer NOT NULL DEFAULT 1,
  reset_at timestamptz NOT NULL
);

ALTER TABLE public.api_rate_limits ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.api_rate_limits FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.consume_rate_limit(
  p_bucket text,
  p_window_seconds integer,
  p_max_hits integer
)
RETURNS TABLE(allowed boolean, remaining integer, retry_after integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_now timestamptz := now();
  v_window interval := make_interval(secs => greatest(1, p_window_seconds));
  v_max integer := greatest(1, p_max_hits);
  v_hits integer;
  v_reset timestamptz;
BEGIN
  IF p_bucket IS NULL OR length(trim(p_bucket)) = 0 THEN
    RAISE EXCEPTION 'Invalid rate limit bucket' USING ERRCODE = 'invalid_parameter_value';
  END IF;

  INSERT INTO public.api_rate_limits AS rl (bucket, hits, reset_at)
  VALUES (left(trim(p_bucket), 180), 1, v_now + v_window)
  ON CONFLICT (bucket) DO UPDATE
  SET
    hits = CASE WHEN rl.reset_at <= v_now THEN 1 ELSE rl.hits + 1 END,
    reset_at = CASE WHEN rl.reset_at <= v_now THEN v_now + v_window ELSE rl.reset_at END
  RETURNING rl.hits, rl.reset_at INTO v_hits, v_reset;

  -- Opportunistic bounded cleanup (~1% of calls)
  IF random() < 0.01 THEN
    DELETE FROM public.api_rate_limits
    WHERE reset_at < v_now - interval '1 hour';
  END IF;

  IF v_hits > v_max THEN
    RETURN QUERY SELECT
      false,
      0,
      greatest(1, ceil(extract(epoch FROM (v_reset - v_now)))::integer);
  ELSE
    RETURN QUERY SELECT
      true,
      greatest(0, v_max - v_hits),
      0;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_rate_limit(text, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_rate_limit(text, integer, integer) TO service_role;
