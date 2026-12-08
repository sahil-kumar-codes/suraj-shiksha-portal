import { z } from 'zod';

export const normalizeAdminUsername = (value: string) => value.trim().toLowerCase();
export const adminLoginSchema = z.object({
  username: z.string().trim().min(1).max(80).transform(normalizeAdminUsername),
  password: z.string().min(1).max(200),
});