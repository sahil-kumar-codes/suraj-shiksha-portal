export interface PublicStudyResource {
  id: string;
  title: string;
  category: string;
  class_number: number;
  stream: string;
  subject: string;
  is_free: boolean;
  created_at: string;
}

export interface PublicStudyResourceWithPath extends PublicStudyResource {
  storage_path: string | null;
}

export function attachFreeResourcePaths(
  catalog: readonly PublicStudyResource[],
  freePaths: readonly { id: string; storage_path: string }[],
): PublicStudyResourceWithPath[] {
  const pathsById = new Map(freePaths.map(({ id, storage_path }) => [id, storage_path]));

  // The Study Kit is fully free: every published PDF gets its file path so
  // anyone can open it without sign-up or membership.
  return catalog.map((resource) => ({
    ...resource,
    storage_path: pathsById.get(resource.id) ?? null,
  }));
}