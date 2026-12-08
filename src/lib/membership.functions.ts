import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { couponCodeSchema, membershipRequestSchema, membershipSelectionSchema, nextExpiry, planSchema, priceAfterCoupon, studentProfileSchema } from './membership';

type Ctx = { supabase: { rpc: (fn: 'has_role', args: { _user_id: string; _role: 'admin' }) => PromiseLike<{ data: boolean | null; error: { message: string } | null }> }; userId: string };
async function requireAdmin(context: Ctx) {
  const r = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (r.error || !r.data) throw new Error('Admin access required.');
}

export const getMembershipPlan = createServerFn({ method: 'GET' }).handler(async () => {
  const key = process.env['SUPABASE_PUBLISHABLE_KEY']; const url = process.env['SUPABASE_URL'];
  if (!key || !url) throw new Error('Membership details are unavailable.');
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (input, init) => { const h = new Headers(init?.headers); if (key.startsWith('sb_') && h.get('Authorization') === `Bearer ${key}`) h.delete('Authorization'); h.set('apikey', key); return fetch(input, { ...init, headers: h }); } } });
  const r = await db.from('membership_settings').select('mrp,price,upi_id,payee_name').eq('id', 'main').single();
  if (r.error) throw new Error(r.error.message);
  return r.data as { mrp: number; price: number; upi_id: string; payee_name: string };
});

export const getStudentAccount = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const [p, m] = await Promise.all([
    context.supabase.from('profiles').select('full_name,mobile,class_number,stream').eq('id', context.userId).maybeSingle(),
    context.supabase.from('memberships').select('id,class_number,stream,amount,coupon_code,status,expires_at,created_at').eq('user_id', context.userId).order('created_at', { ascending: false }),
  ]);
  if (p.error || m.error) throw new Error(p.error?.message || m.error?.message);
  const email = typeof context.claims.email === 'string' ? context.claims.email : '';
  return { email, profile: p.data?.full_name ? p.data : null, memberships: m.data ?? [] };
});

export const saveStudentProfile = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((v: unknown) => studentProfileSchema.parse(v)).handler(async ({ context, data }) => {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const r = await supabaseAdmin.from('profiles').upsert({ id: context.userId, ...data });
  if (r.error) throw new Error(r.error.message);
  return { ok: true };
});

async function findCoupon(code: string) {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const c = await supabaseAdmin.from('coupons').select('code,discount_percent,active,max_uses,used_count').eq('code', code).maybeSingle();
  if (c.error) throw new Error(c.error.message);
  if (!c.data || !c.data.active || (c.data.max_uses !== null && c.data.used_count >= c.data.max_uses)) throw new Error('This coupon code is not valid.');
  return c.data;
}

export const checkCoupon = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((v: unknown) => z.object({ code: couponCodeSchema }).parse(v)).handler(async ({ data }) => {
  const c = await findCoupon(data.code);
  return { code: c.code, discount_percent: c.discount_percent };
});

export const requestMembership = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((v: unknown) => membershipRequestSchema.parse(v)).handler(async ({ context, data }) => {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const profile = await supabaseAdmin.from('profiles').select('full_name').eq('id', context.userId).maybeSingle();
  if (!profile.data?.full_name) throw new Error('Complete your student details first.');
  const plan = await supabaseAdmin.from('membership_settings').select('price').eq('id', 'main').single();
  if (plan.error) throw new Error(plan.error.message);
  const coupon = data.coupon ? await findCoupon(data.coupon) : null;
  const amount = priceAfterCoupon(plan.data.price, coupon?.discount_percent ?? 0);
  const pending = await supabaseAdmin.from('memberships').select('id').eq('user_id', context.userId).eq('class_number', data.class_number).eq('stream',data.stream).eq('status', 'pending');
  if (pending.error) throw new Error(pending.error.message);
  if (pending.data?.length) throw new Error('A payment for this class is already waiting for approval.');
  const r = await supabaseAdmin.from('memberships').insert({ user_id: context.userId, class_number: data.class_number, stream:data.stream, amount, coupon_code: coupon?.code ?? null, payment_ref: data.payment_ref });
  if (r.error) throw new Error(r.error.message);
  return { ok: true, amount };
});

export const getMembershipAdmin = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await requireAdmin(context as unknown as Ctx);
  const [m, p, c, s] = await Promise.all([
    context.supabase.from('memberships').select('*').order('created_at', { ascending: false }).limit(300),
    context.supabase.from('profiles').select('id,full_name,mobile,class_number,stream').not('full_name', 'is', null),
    context.supabase.from('coupons').select('*').order('created_at', { ascending: false }),
    context.supabase.from('membership_settings').select('*').eq('id', 'main').single(),
  ]);
  for (const r of [m, p, c, s]) if (r.error) throw new Error(r.error.message);
  if (!s.data) throw new Error('Membership plan unavailable.');
  return { memberships: m.data ?? [], students: p.data ?? [], coupons: c.data ?? [], plan: s.data };
});

export const savePlan = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((v: unknown) => planSchema.parse(v)).handler(async ({ context, data }) => {
  await requireAdmin(context as unknown as Ctx);
  const r = await context.supabase.from('membership_settings').update({ ...data, updated_at: new Date().toISOString() }).eq('id', 'main');
  if (r.error) throw new Error(r.error.message);
  await context.supabase.from('admin_activity').insert({ actor_id: context.userId, action: 'Updated membership pricing', details: data });
  return { ok: true };
});

export const saveCoupon = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((v: unknown) => z.object({ code: couponCodeSchema, discount_percent: z.number().int().min(1).max(100), max_uses: z.number().int().min(1).nullable() }).parse(v)).handler(async ({ context, data }) => {
  await requireAdmin(context as unknown as Ctx);
  const r = await context.supabase.from('coupons').insert(data);
  if (r.error) throw new Error(r.error.code === '23505' ? 'This coupon code already exists.' : r.error.message);
  await context.supabase.from('admin_activity').insert({ actor_id: context.userId, action: 'Created coupon', details: data });
  return { ok: true };
});

export const updateCoupon = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((v: unknown) => z.object({ code: couponCodeSchema, action: z.enum(['enable', 'disable', 'delete']) }).parse(v)).handler(async ({ context, data }) => {
  await requireAdmin(context as unknown as Ctx);
  const q = context.supabase.from('coupons');
  const r = data.action === 'delete' ? await q.delete().eq('code', data.code) : await q.update({ active: data.action === 'enable' }).eq('code', data.code);
  if (r.error) throw new Error(r.error.message);
  return { ok: true };
});

export const reviewMembership = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((v: unknown) => z.object({ id: z.string().uuid(), approve: z.boolean() }).parse(v)).handler(async ({ context, data }) => {
  await requireAdmin(context as unknown as Ctx);
  const m = await context.supabase.from('memberships').select('*').eq('id', data.id).single();
  if (m.error) throw new Error(m.error.message);
  if (m.data.status !== 'pending') throw new Error('This payment was already reviewed.');
  if (!data.approve) {
    const r = await context.supabase.from('memberships').update({ status: 'rejected', is_read: true }).eq('id', data.id);
    if (r.error) throw new Error(r.error.message);
    return { ok: true };
  }
  membershipSelectionSchema.parse({class_number:m.data.class_number,stream:m.data.stream});
  const current = await context.supabase.from('memberships').select('expires_at').eq('user_id', m.data.user_id).eq('class_number', m.data.class_number).eq('stream',m.data.stream).eq('status', 'active').order('expires_at', { ascending: false }).limit(1);
  if (current.error) throw new Error(current.error.message);
  const latest = current.data?.[0]?.expires_at ? new Date(current.data[0].expires_at) : null;
  const r = await context.supabase.from('memberships').update({ status: 'active', is_read: true, expires_at: nextExpiry(new Date(), latest).toISOString() }).eq('id', data.id);
  if (r.error) throw new Error(r.error.message);
  if (m.data.coupon_code) {
    const c = await context.supabase.from('coupons').select('used_count').eq('code', m.data.coupon_code).maybeSingle();
    if (c.data) await context.supabase.from('coupons').update({ used_count: c.data.used_count + 1 }).eq('code', m.data.coupon_code);
  }
  await context.supabase.from('admin_activity').insert({ actor_id: context.userId, action: 'Approved membership', details: { class_number: m.data.class_number, stream:m.data.stream, amount: m.data.amount } });
  return { ok: true };
});
