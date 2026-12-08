import { describe, expect, it } from 'vitest';
import { categories, getSubjects, requiresStream } from '@/lib/study-kit';
describe('Study Kit selection rules', () => {
  it('offers the four requested material categories', () => { expect(categories.map(c => c.slug)).toEqual(['worksheets', 'notes', 'sample-papers', 'books']); });
  it('requires a stream before subjects for class 11', () => { expect(requiresStream(11)).toBe(true); expect(getSubjects(11, '')).toEqual([]); expect(getSubjects(11, 'Science (PCM)')).toContain('Physics'); });
  it('requires a stream before subjects for class 12', () => { expect(requiresStream(12)).toBe(true); expect(getSubjects(12, '')).toEqual([]); expect(getSubjects(12, 'Commerce')).toContain('Accountancy'); });
  it('moves directly from class 10 to subjects', () => { expect(requiresStream(10)).toBe(false); expect(getSubjects(10, '')).toContain('Mathematics'); });
});