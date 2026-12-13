-- SYRIANO Learning updates (run once in Supabase SQL Editor)

-- 1) Publish timestamp and reply threading
ALTER TABLE public.lessons
  ADD COLUMN IF NOT EXISTS published_at timestamptz;

UPDATE public.lessons
SET published_at = COALESCE(updated_at, created_at)
WHERE status = 'published' AND published_at IS NULL;

ALTER TABLE public.comments
  ADD COLUMN IF NOT EXISTS parent_id uuid REFERENCES public.comments(id) ON DELETE CASCADE;

-- Prevent replies from being attached to a comment belonging to another lesson.
CREATE OR REPLACE FUNCTION public.validate_comment_parent()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.parent_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.comments c
    WHERE c.id = NEW.parent_id AND c.lesson_id = NEW.lesson_id
  ) THEN
    RAISE EXCEPTION 'Reply parent must belong to the same lesson';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS validate_comment_parent_trigger ON public.comments;
CREATE TRIGGER validate_comment_parent_trigger
BEFORE INSERT OR UPDATE OF parent_id, lesson_id ON public.comments
FOR EACH ROW EXECUTE FUNCTION public.validate_comment_parent();

-- Set published_at the first time a lesson is published; retain it if later edited.
CREATE OR REPLACE FUNCTION public.set_lesson_published_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.status = 'published' AND NEW.published_at IS NULL THEN
    NEW.published_at := now();
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS set_lesson_published_at_trigger ON public.lessons;
CREATE TRIGGER set_lesson_published_at_trigger
BEFORE INSERT OR UPDATE OF status ON public.lessons
FOR EACH ROW EXECUTE FUNCTION public.set_lesson_published_at();

CREATE INDEX IF NOT EXISTS comments_parent_id_idx ON public.comments(parent_id);
