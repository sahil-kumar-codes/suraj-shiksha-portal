DROP POLICY IF EXISTS settings_read ON public.membership_settings;
CREATE POLICY settings_read ON public.membership_settings
FOR SELECT TO anon, authenticated
USING (id = 'main');

DROP POLICY IF EXISTS forms_read ON public.feedback_forms;
CREATE POLICY forms_read ON public.feedback_forms
FOR SELECT TO anon, authenticated
USING (id = 'main');

DROP POLICY IF EXISTS resources_read ON public.study_resources;
CREATE POLICY resources_read ON public.study_resources
FOR SELECT TO anon, authenticated
USING (
  is_free
  OR (
    auth.uid() IS NOT NULL
    AND public.has_class_access(auth.uid(), class_number, stream)
  )
);

CREATE OR REPLACE FUNCTION public.list_public_study_catalog()
RETURNS TABLE (
  id uuid,
  title text,
  category text,
  class_number integer,
  stream text,
  subject text,
  is_free boolean,
  created_at timestamp with time zone
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT r.id, r.title, r.category, r.class_number, r.stream,
         r.subject, r.is_free, r.created_at
  FROM public.study_resources AS r
  ORDER BY r.created_at DESC
$function$;

REVOKE ALL ON FUNCTION public.list_public_study_catalog() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.list_public_study_catalog() TO anon, authenticated, service_role;