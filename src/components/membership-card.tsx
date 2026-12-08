import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, BadgeCheck, BookOpen, FileText, NotebookPen, ScrollText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getMembershipPlan } from '@/lib/membership.functions';
import { discountPercent, MEMBERSHIP_DAYS } from '@/lib/membership';
import { useMembershipAccess } from '@/hooks/use-membership-access';

export function MembershipCard({ classNumber, stream = '' }: { classNumber: number; stream?: string }) {
  const access = useMembershipAccess();
  const q = useQuery({ queryKey: ['membership-plan'], queryFn: () => getMembershipPlan() });
  if (!q.data || !access.ready || access.hasAccess(classNumber, stream)) return null;
  const plan = q.data; const off = discountPercent(plan.mrp, plan.price);
  const perks = [{ icon: FileText, t: 'All worksheets' }, { icon: NotebookPen, t: 'All revision notes' }, { icon: ScrollText, t: 'All sample papers' }, { icon: BookOpen, t: 'All books & references' }];
  return <div className="pricing-card inline-membership">
    {off > 0 && <span className="pricing-badge">{off}% OFF</span>}
    <span className="pricing-label">Class {classNumber}{stream ? ` · ${stream}` : ''} membership · {MEMBERSHIP_DAYS} days</span>
    <div className="pricing-amounts">{off > 0 && <s>₹{plan.mrp}</s>}<strong>₹{plan.price}</strong><span>/ month</span></div>
    {off > 0 && <p className="pricing-save">You save ₹{plan.mrp - plan.price} every month</p>}
    <ul className="pricing-perks">{perks.map(({ icon: Icon, t }) => <li key={t}><Icon />{t}</li>)}<li><BadgeCheck />{stream ? `All ${stream} subjects of Class ${classNumber}` : `Every subject of Class ${classNumber}`}</li></ul>
    <Button asChild size="lg"><Link to="/student" search={{ class: classNumber, stream }}>Get membership <ArrowUpRight /></Link></Button>
    <p className="pricing-note">Pay by UPI after sign-up. Have a coupon code? Apply it while paying.</p>
  </div>;
}
