import { Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { Answer, Question } from '@/lib/feedback';
export function FeedbackAnswer({question:q,value,onChange}:{question:Question;value:Answer|undefined;onChange:(v:Answer)=>void}) {
  if(q.type==='text')return <Input autoFocus aria-label={q.label} placeholder="Your answer" maxLength={2000} value={typeof value==='string'?value:''} onChange={e=>onChange(e.target.value)} className="feedback-text" />;
  if(q.type==='textarea')return <Textarea autoFocus aria-label={q.label} placeholder="Your thoughts…" maxLength={2000} value={typeof value==='string'?value:''} onChange={e=>onChange(e.target.value)} className="feedback-text" rows={5}/>;
  if(q.type==='select')return <select aria-label={q.label} value={typeof value==='string'?value:''} onChange={e=>onChange(e.target.value)} className="field-select feedback-text"><option value="">Choose your class</option>{q.options.map(o=><option key={o}>{o}</option>)}</select>;
  if(q.type==='rating')return <div className="rating-options" role="group" aria-label={q.label}>{[1,2,3,4,5].map(n=><Button key={n} variant="ghost" size="icon" aria-label={`${n} star${n>1?'s':''}`} aria-pressed={value===n} onClick={()=>onChange(n)} className={typeof value==='number'&&value>=n?'star-selected':''}><Star /></Button>)}</div>;
  return <div className="feedback-options" role="group" aria-label={q.label}>{q.options.map((o,i)=>{const checked=q.type==='multiple'?Array.isArray(value)&&value.includes(o):value===o;return <label key={o} className={`feedback-option${checked?' chosen':''}`}><span className="option-letter">{String.fromCharCode(65+i)}</span><input type={q.type==='multiple'?'checkbox':'radio'} name={q.id} checked={checked} onChange={()=>{if(q.type==='multiple'){const items=Array.isArray(value)?value:[];onChange(checked?items.filter(v=>v!==o):[...items,o]);}else onChange(o);}}/><span>{o}</span></label>;})}</div>;
}