import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getMembershipAdmin, reviewMembership, saveCoupon, savePlan, updateCoupon } from '@/lib/membership.functions';
import { couponCodeSchema, discountPercent, planSchema } from '@/lib/membership';

function useAdminMembership() { const f = useServerFn(getMembershipAdmin); return useQuery({ queryKey: ['membership-admin'], queryFn: () => f(), retry: false }); }
function useAction() {
  const qc = useQueryClient(); const [busy, setBusy] = useState(false), [error, setError] = useState(''), [notice, setNotice] = useState('');
  async function run(fn: () => Promise<unknown>, ok: string) { setBusy(true); setError(''); setNotice(''); try { await fn(); setNotice(ok); await Promise.all([qc.invalidateQueries({ queryKey: ['membership-admin'] }), qc.invalidateQueries({ queryKey: ['membership-plan'] })]); } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong.'); } finally { setBusy(false); } }
  return { busy, run, msg: <>{error && <p role="alert" className="admin-message text-destructive">{error}</p>}{notice && <p role="status" className="admin-message">{notice}</p>}</> };
}
const time = (v: string) => new Date(v).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

export function AdminMembers() {
  const q = useAdminMembership(), review = useServerFn(reviewMembership), { busy, run, msg } = useAction();
  const [filter, setFilter] = useState<'pending' | 'active' | 'all'>('pending');
  if (q.isPending) return <p>Loading memberships…</p>;
  if (q.isError) return <p role="alert">{q.error.message}</p>;
  const students = new Map(q.data.students.map(s => [s.id, s]));
  const rows = q.data.memberships.filter(m => filter === 'all' || m.status === filter);
  return <div>{msg}<div className="admin-heading"><h2>Student memberships</h2><div className="admin-tools">{(['pending', 'active', 'all'] as const).map(f => <Button key={f} size="sm" variant={filter === f ? 'secondary' : 'ghost'} onClick={() => setFilter(f)}>{f === 'pending' ? `Waiting (${q.data.memberships.filter(m => m.status === 'pending').length})` : f === 'active' ? 'Active' : 'All'}</Button>)}</div></div>
    {!rows.length && <p className="admin-empty">Nothing here yet.</p>}
    {rows.map(m => { const s = students.get(m.user_id); return <article className="admin-row" key={m.id}><div><strong>{s?.full_name ?? 'Student'}</strong> <span className={`member-status ${m.status}`}>{m.status}</span><p>Class {m.class_number}{m.stream ? ` · ${m.stream}` : ''} membership · paid ₹{m.amount}{m.coupon_code ? ` · coupon ${m.coupon_code}` : ''}</p><p>UTR / transaction: <strong>{m.payment_ref}</strong></p>{s?.mobile && <a href={`tel:${s.mobile}`}>{s.mobile}</a>}<small>{time(m.created_at)}{m.expires_at ? ` · valid till ${time(m.expires_at)}` : ''}</small></div>{m.status === 'pending' && <div className="admin-tools"><Button disabled={busy} onClick={() => run(() => review({ data: { id: m.id, approve: true } }), 'Membership activated for 30 days.')}>Approve</Button><Button variant="outline" disabled={busy} onClick={() => run(() => review({ data: { id: m.id, approve: false } }), 'Payment marked as not verified.')}>Reject</Button></div>}</article>; })}
    <h2 style={{ marginTop: 40 }}>Registered students ({q.data.students.length})</h2>
    {q.data.students.map(s => <article className="admin-row" key={s.id}><div><strong>{s.full_name}</strong><p>Class {s.class_number}{s.stream ? ` · ${s.stream}` : ''}</p><a href={`tel:${s.mobile}`}>{s.mobile}</a></div></article>)}
  </div>;
}

export function AdminPlan() {
  const q = useAdminMembership(), save = useServerFn(savePlan), addCoupon = useServerFn(saveCoupon), editCoupon = useServerFn(updateCoupon), { busy, run, msg } = useAction();
  const [plan, setPlan] = useState<{ mrp: string; price: string; upi_id: string; payee_name: string } | null>(null);
  const [code, setCode] = useState(''), [pct, setPct] = useState('10'), [max, setMax] = useState('');
  if (q.isPending) return <p>Loading pricing…</p>;
  if (q.isError) return <p role="alert">{q.error.message}</p>;
  const p = plan ?? { mrp: String(q.data.plan.mrp), price: String(q.data.plan.price), upi_id: q.data.plan.upi_id, payee_name: q.data.plan.payee_name };
  const set = (k: keyof typeof p) => (e: React.ChangeEvent<HTMLInputElement>) => setPlan({ ...p, [k]: e.target.value });
  return <div>{msg}<h2>Membership pricing</h2>
    <form className="admin-upload" onSubmit={e => { e.preventDefault(); void run(async () => { await save({ data: planSchema.parse({ mrp: Number(p.mrp), price: Number(p.price), upi_id: p.upi_id, payee_name: p.payee_name }) }); setPlan(null); }, 'Pricing saved.'); }}>
      <label>Original price (₹, shown crossed out)<Input type="number" min={1} required value={p.mrp} onChange={set('mrp')} /></label>
      <label>Offer price per class / stream per month (₹)<Input type="number" min={1} required value={p.price} onChange={set('price')} /></label>
      <label>UPI ID for payments<Input value={p.upi_id} onChange={set('upi_id')} placeholder="name@bank" /></label>
      <label>Payee name<Input required value={p.payee_name} onChange={set('payee_name')} /></label>
      <p className="text-sm text-muted-foreground">Students see {discountPercent(Number(p.mrp), Number(p.price))}% off.</p>
      <Button type="submit" disabled={busy}>Save pricing</Button>
    </form>
    <h2>Coupon codes</h2>
    <form className="admin-upload" onSubmit={e => { e.preventDefault(); void run(async () => { await addCoupon({ data: { code: couponCodeSchema.parse(code), discount_percent: Number(pct), max_uses: max ? Number(max) : null } }); setCode(''); setMax(''); }, 'Coupon created.'); }}>
      <label>Code<Input required value={code} maxLength={20} onChange={e => setCode(e.target.value.toUpperCase())} placeholder="e.g. SURAJ20" /></label>
      <label>Discount %<Input type="number" min={1} max={100} required value={pct} onChange={e => setPct(e.target.value)} /></label>
      <label>Max uses (empty = unlimited)<Input type="number" min={1} value={max} onChange={e => setMax(e.target.value)} /></label>
      <Button type="submit" disabled={busy}><Plus />Create coupon</Button>
    </form>
    {!q.data.coupons.length && <p className="admin-empty">No coupons yet.</p>}
    {q.data.coupons.map(c => <article className="admin-row" key={c.code}><div><strong>{c.code}</strong> <span className={`member-status ${c.active ? 'active' : 'rejected'}`}>{c.active ? 'On' : 'Off'}</span><p>{c.discount_percent}% off · used {c.used_count}{c.max_uses ? ` / ${c.max_uses}` : ''} times</p></div><div className="admin-tools"><Button variant="outline" disabled={busy} onClick={() => run(() => editCoupon({ data: { code: c.code, action: c.active ? 'disable' : 'enable' } }), 'Coupon updated.')}>{c.active ? 'Turn off' : 'Turn on'}</Button><Button variant="ghost" size="icon" aria-label={`Delete ${c.code}`} disabled={busy} onClick={() => { if (window.confirm(`Delete coupon ${c.code}?`)) void run(() => editCoupon({ data: { code: c.code, action: 'delete' } }), 'Coupon deleted.'); }}><Trash2 /></Button></div></article>)}
  </div>;
}
