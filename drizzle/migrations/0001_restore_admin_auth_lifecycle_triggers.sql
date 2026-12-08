CREATE TRIGGER create_institute_profile_after_auth_user_insert
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.create_institute_profile();

CREATE TRIGGER assign_initial_institute_admin_after_auth_confirmation
AFTER INSERT OR UPDATE OF email_confirmed_at ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.assign_initial_institute_admin();

INSERT INTO public.profiles (id, username)
SELECT u.id, 'surajshiksha'
FROM auth.users AS u
WHERE lower(u.email) = 'sahilk20213@gmail.com'
ON CONFLICT (id) DO UPDATE
SET username = CASE
  WHEN public.profiles.username IS NULL
    OR lower(btrim(public.profiles.username)) = 'surajshiksha'
  THEN 'surajshiksha'
  ELSE public.profiles.username
END;

INSERT INTO public.user_roles (user_id, role)
SELECT u.id, 'admin'::public.app_role
FROM auth.users AS u
WHERE lower(u.email) = 'sahilk20213@gmail.com'
  AND u.email_confirmed_at IS NOT NULL
ON CONFLICT (user_id, role) DO NOTHING;