import { GalleryExample } from '../gallery/domain';
import { RecipeRevision, Setting } from '../recipes/domain';
import { SettingField, settingFields } from '../recipes/form';

export interface LightPreference {
  readonly light: string;
  readonly revisionId: string;
}

export function lightKey(light: string): string {
  return light.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function parsePreference(value: unknown): LightPreference {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Invalid light preference');
  }
  const data = value as Record<string, unknown>;
  if (
    Object.keys(data).some(key => key !== 'light' && key !== 'revisionId') ||
    typeof data.light !== 'string' ||
    !lightKey(data.light) ||
    typeof data.revisionId !== 'string' ||
    !data.revisionId.trim()
  ) {
    throw new Error('Invalid light preference');
  }
  return Object.freeze({
    light: data.light.trim(),
    revisionId: data.revisionId,
  });
}

export const settingLabels: Record<SettingField, string> = {
  simulation: 'Film simulation',
  whiteBalance: 'White balance',
  redShift: 'Red shift',
  blueShift: 'Blue shift',
  dynamicRange: 'Dynamic range',
  highlight: 'Highlight',
  shadow: 'Shadow',
  color: 'Color',
  sharpness: 'Sharpness',
  noiseReduction: 'Noise reduction',
  clarity: 'Clarity',
  grainRoughness: 'Grain roughness',
  grainSize: 'Grain size',
  colorChrome: 'Color Chrome Effect',
  colorChromeFxBlue: 'Color Chrome FX Blue',
  kelvin: 'Kelvin',
};

export function formatSetting(setting: Setting<string | number>): string {
  if (setting.kind === 'known') {
    return String(setting.value);
  }
  return setting.raw === undefined
    ? 'Unknown'
    : 'Unknown (' + JSON.stringify(setting.raw) + ')';
}

export interface FieldDifference {
  readonly label: string;
  readonly left: string;
  readonly right: string;
  readonly status: 'Changed' | 'Unchanged' | 'Unknown';
}

export function differences(
  left: RecipeRevision,
  right: RecipeRevision,
): readonly FieldDifference[] {
  const fields: FieldDifference[] = settingFields.map(key => {
    const a = left.settings[key];
    const b = right.settings[key];
    return {
      label: settingLabels[key],
      left: formatSetting(a),
      right: formatSetting(b),
      status:
        a.kind === 'unknown' || b.kind === 'unknown'
          ? 'Unknown'
          : a.value === b.value
          ? 'Unchanged'
          : 'Changed',
    };
  });
  const extras = new Set([
    ...Object.keys(left.settings.extra),
    ...Object.keys(right.settings.extra),
  ]);
  for (const key of extras) {
    const raw = (revision: RecipeRevision) =>
      Object.prototype.hasOwnProperty.call(revision.settings.extra, key)
        ? 'Unknown (' + JSON.stringify(revision.settings.extra[key]) + ')'
        : 'Unknown';
    fields.push({
      label: key,
      left: raw(left),
      right: raw(right),
      status: 'Unknown',
    });
  }
  return fields;
}

export function linkedExamples(
  examples: readonly GalleryExample[],
  revisions: readonly RecipeRevision[],
): readonly GalleryExample[] {
  const ids = new Set(revisions.map(item => item.id));
  return examples.filter(
    item =>
      item.revisionId !== null &&
      ids.has(item.revisionId) &&
      !!lightKey(item.light),
  );
}

export function independentExamples(
  a: GalleryExample,
  b: GalleryExample,
): boolean {
  return a.id !== b.id && a.reference !== b.reference;
}

export function canCompareExamples(
  examples: readonly GalleryExample[],
): boolean {
  const photosByLight = new Map<string, Set<string>>();
  for (const example of examples) {
    const key = lightKey(example.light);
    const photos = photosByLight.get(key) ?? new Set<string>();
    photos.add(example.reference);
    if (photos.size >= 2) {
      return true;
    }
    photosByLight.set(key, photos);
  }
  return false;
}

export function lightOptions(
  examples: readonly GalleryExample[],
  preferences: readonly LightPreference[],
): string[] {
  const lights = new Map<string, string>();
  for (const item of [...examples, ...preferences]) {
    const key = lightKey(item.light);
    if (key && !lights.has(key)) {
      lights.set(key, item.light.trim());
    }
  }
  return Array.from(lights.values());
}
