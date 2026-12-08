import { describe, expect, it } from 'vitest';
import { answerError, questionsSchema, requestSchema, type Question } from '@/lib/feedback';
const q:Question={id:'q',label:'Experience?',type:'text',required:true,options:[]};
describe('Feedback rules',()=>{
 it('requires an answer only for required questions',()=>{expect(answerError(q,'')).not.toBeNull();expect(answerError({...q,required:false},undefined)).toBeNull();});
 it('supports all six editable input types',()=>{for(const type of ['text','textarea','select','single','multiple','rating'] as const)expect(questionsSchema.safeParse([{...q,type,options:['Good','Okay']}]).success).toBe(true);});
 it('allows ratings from one to five stars',()=>{expect(answerError({...q,type:'rating'},5)).toBeNull();expect(answerError({...q,type:'rating'},6)).not.toBeNull();});
 it('accepts multiple choices but rejects unlisted choices',()=>{const m={...q,type:'multiple' as const,options:['Clear concepts','Practical examples']};expect(answerError(m,['Clear concepts','Practical examples'])).toBeNull();expect(answerError(m,['Unknown'])).not.toBeNull();});
 it('requires both name and mobile for material requests',()=>{const data={name:'Student',mobile:'9876543210',selection:{category:'worksheets',class_number:10,stream:'',subject:'Mathematics'}};expect(requestSchema.safeParse(data).success).toBe(true);expect(requestSchema.safeParse({...data,name:''}).success).toBe(false);expect(requestSchema.safeParse({...data,mobile:''}).success).toBe(false);});
});