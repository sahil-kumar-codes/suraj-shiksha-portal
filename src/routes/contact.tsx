import { createFileRoute } from '@tanstack/react-router';
import { ContactDetails } from '@/components/institute';
import { pageHead } from '@/lib/study-kit';
import { Button } from '@/components/ui/button';
import { ArrowUpRight } from 'lucide-react';
export const Route = createFileRoute('/contact')({ head: () => pageHead('Contact', 'Contact Suraj Shiksha Institute at +91 8800646398. Visit Roshanara Road, Near Clock Tower, Subzi Mandi, Delhi - 110007.'), component: Contact });
function Contact() { return <><div className="page-intro"><span className="eyebrow"><span /> CONNECT & LEARN</span><h1>Book Your Free Demo Class</h1><p>Visit our institute on Roshanara Road, Delhi, or request an in-person academic counseling session.</p></div><div className="page-content"><ContactDetails /><div className="demo-enquiry"><h2>Book Free Demo Class</h2><Button asChild><a href="https://wa.me/918800646398?text=Hello%2C%20I%20would%20like%20to%20book%20a%20free%20demo%20class." target="_blank" rel="noreferrer">Book Free Demo Class <ArrowUpRight /></a></Button></div></div></>; }