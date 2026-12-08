import { z } from 'zod';
import { classes, streams, requiresStream } from './study-kit';

export const MEMBERSHIP_DAYS = 30;

type MembershipAccess = { class_number: number; stream?: string; status: string; expires_at: string | null };
export function hasActiveMembership(memberships: readonly MembershipAccess[], classNumber: number, now = new Date(), stream = '') {
  return memberships.some(m => m.class_number === classNumber && (!requiresStream(classNumber) || ((streams as readonly string[]).includes(stream) && m.stream === stream)) && m.status === 'active' && m.expires_at !== null && new Date(m.expires_at).getTime() > now.getTime());
}

export function canOpenResource(isFree: boolean, memberships: readonly MembershipAccess[], classNumber: number, now = new Date(), stream = '') {
  return isFree || hasActiveMembership(memberships, classNumber, now, stream);
}

export const membershipSelectionSchema = z.object({
  class_number: z.number().int().refine(c => classes.includes(c), 'Choose your class.'),
  stream: z.string().default(''),
}).refine(v => requiresStream(v.class_number) ? (streams as readonly string[]).includes(v.stream) : v.stream === '', { message: 'Choose your stream.', path: ['stream'] });

export const membershipRequestSchema = membershipSelectionSchema.and(z.object({ coupon: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{3,20}$/).optional(), payment_ref: z.string().trim().min(4, 'Enter the UPI transaction / UTR number.').max(40) }));

export function discountPercent(mrp: number, price: number) {
  if (mrp <= 0 || price >= mrp) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export function priceAfterCoupon(price: number, couponPercent: number) {
  const pct = Math.min(100, Math.max(0, couponPercent));
  return Math.max(0, Math.round(price * (100 - pct) / 100));
}

export function nextExpiry(now: Date, currentExpiry: Date | null) {
  const base = currentExpiry && currentExpiry > now ? currentExpiry : now;
  return new Date(base.getTime() + MEMBERSHIP_DAYS * 24 * 60 * 60 * 1000);
}

export function upiLink(upiId: string, payee: string, amount: number, note: string) {
  const p = new URLSearchParams({ pa: upiId, pn: payee, am: String(amount), cu: 'INR', tn: note });
  return `upi://pay?${p.toString()}`;
}

export const couponCodeSchema = z.string().trim().toUpperCase().regex(/^[A-Z0-9]{3,20}$/, 'Coupon code must be 3–20 letters or numbers.');

export const studentProfileSchema = z.object({
  full_name: z.string().trim().min(2, 'Enter your name.').max(100),
  mobile: z.string().trim().regex(/^[6-9][0-9]{9}$/, 'Enter a valid 10-digit mobile number.'),
  class_number: z.number().int().refine(c => classes.includes(c), 'Choose your class.'),
  stream: z.string(),
}).refine(v => requiresStream(v.class_number) ? (streams as readonly string[]).includes(v.stream) : v.stream === '', { message: 'Choose your stream.', path: ['stream'] });

export const planSchema = z.object({
  mrp: z.number().int().min(1).max(100000),
  price: z.number().int().min(1).max(100000),
  upi_id: z.string().trim().max(80).refine(v => v === '' || /^[\w.-]+@[\w.-]+$/.test(v), 'Enter a valid UPI ID like name@bank.'),
  payee_name: z.string().trim().min(1).max(80),
}).refine(v => v.price <= v.mrp, { message: 'Offer price cannot be more than the original price.', path: ['price'] });
