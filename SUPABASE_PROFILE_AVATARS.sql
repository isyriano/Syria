-- SYRIANO LEARNING: secure profile avatar support
-- Run once in Supabase SQL Editor using the postgres role.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS avatar_path text;

-- Authenticated members need to read public profile display fields for comments.
DROP POLICY IF EXISTS "profiles_authenticated_read" ON public.profiles;
CREATE POLICY "profiles_authenticated_read"
ON public.profiles FOR SELECT TO authenticated USING (true);
GRANT SELECT ON public.profiles TO authenticated;

-- Private bucket: authenticated users can view avatars, but may write only
-- inside their own UUID folder. Images are delivered through signed URLs.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('profile-avatars', 'profile-avatars', false, 5242880,
        ARRAY['image/jpeg','image/png','image/webp','image/gif'])
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg','image/png','image/webp','image/gif'];

DROP POLICY IF EXISTS "profile_avatars_authenticated_read" ON storage.objects;
CREATE POLICY "profile_avatars_authenticated_read"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'profile-avatars');

DROP POLICY IF EXISTS "profile_avatars_insert_own" ON storage.objects;
CREATE POLICY "profile_avatars_insert_own"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'profile-avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "profile_avatars_update_own" ON storage.objects;
CREATE POLICY "profile_avatars_update_own"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'profile-avatars' AND (storage.foldername(name))[1] = auth.uid()::text)
WITH CHECK (bucket_id = 'profile-avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "profile_avatars_delete_own" ON storage.objects;
CREATE POLICY "profile_avatars_delete_own"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'profile-avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

-- Allow users to update ONLY avatar_path on their own profile row.
-- This prevents a user from changing their role through the profile editor.
REVOKE UPDATE ON public.profiles FROM authenticated;
GRANT UPDATE (avatar_path) ON public.profiles TO authenticated;

DROP POLICY IF EXISTS "profiles_update_own_avatar" ON public.profiles;
CREATE POLICY "profiles_update_own_avatar"
ON public.profiles FOR UPDATE TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());
