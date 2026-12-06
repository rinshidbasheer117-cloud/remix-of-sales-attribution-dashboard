import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import type { Json } from '@/integrations/supabase/types';
import { assertBikeActionAllowed, safeBikeError } from '@/lib/bike-security';

export const getWorkspace = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  setResponseHeader('Cache-Control', 'private, no-store');
  const db = context.supabase;
  const [roles, profile, staff] = await Promise.all([db.from('user_roles').select('role').eq('user_id', context.userId), db.from('profiles').select('*').eq('id', context.userId).maybeSingle(), db.from('employees').select('*').order('name')]);
  for (const result of [roles, profile, staff]) if (result.error) throw new Error('Your workspace could not be loaded. Please try again.');
  const operator = roles.data?.some(r => r.role === 'admin' || r.role === 'operations') ?? false;
  const [stock, ledger, events] = await Promise.all([db.from('bikes').select('*').order('created_at', { ascending: false }), db.from('commissions').select('*'), db.from('bike_events').select('*').order('created_at')]);
  if (operator && (stock.error || ledger.error || events.error)) throw new Error('Bike records could not be loaded. Please try again.');
  const bikes = (stock.data ?? []).map(bike => ({ ...bike, intakeUrl: bike.intake_photo, listingUrl: bike.listing_photo }));
  const contributions: Record<string, string> = operator ? (await import('@/lib/team-contributions.server')).contributions : {};
  return { operator, admin: roles.data?.some(r => r.role === 'admin') ?? false, profile: profile.data, employees: staff.data ?? [], bikes, commissions: ledger.data ?? [], events: events.data ?? [], contributions };
});

export const intakeBike = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ payload: z.record(z.string(), z.union([z.string(), z.number(), z.null()])) })).handler(async ({ data, context }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  assertBikeActionAllowed(!role.error && role.data === true, 'intake');
  const result = await context.supabase.rpc('intake_bike', { payload: data.payload, historical: false });
  if (result.error) throw new Error(safeBikeError(result.error, 'Could not receive bike. Check the details and try again.', 'This SKU is already in your inventory.'));
  return result.data;
});
export const advanceBike = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ bike: z.string().uuid(), expected_status: z.string(), payload: z.record(z.string(), z.union([z.string(), z.number(), z.null()])) })).handler(async ({ data, context }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  assertBikeActionAllowed(!role.error && role.data === true, data.expected_status, data.payload);
  const result = await context.supabase.rpc('advance_bike', { ...data, historical: false });
  if (result.error) throw new Error(safeBikeError(result.error, 'Could not update bike. Check the details and try again.'));
  return { ok: true };
});
export const setPin = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ pin: z.string().regex(/^\d{6}$/), old_pin: z.string().regex(/^\d{6}$/).optional() })).handler(async ({ data, context }) => {
  const result = await context.supabase.rpc('set_my_pin', { pin: data.pin, ...(data.old_pin ? { old_pin: data.old_pin } : {}) }); if (result.error) throw new Error(safeBikeError(result.error, 'Could not change passcode. Please try again.')); return { ok: true };
});
export const unlockPortal = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ pin: z.string().regex(/^\d{6}$/) })).handler(async ({ data, context }) => {
  const result = await context.supabase.rpc('unlock_portal', data); if (result.error) throw new Error(safeBikeError(result.error, 'Could not unlock your statement. Please try again.'));
  const value = result.data as { token?: string; error?: string }; if (!value.token) throw new Error(safeBikeError({code:'P0001',message:value.error??''}, 'Could not unlock your statement. Check your passcode and try again.')); return { token: value.token };
});
export type PortalCommission = { id: string; bike_id: string; allocation_role: string; amount: number; stock_days: number; zone: string; sku: string; brand: string; model: string; sold_date: string; sale_price: number; photo: string | null; photoUrl?: string | null };
export type PortalBike = { id: string; sku: string; brand: string; model: string; status: string; photo: string | null; photoUrl?: string | null; sold_date: string | null; service_date: string | null };
export const getPortal = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ token: z.string().regex(/^[a-f0-9]{64}$/) })).handler(async ({ data, context }) => {
  setResponseHeader('Cache-Control', 'private, no-store');
  const result = await context.supabase.rpc('my_portal', data); if (result.error) throw new Error('Your private page is locked. Enter your passcode again.');
  const portal = result.data as { employee: { id: string; name: string; job_title: string }; commissions: PortalCommission[]; bikes: PortalBike[] };
  return { ...portal, commissions: portal.commissions.map(row => ({ ...row, photoUrl: row.photo })), bikes: portal.bikes.map(row => ({ ...row, photoUrl: row.photo })) };
});
export const getAccounts = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' }); if (!role.data) throw new Error('Administrator access required');
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const [users, profiles, roles] = await Promise.all([supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 }), context.supabase.from('profiles').select('*'), context.supabase.from('user_roles').select('*')]);
  if (users.error || profiles.error || roles.error) throw new Error('Accounts could not be loaded');
  return users.data.users.map(user => ({ id: user.id, email: user.email ?? '', employee: profiles.data.find(p => p.id === user.id)?.employee_id ?? null, role: roles.data.find(r => r.user_id === user.id)?.role ?? 'employee', self: user.id === context.userId }));
});
export const assignAccount = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ account: z.string().uuid(), employee: z.string().uuid().nullable(), access_role: z.enum(['admin', 'operations', 'employee']) })).handler(async ({ data, context }) => {
  const result = await context.supabase.rpc('assign_account', { account: data.account, ...(data.employee ? { employee: data.employee } : {}), access_role: data.access_role }); if (result.error) throw new Error(safeBikeError(result.error, 'Could not link account. Check the account and employee.', 'This employee already has a linked account.')); return { ok: true };
});
export const importBikes = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ rows: z.array(z.record(z.string(), z.string())).min(1).max(500) })).handler(async ({ data, context }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  assertBikeActionAllowed(!role.error && role.data === true, 'import');
  const result = await context.supabase.rpc('import_bikes', { rows: data.rows as Json }); if (result.error) throw new Error(safeBikeError(result.error, 'Import failed. Check the rows; no bikes were imported.', 'A SKU already exists. No records were imported.')); return { count: result.data };
});