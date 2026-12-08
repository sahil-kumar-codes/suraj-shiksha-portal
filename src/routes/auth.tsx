import { createFileRoute, useNavigate, useRouter } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { useServerFn } from '@tanstack/react-start';
import { signInAdmin } from '@/lib/admin-login.functions';
import { pageHead } from '@/lib/study-kit';
export const Route=createFileRoute('/auth')({head:()=>pageHead('Admin Sign In','Secure institute access for PDF resources, requests and feedback.'),component:Auth});
function Auth(){const navigate=useNavigate(),router=useRouter(),signIn=useServerFn(signInAdmin);const [username,setUsername]=useState(''),[password,setPassword]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  useEffect(()=>{let active=true;void supabase.auth.getSession().then(({data})=>{if(active&&data.session)void navigate({to:'/admin',replace:true});});return()=>{active=false;};},[navigate]);
  async function login(e:React.FormEvent){e.preventDefault();setError('');setBusy(true);try{const tokens=await signIn({data:{username,password}});const result=await supabase.auth.setSession(tokens);if(result.error)throw result.error;await router.invalidate();await navigate({to:'/admin'});}catch(e){setError(e instanceof Error?e.message:'Sign-in failed. Please try again.');}finally{setBusy(false);}}
  return <section className="admin-login"><span className="eyebrow">INSTITUTE ACCESS</span><h1>Admin sign in</h1><form className="form-stack" onSubmit={login}><label>Username<Input required maxLength={80} value={username} onChange={e=>setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false}/></label><label>Password<Input type="password" required value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password"/></label>{error&&<p role="alert" className="text-destructive">{error}</p>}<Button disabled={busy} type="submit">{busy?'Please wait…':'Sign in'}</Button></form><p className="text-sm text-muted-foreground">Only accounts approved by the institute can access the admin panel.</p></section>;
}