-- مكتبة ديار: لوحة إدارة الأعضاء وآخر ظهور.
-- يعتمد على public.is_admin() الموجودة مسبقاً في مشروعك.
-- نفّذ هذا الملف مرة واحدة من Supabase SQL Editor بصلاحية postgres.
-- لا يمنح أي صلاحية لتعديل role.

-- 1) آخر نشاط مسجل لكل عضو.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS last_seen_at timestamptz;

CREATE INDEX IF NOT EXISTS profiles_last_seen_at_idx
  ON public.profiles (last_seen_at DESC);

-- 2) العضو يسجل نشاط حسابه الحالي فقط، ولا يستطيع اختيار مستخدم أو وقت آخر.
CREATE OR REPLACE FUNCTION public.touch_last_seen()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL THEN
    UPDATE public.profiles
    SET last_seen_at = now()
    WHERE id = auth.uid();
  END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.touch_last_seen() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.touch_last_seen() FROM anon;
GRANT EXECUTE ON FUNCTION public.touch_last_seen() TO authenticated;

-- 3) لا نكشف آخر ظهور عبر استعلامات profiles العادية.
-- تبقى أعمدة الاسم والدور والصورة والمعرف متاحة للتعليقات وواجهة الحساب.
REVOKE SELECT ON public.profiles FROM authenticated;
GRANT SELECT (id, display_name, role, avatar_path, created_at)
ON public.profiles TO authenticated;

-- قائمة الأعضاء وآخر ظهور متاحة عبر RPC للأدمن فقط.
CREATE OR REPLACE FUNCTION public.admin_list_members()
RETURNS TABLE (
  id uuid,
  display_name text,
  role text,
  avatar_path text,
  created_at timestamptz,
  last_seen_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Admin access required';
  END IF;

  RETURN QUERY
  SELECT p.id, p.display_name, p.role, p.avatar_path, p.created_at, p.last_seen_at
  FROM public.profiles AS p
  ORDER BY p.created_at DESC NULLS LAST;
END;
$$;
REVOKE ALL ON FUNCTION public.admin_list_members() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_list_members() FROM anon;
GRANT EXECUTE ON FUNCTION public.admin_list_members() TO authenticated;

-- 4) الأدمن يستطيع تعديل اسم وصورة أي عضو، دون صلاحية تعديل role.
GRANT UPDATE (display_name, avatar_path) ON public.profiles TO authenticated;
DROP POLICY IF EXISTS "profiles_admin_update_member_fields" ON public.profiles;
CREATE POLICY "profiles_admin_update_member_fields"
ON public.profiles
FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- سياسة التحديث الذاتي الحالية تبقى موجودة، وتسمح للمستخدم بتعديل صفه فقط.
-- 5) السماح للأدمن برفع صور إلى مجلدات الأعضاء وحذف الصور القديمة.
DROP POLICY IF EXISTS "profile_avatars_admin_insert" ON storage.objects;
CREATE POLICY "profile_avatars_admin_insert"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'profile-avatars' AND public.is_admin());

DROP POLICY IF EXISTS "profile_avatars_admin_delete" ON storage.objects;
CREATE POLICY "profile_avatars_admin_delete"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'profile-avatars' AND public.is_admin());
