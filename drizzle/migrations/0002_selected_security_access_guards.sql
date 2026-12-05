ALTER FUNCTION public.intake_bike(jsonb,boolean) RENAME TO intake_bike_internal;
ALTER FUNCTION public.advance_bike(uuid,text,jsonb,boolean) RENAME TO advance_bike_internal;
ALTER FUNCTION public.import_bikes(jsonb) RENAME TO import_bikes_internal;
ALTER FUNCTION public.set_my_pin(text) RENAME TO set_my_pin_internal;
ALTER FUNCTION public.unlock_portal(text) RENAME TO unlock_portal_internal;
ALTER FUNCTION public.my_portal(text) RENAME TO my_portal_internal;
ALTER FUNCTION public.assign_account(uuid,uuid,public.app_role) RENAME TO assign_account_internal;
REVOKE ALL ON FUNCTION public.intake_bike_internal(jsonb,boolean),public.advance_bike_internal(uuid,text,jsonb,boolean),public.import_bikes_internal(jsonb),public.set_my_pin_internal(text),public.unlock_portal_internal(text),public.my_portal_internal(text),public.assign_account_internal(uuid,uuid,public.app_role) FROM PUBLIC,anon,authenticated;

CREATE FUNCTION public.intake_bike(payload jsonb, historical boolean DEFAULT false) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required'; END IF;
RETURN public.intake_bike_internal(payload,historical);
END $$;
CREATE FUNCTION public.import_bikes(rows jsonb) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required'; END IF;
RETURN public.import_bikes_internal(rows);
END $$;
CREATE FUNCTION public.advance_bike(bike uuid, expected_status text, payload jsonb, historical boolean DEFAULT false) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE b public.bikes; approved jsonb:=payload; BEGIN
IF NOT public.is_operator() THEN RAISE EXCEPTION 'Access denied'; END IF;
SELECT * INTO b FROM public.bikes WHERE id=bike FOR UPDATE;
IF NOT FOUND THEN RAISE EXCEPTION 'Bike not found'; END IF;
IF b.status<>expected_status THEN RAISE EXCEPTION 'Bike stage changed. Refresh and try again'; END IF;
IF NOT public.has_role(auth.uid(),'admin') THEN
IF historical OR b.status='available' OR payload ?| ARRAY['cost','price','purchase_cost','refurb_cost','asking_price','sale_price','procured_by','sourcing_assistant','sold_by','appointment','appointment_by'] THEN RAISE EXCEPTION 'Administrator required for financial details'; END IF;
approved:=payload || jsonb_build_object('cost',b.refurb_cost,'price',b.asking_price);
END IF;
PERFORM public.advance_bike_internal(bike,expected_status,approved,historical);
END $$;

CREATE FUNCTION public.set_my_pin(pin text, old_pin text DEFAULT NULL) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,extensions AS $$ DECLARE eid uuid; p public.employee_pins; BEGIN
SELECT employee_id INTO eid FROM public.profiles WHERE id=auth.uid() FOR UPDATE;
IF eid IS NULL OR NOT EXISTS(SELECT 1 FROM public.employees WHERE id=eid AND active) THEN RAISE EXCEPTION 'Employee account not assigned'; END IF;
IF pin IS NULL OR pin !~ '^[0-9]{6}$' THEN RAISE EXCEPTION 'Use a six digit passcode'; END IF;
SELECT * INTO p FROM public.employee_pins WHERE employee_id=eid FOR UPDATE;
IF FOUND THEN
IF p.locked_until>now() THEN RAISE EXCEPTION 'Too many attempts. Try again in 15 minutes'; END IF;
IF old_pin IS NULL OR old_pin !~ '^[0-9]{6}$' OR extensions.crypt(old_pin,p.pin_hash) IS DISTINCT FROM p.pin_hash THEN RAISE EXCEPTION 'Current passcode required'; END IF;
END IF;
PERFORM public.set_my_pin_internal(pin);
END $$;
CREATE FUNCTION public.unlock_portal(pin text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,extensions AS $$ DECLARE eid uuid; BEGIN
SELECT employee_id INTO eid FROM public.profiles WHERE id=auth.uid() FOR UPDATE;
IF eid IS NULL OR NOT EXISTS(SELECT 1 FROM public.employees WHERE id=eid AND active) THEN RAISE EXCEPTION 'Employee account not assigned'; END IF;
IF pin IS NULL OR pin !~ '^[0-9]{6}$' THEN RETURN jsonb_build_object('error','Incorrect passcode'); END IF;
RETURN public.unlock_portal_internal(pin);
END $$;
CREATE FUNCTION public.my_portal(token text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,extensions AS $$ DECLARE eid uuid; BEGIN
SELECT employee_id INTO eid FROM public.profiles WHERE id=auth.uid() FOR SHARE;
IF eid IS NULL OR NOT EXISTS(SELECT 1 FROM public.employees WHERE id=eid AND active) OR NOT EXISTS(SELECT 1 FROM public.portal_sessions s WHERE s.token_hash=encode(extensions.digest(token,'sha256'),'hex') AND s.user_id=auth.uid() AND s.employee_id=eid AND s.expires_at>now()) THEN RAISE EXCEPTION 'Portal locked'; END IF;
RETURN public.my_portal_internal(token);
END $$;
CREATE FUNCTION public.assign_account(account uuid, employee uuid, access_role public.app_role) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required'; END IF;
IF account=auth.uid() THEN RAISE EXCEPTION 'Cannot change your own access'; END IF;
PERFORM id FROM public.profiles WHERE id=account FOR UPDATE;
PERFORM public.assign_account_internal(account,employee,access_role);
DELETE FROM public.portal_sessions WHERE user_id=account;
END $$;
REVOKE ALL ON FUNCTION public.intake_bike(jsonb,boolean),public.advance_bike(uuid,text,jsonb,boolean),public.import_bikes(jsonb),public.set_my_pin(text,text),public.unlock_portal(text),public.my_portal(text),public.assign_account(uuid,uuid,public.app_role) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.intake_bike(jsonb,boolean),public.advance_bike(uuid,text,jsonb,boolean),public.import_bikes(jsonb),public.set_my_pin(text,text),public.unlock_portal(text),public.my_portal(text),public.assign_account(uuid,uuid,public.app_role) TO authenticated;
DROP POLICY IF EXISTS stock_photos_read ON storage.objects;
COMMENT ON FUNCTION public.advance_bike_internal(uuid,text,jsonb,boolean) IS 'Private implementation: callable only through the financial access guard.';
COMMENT ON FUNCTION public.set_my_pin_internal(text) IS 'Private implementation: callable only after current passcode verification.';