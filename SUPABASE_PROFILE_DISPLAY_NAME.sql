-- مكتبة ديار: allow a signed-in user to update their own display name.
-- Run once in Supabase SQL Editor. This does not grant role updates.
-- The existing profiles_update_own_avatar row policy must remain enabled.

REVOKE UPDATE ON public.profiles FROM authenticated;
GRANT UPDATE (display_name, avatar_path) ON public.profiles TO authenticated;

-- Reassert the existing own-profile row restriction without broadening it.
DROP POLICY IF EXISTS "profiles_update_own_avatar" ON public.profiles;
CREATE POLICY "profiles_update_own_avatar"
ON public.profiles
FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());
