-- OsogboRent scale and moderation migration. Run in Supabase SQL editor.
-- Pooling: app uses Supabase PostgREST over HTTPS, which pools server side.
-- For direct Postgres tools use the Supabase transaction pooler, never many
-- direct connections from serverless functions.
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX IF NOT EXISTS idx_props_live_feed ON public.properties(is_available, is_featured DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_props_live_filter ON public.properties(is_available, area, type, purpose, price);
CREATE INDEX IF NOT EXISTS idx_props_agent_created ON public.properties(agent_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_props_title_trgm ON public.properties USING gin (title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_props_desc_trgm ON public.properties USING gin (description gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_props_area_trgm ON public.properties USING gin (area gin_trgm_ops);
ALTER TABLE public.properties ADD COLUMN IF NOT EXISTS moderation_status TEXT NOT NULL DEFAULT 'approved' CHECK (moderation_status IN ('approved','pending','rejected'));
CREATE INDEX IF NOT EXISTS idx_props_moderation ON public.properties(moderation_status, created_at DESC);
CREATE TABLE IF NOT EXISTS public.listing_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID REFERENCES public.properties(id) ON DELETE CASCADE,
  reporter_contact TEXT,
  reason TEXT NOT NULL,
  evidence TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','reviewed','actioned','dismissed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE public.listing_reports ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public report listing" ON public.listing_reports;
CREATE POLICY "Public report listing" ON public.listing_reports FOR INSERT WITH CHECK (char_length(reason) BETWEEN 5 AND 1000);
DROP POLICY IF EXISTS "Admin read reports" ON public.listing_reports;
CREATE POLICY "Admin read reports" ON public.listing_reports FOR SELECT USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));
DROP POLICY IF EXISTS "Admin update reports" ON public.listing_reports;
CREATE POLICY "Admin update reports" ON public.listing_reports FOR UPDATE USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));
-- Moderation queue: flagged or reported listings are set pending by admin;
-- public select policy should then require moderation_status = 'approved'.
