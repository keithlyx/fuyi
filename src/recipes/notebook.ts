import { GalleryExample } from '../gallery/domain';
import { LightPreference } from '../compare/domain';
import { RecipeRevision, Setting } from './domain';

export const NOTES_PAGE_SIZE = 3;

export function revisionNumber(
  revision: RecipeRevision,
  revisions: readonly RecipeRevision[],
) {
  return (
    revisions
      .filter(item => item.recipeId === revision.recipeId)
      .findIndex(item => item.id === revision.id) + 1
  );
}

export function revisionTitle(
  revision: RecipeRevision,
  revisions: readonly RecipeRevision[],
) {
  return revision.name + ' · Revision ' + revisionNumber(revision, revisions);
}

function matches(query: string, values: readonly string[]) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const text = values.join(' ').toLowerCase();
  return words.every(word => text.includes(word));
}

export function searchRecipes(
  revisions: readonly RecipeRevision[],
  query: string,
) {
  const heads = new Map<string, RecipeRevision>();
  revisions.forEach(item => heads.set(item.recipeId, item));
  return Array.from(heads.values()).filter(item => matches(query, [item.name]));
}

export function searchExamples(
  examples: readonly GalleryExample[],
  revisions: readonly RecipeRevision[],
  query: string,
) {
  const byId = new Map(revisions.map(item => [item.id, item]));
  return examples.filter(item => {
    const revision = item.revisionId ? byId.get(item.revisionId) : undefined;
    return matches(query, [
      item.light,
      item.note,
      revision?.name ?? '',
      revision ? 'Revision ' + revisionNumber(revision, revisions) : '',
      revision?.createdAt ?? '',
    ]);
  });
}

export function savedLightsFor(
  recipeId: string,
  revisions: readonly RecipeRevision[],
  preferences: readonly LightPreference[],
) {
  const ids = new Set(
    revisions.filter(item => item.recipeId === recipeId).map(item => item.id),
  );
  return preferences.filter(item => ids.has(item.revisionId));
}

export function summarySetting(setting: Setting<string | number>) {
  return setting.kind === 'known' ? String(setting.value) : 'Unknown';
}
