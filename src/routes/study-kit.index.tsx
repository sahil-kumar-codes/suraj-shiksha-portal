import { createFileRoute } from '@tanstack/react-router';
import { StudySection } from '@/components/institute';
import { pageHead } from '@/lib/study-kit';
export const Route = createFileRoute('/study-kit/')({ head: () => pageHead('Study Kit', 'Download class-wise worksheets, notes, sample papers and books for free at Suraj Shiksha Institute. No sign-up or membership needed.'), component: StudyKit });
function StudyKit() { return <><div className="page-intro"><span className="eyebrow"><span /> LEARN · PRACTISE · GROW</span><h1>Interactive Study Kit</h1><p>Every worksheet, note, sample paper and book in the Study Kit is completely free for Classes 1st to 12th. Pick your class, choose a subject, and open the PDF — no sign-up required.</p></div><StudySection /></>; }