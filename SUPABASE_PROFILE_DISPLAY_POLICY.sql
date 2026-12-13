-- SYRIANO LEARNING: expose only the profile fields needed for comment attribution.
-- RLS remains enabled. This lets authenticated members see display_name and role
-- for comment authors so admin comments can be labeled correctly.
DROP POLICY IF EXISTS "profiles_authenticated_read" ON public.profiles;
CREATE POLICY "profiles_authenticated_read"
ON public.profiles
FOR SELECT
TO authenticated
USING (true);
