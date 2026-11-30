CREATE OR REPLACE FUNCTION public.is_jellian_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT auth.uid() IS NOT NULL
    AND public.is_account_active()
    AND EXISTS (
      SELECT 1
      FROM public.jellian_admins a
      WHERE a.user_id = auth.uid()
    );
$function$;
