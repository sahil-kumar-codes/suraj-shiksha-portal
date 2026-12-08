import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { QRCodeSVG } from 'qrcode.react';
import { ArrowUpRight, CheckCircle2, Clock, LogOut, XCircle } from 'lucide-react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { checkCoupon, getMembershipPlan, requestMembership, saveStudentProfile } from '@/lib/membership.functions';
import { discountPercent, priceAfterCoupon, studentProfileSchema, membershipSelectionSchema, upiLink } from '@/lib/membership';
import { classes, pageHead, requiresStream, streams } from '@/lib/study-kit';
import { useMembershipAccess } from '@/hooks/use-membership-access';

export const Route = createFileRoute('/student')({
  validateSearch: z.object({ class: z.number().int().optional(), stream: z.string().optional() }),
  head: () => pageHead('Student Account', 'Sign in with your email code to manage your Suraj Shiksha Study Kit membership.'),
  component: Student,
});

function Student() {
  const [session, setSession] = useState<'loading' | 'out' | 'in'>('loading');
  useEffect(() => { void supabase.auth.getSession().then(({ data }) => setSession(data.session ? 'in' : 'out')); }, []);
  if (session === 'loading') return <div className="page-content">Loading…</div>;
  return session === 'out' ? <EmailLogin onDone={() => setSession('in')} /> : <Account onSignOut={() => setSession('out')} />;
}

function EmailLogin({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState(''), [code, setCode] = useState(''), [sent, setSent] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState('');
  async function send(e: React.FormEvent) { e.preventDefault(); setError(''); setBusy(true); const r = await supabase.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: true, emailRedirectTo: `${window.location.origin}/student${window.location.search}` } }); setBusy(false); if (r.error) setError(r.error.message); else setSent(true); }
  async function verify(e: React.FormEvent) { e.preventDefault(); setError(''); setBusy(true); const r = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'email' }); setBusy(false); if (r.error) setError('That code is incorrect or expired.'); else onDone(); }
  return <section className="admin-login"><span className="eyebrow">STUDENT ACCOUNT</span><h1>{sent ? 'Check your email' : 'Student sign in'}</h1>
    {!sent ? <form className="form-stack" onSubmit={send}><label>Email ID<Input type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></label>{error && <p role="alert" className="text-destructive">{error}</p>}<Button disabled={busy} type="submit">{busy ? 'Sending…' : 'Send sign-in code'}<ArrowUpRight /></Button></form>
      : <form className="form-stack" onSubmit={verify}><p>We sent a code to <strong>{email}</strong>. Enter it below, or open the link in that email.</p><label>Code<Input required inputMode="numeric" autoComplete="one-time-code" maxLength={10} value={code} onChange={e => setCode(e.target.value)} /></label>{error && <p role="alert" className="text-destructive">{error}</p>}<Button disabled={busy} type="submit">{busy ? 'Checking…' : 'Sign in'}</Button><Button type="button" variant="link" onClick={() => { setSent(false); setCode(''); }}>Use a different email</Button></form>}
  </section>;
}

function Account({ onSignOut }: { onSignOut: () => void }) {
  const fetchPlan = useServerFn(getMembershipPlan);
  const { account, hasAccess } = useMembershipAccess();
  const search = Route.useSearch();
  const plan = useQuery({ queryKey: ['membership-plan'], queryFn: () => fetchPlan() });
  const qc = useQueryClient(), navigate = useNavigate();
  async function signout() { await qc.cancelQueries(); qc.removeQueries({ queryKey: ['student-account'] }); await supabase.auth.signOut(); onSignOut(); void navigate({ to: '/student', replace: true }); }
  if (account.isPending || plan.isPending) return <div className="page-content">Loading your account…</div>;
  if (account.isError || plan.isError) return <section className="admin-login"><p role="alert">Your account could not load. Please try again.</p><Button variant="outline" onClick={signout}>Sign out</Button></section>;
  const a = account.data;
  const selectedClass = search.class && classes.includes(search.class) ? search.class : a.profile?.class_number ?? 6;
  const selectedStream = requiresStream(selectedClass) ? search.stream ?? (a.profile?.class_number === selectedClass ? a.profile.stream : '') : '';
  return <section className="student-page">
    <header className="admin-heading"><div><span className="eyebrow">STUDENT ACCOUNT</span><h1>{a.profile ? `Hello, ${a.profile.full_name}` : 'Your details'}</h1><p className="text-muted-foreground">{a.email}</p></div><Button variant="outline" onClick={signout}><LogOut />Sign out</Button></header>
    {!a.profile ? <ProfileForm /> : <>
      <h2>Your memberships</h2>
      {!a.memberships.length ? <p className="admin-empty">No membership yet. Choose a class below to start.</p> : a.memberships.map(m => { const expired = m.status === 'active' && m.expires_at && new Date(m.expires_at) < new Date(); return <article className="admin-row" key={m.id}><div><strong>Class {m.class_number}{m.stream ? ` · ${m.stream}` : ''}</strong><p>₹{m.amount}{m.coupon_code ? ` · coupon ${m.coupon_code}` : ''}</p></div><span className={`member-status ${expired ? 'rejected' : m.status}`}>{m.status === 'active' && !expired ? <><CheckCircle2 />Active till {new Date(m.expires_at ?? '').toLocaleDateString('en-IN')}</> : expired ? <><XCircle />Expired</> : m.status === 'pending' ? <><Clock />Waiting for approval</> : <><XCircle />Payment not verified</>}</span></article>; })}
      {!hasAccess(selectedClass,selectedStream) && <BuyForm plan={plan.data} defaultClass={a.profile.class_number ?? 6} defaultStream={selectedStream} />}
      {hasAccess(selectedClass,selectedStream) && <Button asChild variant="secondary" size="lg"><Link to="/study-kit">Open your Study Kit <ArrowUpRight /></Link></Button>}
      <p className="pricing-note">Membership unlocks PDFs for your class and, for Classes 11–12, your selected stream in the <Link to="/study-kit">Study Kit</Link>.</p>
    </>}
  </section>;
}

function ProfileForm() {
  const save = useServerFn(saveStudentProfile), qc = useQueryClient();
  const [full_name, setName] = useState(''), [mobile, setMobile] = useState(''), [classNumber, setClass] = useState(0), [stream, setStream] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) { e.preventDefault(); setError(''); const parsed = studentProfileSchema.safeParse({ full_name, mobile, class_number: classNumber, stream: requiresStream(classNumber) ? stream : '' }); if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Check your details.'); return; } setBusy(true); try { await save({ data: parsed.data }); await qc.invalidateQueries({ queryKey: ['student-account'] }); } catch (e) { setError(e instanceof Error ? e.message : 'Could not save.'); } finally { setBusy(false); } }
  return <form className="form-stack student-form" onSubmit={submit}><label>Your name<Input required maxLength={100} value={full_name} onChange={e => setName(e.target.value)} autoComplete="name" /></label><label>Mobile number<Input required type="tel" inputMode="tel" maxLength={10} value={mobile} onChange={e => setMobile(e.target.value)} placeholder="10-digit mobile number" /></label><label>Class<select required className="field-select" value={classNumber} onChange={e => { setClass(Number(e.target.value)); setStream(''); }}><option value={0}>Select class</option>{classes.map(c => <option key={c} value={c}>Class {c}</option>)}</select></label>{requiresStream(classNumber) && <label>Stream<select required className="field-select" value={stream} onChange={e => setStream(e.target.value)}><option value="">Select stream</option>{streams.map(s => <option key={s}>{s}</option>)}</select></label>}{error && <p role="alert" className="text-destructive">{error}</p>}<Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save and continue'}</Button></form>;
}

function BuyForm({ plan, defaultClass, defaultStream }: { plan: { mrp: number; price: number; upi_id: string; payee_name: string }; defaultClass: number; defaultStream: string }) {
  const search = Route.useSearch();
  const check = useServerFn(checkCoupon), request = useServerFn(requestMembership), qc = useQueryClient();
  const [classNumber, setClass] = useState(search.class && classes.includes(search.class) ? search.class : defaultClass), [code, setCode] = useState(''), [coupon, setCoupon] = useState<{ code: string; discount_percent: number } | null>(null), [ref, setRef] = useState(''), [error, setError] = useState(''), [notice, setNotice] = useState(''), [busy, setBusy] = useState(false);
  const [stream, setStream] = useState(defaultStream);
  const { hasAccess } = useMembershipAccess();
  const validSelection = membershipSelectionSchema.safeParse({class_number:classNumber,stream}).success;
  const scope = `Class ${classNumber}${stream ? ` · ${stream}` : ''}`;
  const amount = priceAfterCoupon(plan.price, coupon?.discount_percent ?? 0), off = discountPercent(plan.mrp, plan.price);
  async function apply() { setError(''); setBusy(true); try { setCoupon(await check({ data: { code } })); } catch (e) { setCoupon(null); setError(e instanceof Error ? e.message : 'Invalid coupon.'); } finally { setBusy(false); } }
  async function submit(e: React.FormEvent) { e.preventDefault(); setError(''); setNotice(''); setBusy(true); try { membershipSelectionSchema.parse({class_number:classNumber,stream}); await request({ data: { class_number: classNumber, stream, coupon: coupon?.code, payment_ref: ref } }); setRef(''); setCoupon(null); setCode(''); setNotice('Payment submitted. The institute will activate your class after checking it.'); await qc.invalidateQueries({ queryKey: ['student-account'] }); } catch (e) { setError(e instanceof Error ? e.message : 'Could not submit.'); } finally { setBusy(false); } }
  return <div className="buy-box"><h2>Get a class membership</h2>
    <label className="form-stack">Class<select className="field-select" value={classNumber} onChange={e => {setClass(Number(e.target.value));setStream('');setRef('');}}>{classes.map(c => <option key={c} value={c}>Class {c}{requiresStream(c) ? ' — choose stream' : ' — all subjects'}</option>)}</select></label>
    {requiresStream(classNumber) && <label className="form-stack">Membership stream<select className="field-select" value={stream} onChange={e=>{setStream(e.target.value);setRef('');}}><option value="">Select stream</option>{streams.map(s=><option key={s} value={s}>{s}</option>)}</select></label>}
    {validSelection && <p className="pricing-note">{scope} · all {stream ? `${stream} subjects only` : 'subjects'}</p>}
    {hasAccess(classNumber,stream) ? <p role="status">You already have an active {scope} membership.</p> : <>
    <div className="coupon-row"><Input placeholder="Coupon code" value={code} maxLength={20} onChange={e => { setCode(e.target.value.toUpperCase()); setCoupon(null); }} /><Button type="button" variant="outline" disabled={busy || code.length < 3} onClick={apply}>Apply</Button></div>
    <div className="pricing-amounts small">{(off > 0 || coupon) && <s>₹{coupon ? plan.price : plan.mrp}</s>}<strong>₹{amount}</strong><span>for 30 days{coupon ? ` · ${coupon.discount_percent}% coupon applied` : ''}</span></div>
    {plan.upi_id && validSelection ? <div className="upi-pay"><QRCodeSVG value={upiLink(plan.upi_id, plan.payee_name, amount, `${scope} membership`)} size={180} /><div><p>Scan with any UPI app, or pay to <strong>{plan.upi_id}</strong></p><Button asChild variant="secondary" className="upi-button"><a href={upiLink(plan.upi_id, plan.payee_name, amount, `${scope} membership`)}>Pay ₹{amount} with UPI app</a></Button></div></div> : <p className="pricing-note">Online payment details are being set up. Please contact the institute on WhatsApp +91 8800646398.</p>}
    <form className="form-stack" onSubmit={submit}><label>UPI transaction / UTR number<Input required minLength={4} maxLength={40} value={ref} onChange={e => setRef(e.target.value)} placeholder="Shown in your UPI app after paying" /></label>{error && <p role="alert" className="text-destructive">{error}</p>}{notice && <p role="status">{notice}</p>}<Button type="submit" disabled={busy || !plan.upi_id || !validSelection}>{busy ? 'Please wait…' : 'I have paid — submit'}<ArrowUpRight /></Button></form>
    </>}
  </div>;
}
