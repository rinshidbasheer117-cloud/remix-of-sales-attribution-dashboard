import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

// No shareable storage URLs: every new image request rechecks current access.
export const getBikePhoto = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ path: z.string().min(1).max(1024), token: z.string().regex(/^[a-f0-9]{64}$/).optional() }))
  .handler(async ({ data, context }) => {
    setResponseHeader('Cache-Control', 'private, no-store, max-age=0');
    if (data.token) {
      const result = await context.supabase.rpc('my_portal', { token: data.token });
      if (result.error) throw new Error('Your private page is locked. Enter your passcode again.');
      const portal = result.data as { commissions: { photo: string | null }[]; bikes: { photo: string | null }[] };
      if (![...portal.commissions, ...portal.bikes].some(row => row.photo === data.path)) throw new Error('Photo unavailable');
    } else {
      const role = await context.supabase.rpc('is_operator');
      if (role.error || !role.data) throw new Error('Photo unavailable');
      const [intake, listing] = await Promise.all([
        context.supabase.from('bikes').select('id').eq('intake_photo', data.path).limit(1),
        context.supabase.from('bikes').select('id').eq('listing_photo', data.path).limit(1),
      ]);
      if (intake.error || listing.error || (!intake.data?.length && !listing.data?.length)) throw new Error('Photo unavailable');
    }
    // The caller and exact photo have been authorized before privileged storage access.
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const result = await supabaseAdmin.storage.from('bike-photos').download(data.path);
    if (result.error || !result.data || result.data.size > 10 * 1024 * 1024) throw new Error('Photo unavailable');
    const type = result.data.type;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(type)) throw new Error('Photo unavailable');
    const bytes = new Uint8Array(await result.data.arrayBuffer());
    let binary = '';
    for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return { base64: btoa(binary), type };
  });