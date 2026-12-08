import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { answerError, questionsSchema, requestSchema, selectionSchema } from './feedback';
import { attachFreeResourcePaths } from './resource-catalog';

export const getPublicData = createServerFn({method:'GET'}).handler(async()=>{
  const key=process.env['SUPABASE_PUBLISHABLE_KEY']; const url=process.env['SUPABASE_URL'];
  if(!key||!url) throw new Error('Study material service is unavailable.');
  const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const h=new Headers(init?.headers);if(key.startsWith('sb_')&&h.get('Authorization')===`Bearer ${key}`)h.delete('Authorization');h.set('apikey',key);return fetch(input,{...init,headers:h});}}});
  const [f,catalog,freePaths]=await Promise.all([
    db.from('feedback_forms').select('questions,updated_at').eq('id','main').single(),
    db.rpc('list_public_study_catalog'),
    db.from('study_resources').select('id,storage_path').eq('is_free',true),
  ]);
  if(f.error||catalog.error||freePaths.error) throw new Error(f.error?.message||catalog.error?.message||freePaths.error?.message);
  return {
    questions:questionsSchema.parse(f.data.questions),
    version:String(f.data.updated_at),
    resources:attachFreeResourcePaths(catalog.data??[],freePaths.data??[]),
  };
});
export const submitRequest=createServerFn({method:'POST'}).inputValidator((v:unknown)=>requestSchema.parse(v)).handler(async({data})=>{
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const {error}=await supabaseAdmin.from('material_requests').insert({name:data.name,mobile:data.mobile,...data.selection});if(error)throw new Error(error.message);return {ok:true};
});
export const submitFeedback=createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({version:z.string(),answers:z.record(z.union([z.string().max(2000),z.array(z.string().max(200)).max(30),z.number()]))}).parse(v)).handler(async({data})=>{
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const form=await supabaseAdmin.from('feedback_forms').select('questions,updated_at').eq('id','main').single();if(form.error)throw new Error(form.error.message);
  if(form.data.updated_at!==data.version)throw new Error('Questions have changed. Please refresh and answer the updated form.');
  const qs=questionsSchema.parse(form.data.questions); for(const q of qs){const error=answerError(q,data.answers[q.id]);if(error)throw new Error(`${q.label}: ${error}`);}
  if(Object.keys(data.answers).some(id=>!qs.some(q=>q.id===id)))throw new Error('Unknown question.');
  const {error}=await supabaseAdmin.from('feedback_responses').insert({answers:data.answers,question_snapshot:qs});if(error)throw new Error(error.message);return {ok:true};
});
export const getAdminData=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
  const role=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});if(role.error)throw new Error(role.error.message);if(!role.data)throw new Error('Admin access has not been granted to this account.');
  const [requests,responses,activity,roles,resources]=await Promise.all([context.supabase.from('material_requests').select('*').order('created_at',{ascending:false}).limit(100),context.supabase.from('feedback_responses').select('*').order('created_at',{ascending:false}).limit(100),context.supabase.from('admin_activity').select('*').order('created_at',{ascending:false}).limit(100),context.supabase.from('user_roles').select('*'),context.supabase.from('study_resources').select('*').order('created_at',{ascending:false})]);
  for(const r of [requests,responses,activity,roles,resources])if(r.error)throw new Error(r.error.message);
  return {requests:requests.data??[],responses:responses.data??[],activity:activity.data??[],resources:resources.data??[],userId:context.userId};
});
export const saveQuestions=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({questions:questionsSchema,version:z.string()}).parse(v)).handler(async({context,data})=>{
  const role=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});if(role.error||!role.data)throw new Error('Admin access required.');
  const result=await context.supabase.from('feedback_forms').update({questions:data.questions,updated_at:new Date().toISOString(),updated_by:context.userId}).eq('id','main').eq('updated_at',data.version).select('id');if(result.error)throw new Error(result.error.message);if(!result.data?.length)throw new Error('Questions were changed by another admin. Refresh before saving.');
  const log=await context.supabase.from('admin_activity').insert({actor_id:context.userId,action:'Updated feedback questions'});if(log.error)throw new Error(log.error.message);return {ok:true};
});
export const saveResource=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({title:z.string().trim().min(1).max(150),selection:selectionSchema,storage_path:z.string().regex(/^[a-f0-9-]+\.pdf$/),is_free:z.boolean().default(false)}).parse(v)).handler(async({context,data})=>{
  const role=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});if(role.error||!role.data)throw new Error('Admin access required.');
  const {error}=await context.supabase.from('study_resources').insert({title:data.title,...data.selection,storage_path:data.storage_path,is_free:data.is_free,uploaded_by:context.userId});if(error)throw new Error(error.message);return {ok:true};
});