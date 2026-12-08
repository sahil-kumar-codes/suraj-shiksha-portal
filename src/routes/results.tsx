import { createFileRoute } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { ArrowUpRight } from 'lucide-react';
import { pageHead } from '@/lib/study-kit';
export const Route = createFileRoute('/results')({ head: () => pageHead('Results', 'Student results and academic milestones at Suraj Shiksha Institute, Delhi.'), component: Results });
function Results() { return <><div className="page-intro"><span className="eyebrow"><span /> RESULTS & STATISTICS</span><h1>Results & Statistics</h1><p>Behind every result is a student’s effort, curiosity, and determination.</p></div><div className="page-content"><div className="notice"><h2>Student results are coming soon.</h2><p>Verified academic results have not been published here yet. Contact the institute for information about student achievements.</p><Button asChild><a href="https://wa.me/918800646398" target="_blank" rel="noreferrer">Enquire about results <ArrowUpRight /></a></Button></div></div></>; }