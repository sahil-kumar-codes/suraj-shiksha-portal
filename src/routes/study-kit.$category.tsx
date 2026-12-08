import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, ChevronRight, Files } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MaterialResults } from '@/components/material-results';
import { categories, classes, streams, getSubjects, pageHead, requiresStream } from '@/lib/study-kit';
export const Route = createFileRoute('/study-kit/$category')({
  loader: ({ params }) => { const category = categories.find(c => c.slug === params.category); if (!category) throw notFound(); return category; },
  head: ({ loaderData }) => pageHead(loaderData?.name ?? 'Study material unavailable', loaderData ? `Find ${loaderData.name.toLowerCase()} by class, stream and subject at Suraj Shiksha Institute, Delhi.` : 'The requested study material category is unavailable.'),
  component: MaterialPage,
});
function MaterialPage() { const category = Route.useLoaderData(); return <MaterialPicker key={category.slug} category={category} />; }
function MaterialPicker({ category }: { category: (typeof categories)[number] }) {
  const [classNumber, setClassNumber] = useState(0); const [stream, setStream] = useState(''); const [subject, setSubject] = useState('');
  const needsStream = requiresStream(classNumber);
  const step = !classNumber ? 'class' : needsStream && !stream ? 'stream' : !subject ? 'subject' : 'pdf';
  const reset = () => { if (subject) setSubject(''); else if (stream) setStream(''); else setClassNumber(0); };
  return <><div className="page-intro"><span className="eyebrow"><span /> YOUR STUDY KIT</span><h1>{category.name}</h1><p>{category.description}</p></div><div className="page-content"><div className="breadcrumbs"><Link to="/study-kit">Study Kit</Link><ChevronRight size={14} /><span>{category.name}</span></div><div className="selection-steps">{['class', ...(needsStream ? ['stream'] : []), 'subject', 'pdf'].map((item, i) => <span className={step === item ? 'current' : ''} key={item}><b>{i + 1}</b>{item === 'pdf' ? 'PDFs' : item.charAt(0).toUpperCase() + item.slice(1)}</span>)}</div>{classNumber > 0 && <div className="selected-summary"><span>Class {classNumber}</span>{stream && <span>{stream}</span>}{subject && <span>{subject}</span>}<Button variant="ghost" size="sm" onClick={reset}><ArrowLeft /> Back</Button><Button variant="link" size="sm" onClick={() => { setClassNumber(0); setStream(''); setSubject(''); }}>Start again</Button></div>}{step === 'class' && <><h2 className="selection-label">Which class are you in?</h2><div className="selection-options">{classes.map(c => <Button key={c} variant="outline" onClick={() => setClassNumber(c)}>Class {c}<ArrowUpRight /></Button>)}</div></>}{step === 'stream' && <><h2 className="selection-label">Choose your stream</h2><div className="selection-options">{streams.map(s => <Button key={s} variant="outline" onClick={() => setStream(s)}>{s}<ArrowUpRight /></Button>)}</div></>}{step === 'subject' && <><h2 className="selection-label">Choose your subject</h2><div className="selection-options">{getSubjects(classNumber, stream).map(s => <Button key={s} variant="outline" onClick={() => setSubject(s)}>{s}<ArrowUpRight /></Button>)}</div></>}{step === 'pdf' && <MaterialResults category={category} classNumber={classNumber} stream={stream} subject={subject} />}</div></>;
}