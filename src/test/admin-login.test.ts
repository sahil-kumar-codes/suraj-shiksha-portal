import { describe, expect, it } from 'vitest';
import { adminLoginSchema, normalizeAdminUsername } from '@/lib/admin-login';

describe('Institute username sign-in', () => {
  it('normalizes the chosen SURAJSHIKSHA handle consistently', () => {
    expect(normalizeAdminUsername(' SURAJSHIKSHA ')).toBe('surajshiksha');
    expect(normalizeAdminUsername('Other')).not.toBe('surajshiksha');
  });
  it('requires username and password rather than accepting an empty credential', () => {
    expect(adminLoginSchema.safeParse({ username: '', password: 'test-password' }).success).toBe(false);
    expect(adminLoginSchema.safeParse({ username: 'SURAJSHIKSHA', password: '' }).success).toBe(false);
  });
});