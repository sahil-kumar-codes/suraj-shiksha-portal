import { createFileRoute } from "@tanstack/react-router";
import { Link } from '@tanstack/react-router';
import { ArrowUpRight, BookOpen, CheckCircle2, GraduationCap, HeartHandshake, MapPin, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StudySection } from '@/components/institute';
import { pageHead } from '@/lib/study-kit';
import classroom from '@/assets/classroom.jpg';

export const Route = createFileRoute("/")({
  head: () => pageHead('Suraj Shiksha Institute, Delhi', 'A brighter chapter begins at Suraj Shiksha Institute, Roshanara Road, Delhi. Explore worksheets, notes, sample papers and books by class and subject.'),
  component: Index,
});

function Hero() {
  return (
    <section className="hero">
      <img className="hero-image" src={classroom} alt="A teacher guiding students in the classroom" />
      <div className="hero-content">
        <span className="eyebrow"><span /> SURAJ SHIKSHA · SUNLIGHT OF EDUCATION</span>
        <h1>Suraj Shiksha<br />Institute.<br /><em>Har Class. Har Chapter.<br />Ek Connected<br />Learning Journey.</em></h1>
        <p className="hero-description">Free interactive Study Kit for Classes 1st to 12th. Download Worksheets, Reference Books, Revision Notes, and Sample Papers — no sign-up needed.</p>
        <div className="hero-actions"><Button asChild variant="outline"><Link to="/contact">Book Free Demo <ArrowUpRight /></Link></Button></div>
        <div className="hero-note"><MapPin size={13} /> Roshanara Road, Delhi · Your neighbourhood learning partner</div>
      </div>
      <div className="hero-tag"><Sparkles /><span>Small steps. Bright futures.<small>Learning together, growing every day.</small></span></div>
    </section>
  );
}

function Index() {
  return <><Hero /><div className="value-strip">{[{ icon: GraduationCap, text: 'Concepts before shortcuts' }, { icon: HeartHandshake, text: 'Guidance that feels personal' }, { icon: BookOpen, text: 'Resources for every chapter' }, { icon: CheckCircle2, text: 'Confidence beyond the classroom' }].map(({ icon: Icon, text }) => <div key={text} className="value-item"><Icon /><span>{text}</span></div>)}</div><StudySection /><section className="next-band"><div><h2>Book Your Free Demo Class</h2><p>Visit our institute on Roshanara Road, Delhi, or request an in-person academic counseling session.</p></div><Button asChild variant="secondary"><a href="https://wa.me/918800646398" target="_blank" rel="noreferrer">Connect on WhatsApp <ArrowUpRight /></a></Button></section></>;
}
