import { createFileRoute } from '@tanstack/react-router';
import { StudySection } from '@/components/institute';
import { pageHead } from '@/lib/study-kit';
export const Route = createFileRoute('/study-kit/')({ head: () => pageHead('Study Kit', 'Explore class-wise worksheets, notes, sample papers and books at Suraj Shiksha Institute.'), component: StudyKit });
function StudyKit() { return <><div className="page-intro"><span className="eyebrow"><span /> LEARN · PRACTISE · GROW</span><h1>Interactive Study Kit</h1></div><StudySection /></>; }