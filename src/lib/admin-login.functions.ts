import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { setResponseHeader } from '@tanstack/react-start/server';
import { adminLoginSchema } from './admin-login';

export const signInAdmin = createServerFn({ method: 'POST' })
  .inputValidator((input: unknown) => adminLoginSchema.parse(input))
  .handler(async ({ data }) => {
    setResponseHeader('Cache-Control', 'no-store');
    const url = process.env['SUPABASE_URL'];
    const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
    if (!url || !key) throw new Error('Sign-in is temporarily unavailable.');
    // Resolve the handle privately. No anonymous email lookup is exposed.
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const profile = await supabaseAdmin.from('profiles').select('id').eq('username', data.username).maybeSingle();
    let email = 'invalid-admin@invalid.local';
    if (profile.data) {
      const user = await supabaseAdmin.auth.admin.getUserById(profile.data.id);
      if (user.data.user?.email) email = user.data.user.email;
    }
    const auth = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
        headers.set('apikey', key);
        return fetch(input, { ...init, headers });
      } },
    });
    const result = await auth.auth.signInWithPassword({ email, password: data.password });
    if (result.error || !result.data.session || !profile.data) throw new Error('Username or password is incorrect.');
    const role = await auth.rpc('has_role', { _user_id: result.data.user.id, _role: 'admin' });
    if (role.error || !role.data) {
      await auth.auth.signOut();
      throw new Error('Admin access has not been granted to this account.');
    }
    return { access_token: result.data.session.access_token, refresh_token: result.data.session.refresh_token };
  });