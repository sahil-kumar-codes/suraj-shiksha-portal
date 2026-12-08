export const categories = [
  { slug: 'worksheets', name: 'Worksheets', description: 'Chapter-wise numericals and conceptual worksheets to master problem-solving skills.' },
  { slug: 'notes', name: 'Notes', description: 'Crisp formula cheat-sheets, key definitions, and chapter summaries for rapid board recall.' },
  { slug: 'sample-papers', name: 'Sample Papers', description: 'Full-length CBSE pattern mock examination papers with marking scheme solutions.' },
  { slug: 'books', name: 'Books', description: 'Comprehensive digital textbooks and NCERT reference chapter manuals for in-depth clarity.' },
] as const;
export const classes = [6, 7, 8, 9, 10, 11, 12];
export const streams = ['Science (PCM)', 'Science (PCB)', 'Commerce', 'Humanities'];
export function requiresStream(classNumber: number) { return classNumber === 11 || classNumber === 12; }
export function getSubjects(classNumber: number, stream: string) {
  if (!requiresStream(classNumber)) return ['Mathematics', 'Science', 'English', 'Hindi', 'Social Science'];
  if (!stream) return [];
  if (stream === 'Science (PCM)') return ['Physics', 'Chemistry', 'Mathematics', 'English'];
  if (stream === 'Science (PCB)') return ['Physics', 'Chemistry', 'Biology', 'English'];
  if (stream === 'Commerce') return ['Accountancy', 'Business Studies', 'Economics', 'Mathematics', 'English'];
  if (stream === 'Humanities') return ['History', 'Political Science', 'Geography', 'Economics', 'English'];
  return [];
}
export function pageHead(title: string, description: string) {
  return { meta: [{ title: `${title} | Suraj Shiksha Institute` }, { name: 'description', content: description }, { property: 'og:title', content: `${title} | Suraj Shiksha Institute` }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] };
}