import { createFileRoute } from '@tanstack/react-router';
import { pageHead } from '@/lib/study-kit';
import { philosophyIntro, philosophyQuote, principles } from '@/lib/institute-content';
export const Route = createFileRoute('/why-us')({ head: () => pageHead('Why Us', 'Discover the learning philosophy behind Suraj Shiksha Institute, Delhi.'), component: WhyUs });
function WhyUs() { return <><div className="page-intro"><span className="eyebrow"><span /> INSTITUTE PHILOSOPHY</span><h1>Why Suraj Shiksha?</h1><p>{philosophyIntro}</p></div><div className="page-content"><blockquote className="philosophy-quote">“{philosophyQuote}”</blockquote><div className="principles-grid">{principles.map((p, i) => <div className="principle" key={p.title}><span>0{i + 1} · {p.label}</span><h2>{p.title}</h2><p>{p.text}</p></div>)}</div></div></>; }
