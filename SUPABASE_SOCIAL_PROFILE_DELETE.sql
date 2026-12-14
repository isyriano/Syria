-- SYRIANO: social interactions, public profiles, and safe account deletion.
-- REVIEW BEFORE RUNNING. This file is NOT applied automatically.

-- 1) Lessons are site-owned. Keep created_by as optional historical metadata only.
ALTER TABLE public.lessons ALTER COLUMN created_by DROP NOT NULL;
DO $$ DECLARE c record; BEGIN
  FOR c IN SELECT conname FROM pg_constraint
    WHERE conrelid='public.lessons'::regclass AND contype='f'
      AND conkey = ARRAY[(SELECT attnum FROM pg_attribute WHERE attrelid='public.lessons'::regclass AND attname='created_by')]::smallint[]
  LOOP EXECUTE format('ALTER TABLE public.lessons DROP CONSTRAINT %I', c.conname); END LOOP;
END $$;
ALTER TABLE public.lessons ADD CONSTRAINT lessons_created_by_fkey
  FOREIGN KEY (created_by) REFERENCES public.profiles(id) ON DELETE SET NULL;

-- Preserve lesson comments when an account is deleted, while anonymizing the author.
ALTER TABLE public.comments ALTER COLUMN user_id DROP NOT NULL;
DO $$ DECLARE c record; BEGIN
  FOR c IN SELECT conname FROM pg_constraint
    WHERE conrelid='public.comments'::regclass AND contype='f'
      AND conkey = ARRAY[(SELECT attnum FROM pg_attribute WHERE attrelid='public.comments'::regclass AND attname='user_id')]::smallint[]
  LOOP EXECUTE format('ALTER TABLE public.comments DROP CONSTRAINT %I', c.conname); END LOOP;
END $$;
ALTER TABLE public.comments ADD CONSTRAINT comments_user_id_fkey
  FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE SET NULL;

-- 2) Public profile fields.
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS bio text NOT NULL DEFAULT '';

ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_bio_length_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_bio_length_check CHECK (char_length(bio) <= 240);

-- Self-service profile fields and role-scoped admin editing are defined below.
DROP POLICY IF EXISTS profiles_update_own_bio ON public.profiles;
GRANT UPDATE (display_name, avatar_path, bio) ON public.profiles TO authenticated;
-- Remove the old broad admin update policies and replace them with role-aware rules.
DROP POLICY IF EXISTS profiles_admin_update ON public.profiles;
DROP POLICY IF EXISTS profiles_admin_update_member_fields ON public.profiles;
DROP POLICY IF EXISTS profiles_update_own_avatar ON public.profiles;
DROP POLICY IF EXISTS profiles_update_own_profile_fields ON public.profiles;
CREATE POLICY profiles_update_own_profile_fields ON public.profiles
FOR UPDATE TO authenticated USING (id = (SELECT auth.uid()))
WITH CHECK (id = (SELECT auth.uid()));
CREATE OR REPLACE FUNCTION public.is_owner()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
 SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id=(SELECT auth.uid()) AND role='owner');
$$;
REVOKE ALL ON FUNCTION public.is_owner() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_owner() TO authenticated;
CREATE POLICY profiles_admin_update_scoped ON public.profiles
FOR UPDATE TO authenticated
USING (
  public.is_admin() AND id <> '69c31ed0-13ee-4d82-a807-b3633992d11f'::uuid
  AND (public.is_owner() OR role='user')
)
WITH CHECK (
  public.is_admin() AND id <> '69c31ed0-13ee-4d82-a807-b3633992d11f'::uuid
  AND (public.is_owner() OR role='user')
);

-- 3) One reaction per user and lesson. A user can like, dislike, or clear their vote.
CREATE TABLE IF NOT EXISTS public.lesson_reactions (
  lesson_id uuid NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reaction text NOT NULL CHECK (reaction IN ('like','dislike')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (lesson_id, user_id)
);
ALTER TABLE public.lesson_reactions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS lesson_reactions_read ON public.lesson_reactions;
CREATE POLICY lesson_reactions_read ON public.lesson_reactions FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS lesson_reactions_insert_own ON public.lesson_reactions;
CREATE POLICY lesson_reactions_insert_own ON public.lesson_reactions FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS lesson_reactions_update_own ON public.lesson_reactions;
CREATE POLICY lesson_reactions_update_own ON public.lesson_reactions FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS lesson_reactions_delete_own ON public.lesson_reactions;
CREATE POLICY lesson_reactions_delete_own ON public.lesson_reactions FOR DELETE TO authenticated USING (user_id = (SELECT auth.uid()));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lesson_reactions TO authenticated;
CREATE INDEX IF NOT EXISTS lesson_reactions_lesson_idx ON public.lesson_reactions(lesson_id);

-- 4) Favorites sync across devices and are visible on public member profiles.
CREATE TABLE IF NOT EXISTS public.lesson_favorites (
  lesson_id uuid NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (lesson_id, user_id)
);
ALTER TABLE public.lesson_favorites ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS lesson_favorites_select_own ON public.lesson_favorites;
CREATE POLICY lesson_favorites_select_own ON public.lesson_favorites FOR SELECT TO authenticated USING (true); -- Favorites are intentionally visible on public member profiles.
DROP POLICY IF EXISTS lesson_favorites_insert_own ON public.lesson_favorites;
CREATE POLICY lesson_favorites_insert_own ON public.lesson_favorites FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS lesson_favorites_delete_own ON public.lesson_favorites;
CREATE POLICY lesson_favorites_delete_own ON public.lesson_favorites FOR DELETE TO authenticated USING (user_id = (SELECT auth.uid()));
GRANT SELECT, INSERT, DELETE ON public.lesson_favorites TO authenticated;
CREATE INDEX IF NOT EXISTS lesson_favorites_user_idx ON public.lesson_favorites(user_id, created_at DESC);

-- 5) Aggregate counts without exposing who reacted.
CREATE OR REPLACE FUNCTION public.lesson_social_summary(target_lesson_id uuid)
RETURNS TABLE(likes bigint, dislikes bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT count(*) FILTER (WHERE reaction='like'), count(*) FILTER (WHERE reaction='dislike')
  FROM public.lesson_reactions WHERE lesson_id = target_lesson_id
    AND EXISTS (SELECT 1 FROM public.lessons l WHERE l.id=target_lesson_id AND (l.status='published' OR public.is_admin()));
$$;
REVOKE ALL ON FUNCTION public.lesson_social_summary(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.lesson_social_summary(uuid) TO authenticated;

-- 6) Public profile view (no email, auth metadata, or credentials).
CREATE OR REPLACE FUNCTION public.get_public_profile(target_user_id uuid)
RETURNS TABLE(id uuid, display_name text, avatar_path text, bio text, role text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
 SELECT p.id, p.display_name, p.avatar_path, p.bio, p.role
 FROM public.profiles p WHERE p.id = target_user_id;
$$;
REVOKE ALL ON FUNCTION public.get_public_profile(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_public_profile(uuid) TO authenticated;

-- Admin directory includes public bio only; never returns email or authentication data.
DROP FUNCTION IF EXISTS public.admin_list_members();
CREATE FUNCTION public.admin_list_members()
RETURNS TABLE(id uuid, display_name text, role text, avatar_path text, bio text, created_at timestamptz, last_seen_at timestamptz)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
 IF NOT public.is_admin() THEN RAISE EXCEPTION 'Admin access required'; END IF;
 RETURN QUERY SELECT p.id,p.display_name,p.role,p.avatar_path,p.bio,p.created_at,p.last_seen_at
 FROM public.profiles p ORDER BY p.created_at DESC NULLS LAST;
END;
$$;
REVOKE ALL ON FUNCTION public.admin_list_members() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_members() TO authenticated;

-- Account deletion is performed ONLY by the server-side Edge Function using service role.
-- Do not grant authenticated users direct DELETE on profiles or auth.users.
REVOKE DELETE ON public.profiles FROM PUBLIC, authenticated, anon;
