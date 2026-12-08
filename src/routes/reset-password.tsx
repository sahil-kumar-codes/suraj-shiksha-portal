import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { pageHead } from '@/lib/study-kit';
export const Route=createFileRoute('/reset-password')({head:()=>pageHead('Reset Admin Password','Set a new password for your institute account.'),component:Reset});
function Reset(){const navigate=useNavigate();const [recovery,setRecovery]=useState(false),[password,setPassword]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);useEffect(()=>{setRecovery(window.location.hash.includes('type=recovery'));},[]);async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);const {error}=await supabase.auth.updateUser({password});setBusy(false);if(error)setError(error.message);else await navigate({to:'/admin'});}return <section className="admin-login"><h1>Reset password</h1>{recovery?<form className="form-stack" onSubmit={submit}><label>New password<Input type="password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)}/></label>{error&&<p role="alert">{error}</p>}<Button disabled={busy}>Save password</Button></form>:<p>Open the password reset link from your email to continue.</p>}</section>;}