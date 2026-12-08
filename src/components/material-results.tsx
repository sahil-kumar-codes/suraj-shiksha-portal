import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Link } from '@tanstack/react-router';
import { ArrowUpRight, Download, Files, Lock, LockKeyholeOpen, BadgeCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { getPublicData, submitRequest } from '@/lib/institute.functions';
import { requestSchema } from '@/lib/feedback';
import { MembershipCard } from '@/components/membership-card';
import { supabase } from '@/integrations/supabase/client';
import { useMembershipAccess } from '@/hooks/use-membership-access';
import { canOpenResource } from '@/lib/membership';
export function MaterialResults({category,classNumber,stream,subject}:{category:{slug:string;name:string};classNumber:number;stream:string;subject:string}){
  const fetchData=useServerFn(getPublicData); const send=useServerFn(submitRequest);
  const data=useQuery({queryKey:['institute-public'],queryFn:()=>fetchData()});
  const access=useMembershipAccess();
  const memberPaths=useQuery({
    queryKey:['member-resource-paths',classNumber,stream,subject,access.memberships.map(m=>m.id).join(':')],
    queryFn:async()=>{
      const {data,error}=await supabase.from('study_resources').select('id,storage_path').eq('category',category.slug).eq('class_number',classNumber).eq('stream',stream).eq('subject',subject).eq('is_free',false);
      if(error)throw error;
      return data;
    },
    enabled:access.ready&&access.hasAccess(classNumber,stream),
    retry:false,
  });
  const isMember=access.ready&&access.hasAccess(classNumber,stream);
  const [open,setOpen]=useState(false),[name,setName]=useState(''),[mobile,setMobile]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false),[sent,setSent]=useState(false),[locked,setLocked]=useState(false);
  const pathsById=new Map((memberPaths.data??[]).map(resource=>[resource.id,resource.storage_path]));
  const rows=data.data?.resources.filter(r=>r.category===category.slug&&r.class_number===classNumber&&r.stream===stream&&r.subject===subject).map(r=>({...r,storage_path:r.storage_path??pathsById.get(r.id)??null}))??[];
  async function download(path:string|null,isFree:boolean){setError('');setLocked(false);if(!canOpenResource(isFree,access.memberships,classNumber,new Date(),stream)){setLocked(true);return;}if(!path){setError('PDF could not open. Please try again or contact the institute.');return;}const result=await supabase.storage.from('study-pdfs').createSignedUrl(path,60);if(result.error){setError('PDF could not open. Please try again or contact the institute.');return;}window.open(result.data.signedUrl,'_blank','noopener,noreferrer');}
  async function submit(e:React.FormEvent){e.preventDefault();setError('');const parsed=requestSchema.safeParse({name,mobile,selection:{category:category.slug,class_number:classNumber,stream,subject}});if(!parsed.success){setError(parsed.error.issues[0]?.message??'Check your details.');return;}setBusy(true);try{await send({data:parsed.data});setSent(true);}catch(e){setError(e instanceof Error?e.message:'Unable to send. Please try again.');}finally{setBusy(false);}}
  return <><div className="material-empty"><Files/><h2>{subject} · {category.name}</h2>{isMember&&<div className="member-access-banner"><BadgeCheck/><span>Class {classNumber}{stream?` · ${stream}`:''} member</span><LockKeyholeOpen/><span>PDF access unlocked</span></div>}{data.isPending?<p>Loading study material…</p>:data.isError?<p role="alert">Study material could not load. Please try again.</p>:rows.length?<div className="resource-list">{rows.map(r=>{const canOpen=canOpenResource(r.is_free,access.memberships,classNumber,new Date(),stream);return <div className="resource-row" key={r.id}><div className="resource-title"><strong>{r.title}</strong>{r.is_free?<span className="free-tag">Free</span>:access.ready&&canOpen?<span className="pdf-access-badge unlocked"><LockKeyholeOpen size={16}/>Unlocked</span>:access.ready?<span className="pdf-access-badge"><Lock size={14}/>Members only</span>:<span className="pdf-access-badge">Checking access…</span>}</div><Button variant="outline" disabled={(!access.ready&&!r.is_free)||(canOpen&&!r.storage_path)} onClick={()=>download(r.storage_path,r.is_free)}><Download/> Open PDF</Button></div>;})}</div>:<><p>No PDFs have been added for this selection yet.</p><Button onClick={()=>setOpen(true)}>Ask for {category.name.toLowerCase()} <ArrowUpRight/></Button></>}{locked&&!isMember&&<div className="locked-note" role="alert"><Lock/><p>This PDF is for Class {classNumber}{stream?` · ${stream}`:''} members. Get the membership to unlock every subject of Class {classNumber}.</p><Button asChild><Link to="/student" search={{class:classNumber,stream}}>Get Class {classNumber}{stream?` · ${stream}`:''} membership <ArrowUpRight/></Link></Button></div>}{error&&!open&&<p role="alert" className="text-destructive">{error}</p>}{memberPaths.isError&&isMember&&<p role="alert" className="text-destructive">Member PDF access could not be checked. Please refresh.</p>}</div><MembershipCard classNumber={classNumber} stream={stream}/><Dialog open={open} onOpenChange={setOpen}><DialogContent><DialogHeader><DialogTitle>{sent?'Request received':`Request ${category.name.toLowerCase()}`}</DialogTitle><DialogDescription>{sent?'The institute has received your request.':`Class ${classNumber}${stream?` · ${stream}`:''} · ${subject}`}</DialogDescription></DialogHeader>{sent?<Button onClick={()=>setOpen(false)}>Done</Button>:<form className="form-stack" onSubmit={submit}><label>Your name<Input value={name} onChange={e=>setName(e.target.value)} required maxLength={100} autoComplete="name"/></label><label>Mobile number<Input value={mobile} onChange={e=>setMobile(e.target.value)} required inputMode="tel" type="tel" maxLength={10} autoComplete="tel-national" placeholder="10-digit mobile number"/></label><p className="text-sm text-muted-foreground">Your details are shared only with the institute to respond to this request.</p>{error&&<p role="alert" className="text-destructive">{error}</p>}<Button type="submit" disabled={busy}>{busy?'Sending…':'Send request'}<ArrowUpRight/></Button></form>}</DialogContent></Dialog></>;
}
