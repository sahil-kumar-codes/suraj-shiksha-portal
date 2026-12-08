import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FeedbackAnswer } from '@/components/feedback-answer';
import { getPublicData, submitFeedback } from '@/lib/institute.functions';
import { answerError, type Answer } from '@/lib/feedback';
import { pageHead } from '@/lib/study-kit';
export const Route=createFileRoute('/feedback')({head:()=>pageHead('Class Feedback','Share your class experience with Suraj Shiksha Institute, one question at a time.'),loader:()=>getPublicData(),component:Feedback});
function Feedback(){
  const {questions,version}=Route.useLoaderData();const send=useServerFn(submitFeedback);
  const [index,setIndex]=useState(0),[answers,setAnswers]=useState<Record<string,Answer>>({}),[error,setError]=useState(''),[busy,setBusy]=useState(false),[done,setDone]=useState(false);
  const q=questions[index];
  async function skip(){if(busy||!q)return;const nextAnswers={...answers};delete nextAnswers[q.id];setAnswers(nextAnswers);setError('');if(index<questions.length-1){setIndex(index+1);return;}setBusy(true);try{await send({data:{answers:nextAnswers,version}});setDone(true);}catch(e){setError(e instanceof Error?e.message:'Unable to submit. Please try again.');}finally{setBusy(false);}}
  async function next(e:React.FormEvent){e.preventDefault();if(!q)return;const invalid=answerError(q,answers[q.id]);if(invalid){setError(invalid);return;}setError('');if(index<questions.length-1){setIndex(index+1);return;}setBusy(true);try{await send({data:{answers,version}});setDone(true);}catch(e){setError(e instanceof Error?e.message:'Unable to submit. Please try again.');}finally{setBusy(false);}}
  if(done)return <section className="feedback-page feedback-thanks"><CheckCircle2/><span className="eyebrow">FEEDBACK RECEIVED</span><h1>Thank you for<br/><em>sharing your chapter.</em></h1><p>Your feedback has been shared privately with the institute.</p><Button variant="outline" onClick={()=>{setDone(false);setIndex(0);setAnswers({});}}>Submit another response</Button></section>;
  if(!q)return null;
  return <section className="feedback-page"><div className="feedback-top"><span>CLASSROOM REFLECTION</span><span>{String(index+1).padStart(2,'0')} / {questions.length}</span></div><progress className="feedback-progress" max={questions.length} value={index+1} aria-label="Feedback progress"/><form onSubmit={next} className="feedback-stage" key={q.id}><div className="question-index">{String(index+1).padStart(2,'0')}<span>{q.required?'Required':'Optional'}</span></div><h1>{q.label}</h1><FeedbackAnswer question={q} value={answers[q.id]} onChange={value=>{setAnswers({...answers,[q.id]:value});setError('');}}/>{error&&<p role="alert" className="text-destructive">{error}</p>}<div className="feedback-navigation"><Button variant="ghost" size="icon" type="button" disabled={index===0||busy} aria-label="Previous question" title="Previous question" onClick={()=>{setIndex(index-1);setError('');}}><ArrowLeft/></Button>{!q.required&&<Button type="button" variant="ghost" disabled={busy} onClick={skip}>Skip</Button>}<Button type="submit" variant="secondary" size="lg" disabled={busy}>{busy?'Sending…':index===questions.length-1?'Send feedback':'Continue'}<ArrowRight/></Button></div></form></section>;
}