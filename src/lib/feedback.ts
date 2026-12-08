import { z } from 'zod';
import { categories, classes, streams, getSubjects, requiresStream } from './study-kit';
export const questionSchema = z.object({ id: z.string().min(1).max(80), label: z.string().trim().min(1).max(500), type: z.enum(['text','textarea','select','single','multiple','rating']), required: z.boolean(), options: z.array(z.string().trim().min(1).max(200)).max(30) });
export const questionsSchema = z.array(questionSchema).min(1).max(60).superRefine((qs,ctx) => {
  if(new Set(qs.map(q=>q.id)).size !== qs.length) ctx.addIssue({code:'custom',message:'Question IDs must be unique'});
  qs.forEach(q=>{if(['select','single','multiple'].includes(q.type) && (!q.options.length || new Set(q.options).size!==q.options.length)) ctx.addIssue({code:'custom',message:'Choices must be nonempty and unique'});});
});
export type Question = z.infer<typeof questionSchema>;
export type Answer = string | string[] | number;
export function answerError(q: Question, answer: Answer | undefined): string | null {
  const empty=answer===undefined || answer==='' || (typeof answer==='string' && !answer.trim()) || (Array.isArray(answer) && !answer.length);
  if(empty) return q.required ? 'Please answer this question.' : null;
  if(q.type==='rating') return typeof answer==='number' && Number.isInteger(answer) && answer>=1 && answer<=5 ? null : 'Choose 1 to 5 stars.';
  if(q.type==='multiple') return Array.isArray(answer) && answer.every(a=>q.options.includes(a)) && new Set(answer).size===answer.length ? null : 'Choose valid options.';
  if(typeof answer!=='string' || answer.length>2000) return 'Please enter a valid answer (up to 2000 characters).';
  if(['select','single'].includes(q.type) && !q.options.includes(answer)) return 'Choose a valid option.';
  return null;
}
export const selectionSchema = z.object({ category:z.string(), class_number:z.number(), stream:z.string().default(''), subject:z.string() }).superRefine((v,ctx)=>{
  if(!categories.some(c=>c.slug===v.category) || !classes.includes(v.class_number) || (requiresStream(v.class_number) ? !streams.includes(v.stream) : v.stream!=='') || !getSubjects(v.class_number,v.stream).includes(v.subject)) ctx.addIssue({code:'custom',message:'Please choose a valid class, stream and subject.'});
});
export const requestSchema = z.object({name:z.string().trim().min(1).max(100),mobile:z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number.'),selection:selectionSchema});