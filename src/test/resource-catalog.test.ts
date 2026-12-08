import { describe, expect, it } from 'vitest';
import { attachFreeResourcePaths, type PublicStudyResource } from '@/lib/resource-catalog';

const catalogue: PublicStudyResource[] = [
  { id: 'free-resource', title: 'Free notes', category: 'notes', class_number: 8, stream: '', subject: 'English', is_free: true, created_at: '2026-01-01T00:00:00Z' },
  { id: 'member-resource', title: 'Member notes', category: 'notes', class_number: 8, stream: '', subject: 'English', is_free: false, created_at: '2026-01-02T00:00:00Z' },
];

describe('public Study Kit catalogue', () => {
  it('keeps file paths for free PDFs available to everyone', () => {
    const resources = attachFreeResourcePaths(catalogue, [{ id: 'free-resource', storage_path: 'free.pdf' }]);
    expect(resources.find((resource) => resource.id === 'free-resource')?.storage_path).toBe('free.pdf');
  });

  it('never includes member-only file paths in the public catalogue', () => {
    const resources = attachFreeResourcePaths(catalogue, [{ id: 'member-resource', storage_path: 'private.pdf' }]);
    expect(resources.find((resource) => resource.id === 'member-resource')?.storage_path).toBeNull();
  });
});