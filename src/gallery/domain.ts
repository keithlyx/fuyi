export type MediaReference = string & {
  readonly __mediaReference: unique symbol;
};

export interface GalleryExample {
  readonly id: string;
  readonly reference: MediaReference;
  readonly revisionId: string | null;
  readonly light: string;
  readonly note: string;
}

export function mediaReference(value: unknown): MediaReference {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error('Invalid media reference');
  }
  return value as MediaReference;
}

export function parseExample(value: unknown): GalleryExample {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Invalid gallery example');
  }
  const data = value as Record<string, unknown>;
  if (
    Object.keys(data).some(
      key => !['id', 'reference', 'revisionId', 'light', 'note'].includes(key),
    ) ||
    typeof data.id !== 'string' ||
    !data.id.trim() ||
    !(
      data.revisionId === null ||
      (typeof data.revisionId === 'string' && !!data.revisionId.trim())
    ) ||
    typeof data.light !== 'string' ||
    typeof data.note !== 'string'
  ) {
    throw new Error('Invalid gallery example');
  }
  return Object.freeze({
    id: data.id,
    reference: mediaReference(data.reference),
    revisionId: data.revisionId,
    light: data.light,
    note: data.note,
  });
}

export function validateExamples(
  examples: readonly GalleryExample[],
  revisionIds: ReadonlySet<string>,
) {
  const ids = new Set<string>();
  const pairs = new Set<string>();
  for (const example of examples) {
    const pair = JSON.stringify([example.reference, example.revisionId]);
    if (
      ids.has(example.id) ||
      pairs.has(pair) ||
      (example.revisionId !== null && !revisionIds.has(example.revisionId))
    ) {
      throw new Error('Duplicate or invalid gallery association');
    }
    ids.add(example.id);
    pairs.add(pair);
  }
}
