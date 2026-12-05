CREATE OR REPLACE FUNCTION public.assign_account(account uuid, employee uuid DEFAULT NULL, access_role public.app_role DEFAULT 'employee') RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required'; END IF;
IF account=auth.uid() THEN RAISE EXCEPTION 'Cannot change your own access'; END IF;
PERFORM id FROM public.profiles WHERE id=account FOR UPDATE;
PERFORM public.assign_account_internal(account,employee,access_role);
DELETE FROM public.portal_sessions WHERE user_id=account;
END $$;
REVOKE ALL ON FUNCTION public.assign_account(uuid,uuid,public.app_role) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.assign_account(uuid,uuid,public.app_role) TO authenticated;