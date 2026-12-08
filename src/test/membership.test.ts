import { describe, expect, it } from 'vitest';
import { canOpenResource, hasActiveMembership, discountPercent, nextExpiry, priceAfterCoupon, studentProfileSchema, membershipRequestSchema } from '@/lib/membership';

describe('membership rules', () => {
  const now = new Date('2026-11-05T17:01:00Z');
  const activeRow = { class_number: 6, status: 'active', expires_at: '2026-12-05T17:01:00Z' };
  const active = [activeRow];
  for (const class_number of [11,12]) {
    for (const stream of ['Science (PCM)','Science (PCB)','Commerce','Humanities']) {
      it(`unlocks only ${stream} for Class ${class_number}`, () => {
        const rows=[{...activeRow,class_number,stream}];
        expect(canOpenResource(false,rows,class_number,now,stream)).toBe(true);
        for(const other of ['Science (PCM)','Science (PCB)','Commerce','Humanities'].filter(s=>s!==stream)) expect(canOpenResource(false,rows,class_number,now,other)).toBe(false);
        expect(canOpenResource(false,rows,class_number===11?12:11,now,stream)).toBe(false);
      });
    }
    it(`rejects Class ${class_number} payments without a valid stream`,()=>{
      expect(membershipRequestSchema.safeParse({class_number,payment_ref:'12345678'}).success).toBe(false);
      expect(membershipRequestSchema.safeParse({class_number,stream:'All',payment_ref:'12345678'}).success).toBe(false);
      expect(membershipRequestSchema.safeParse({class_number,stream:'Commerce',payment_ref:'12345678'}).success).toBe(true);
    });
    it(`does not unlock legacy Class ${class_number} membership without stream`,()=>{expect(hasActiveMembership([{...activeRow,class_number}],class_number,now,'Commerce')).toBe(false);});
  }
  it('hides the purchase offer for an active subscribed class', () => { expect(hasActiveMembership(active, 6, now)).toBe(true); });
  it('keeps the offer for an unsubscribed class', () => { expect(hasActiveMembership(active, 7, now)).toBe(false); });
  it('does not unlock PDFs for pending payments', () => { expect(canOpenResource(false, [{ ...activeRow, status: 'pending' }], 6, now)).toBe(false); });
  it('shows member PDFs as unlocked for the subscribed class', () => { expect(canOpenResource(false, active, 6, now)).toBe(true); });
  it('does not grant access at or after expiry', () => { expect(hasActiveMembership([{ ...activeRow, expires_at: now.toISOString() }], 6, now)).toBe(false); });
  it('does not treat an active row without an expiry as paid access', () => { expect(hasActiveMembership([{ ...activeRow, expires_at: null }], 6, now)).toBe(false); });
  it('keeps free PDFs accessible without membership', () => { expect(canOpenResource(true, [], 6, now)).toBe(true); });
  it('shows percent off from original to offer price', () => { expect(discountPercent(299, 100)).toBe(67); });
  it('applies coupon percent to ₹100', () => { expect(priceAfterCoupon(100, 20)).toBe(80); });
  it('extends membership by 30 days from current expiry', () => {
    const now = new Date('2026-01-01T00:00:00Z'), cur = new Date('2026-01-10T00:00:00Z');
    expect(nextExpiry(now, cur).toISOString()).toBe('2026-02-09T00:00:00.000Z');
  });
  it('requires stream for class 11', () => {
    expect(studentProfileSchema.safeParse({ full_name: 'Ravi', mobile: '9876543210', class_number: 11, stream: '' }).success).toBe(false);
  });
});
