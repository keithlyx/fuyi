export type JsonValue =
  | null
  | boolean
  | number
  | string
  | readonly JsonValue[]
  | { readonly [key: string]: JsonValue };

export type Setting<T> =
  | { readonly kind: 'known'; readonly value: T }
  | { readonly kind: 'unknown'; readonly raw?: JsonValue };

export const simulations = [
  'Provia',
  'Velvia',
  'Astia',
  'Classic Chrome',
  'Classic Negative',
  'Acros',
  'Monochrome',
  'Sepia',
  'Reala Ace',
  'Nostalgic Neg.',
  'Eterna',
  'Eterna Bleach Bypass',
  'Pro Neg. Std',
  'Pro Neg. Hi',
  'Acros + Ye',
  'Acros + R',
  'Acros + G',
  'Monochrome + Ye',
  'Monochrome + R',
  'Monochrome + G',
] as const;
export type Simulation = (typeof simulations)[number];

export function simulationName(value: string): Simulation | undefined {
  const normalize = (text: string) =>
    text.toLowerCase().replace(/[^a-z0-9]/g, '');
  const key = normalize(value);
  const aliases: Record<string, Simulation> = {
    proviastandard: 'Provia',
    velviavivid: 'Velvia',
    astiasoft: 'Astia',
  };
  if (Object.prototype.hasOwnProperty.call(aliases, key)) {
    return aliases[key];
  }
  if (key === 'classicneg') {
    return 'Classic Negative';
  }
  if (key === 'eternacinema') {
    return 'Eterna';
  }
  return simulations.find(name => normalize(name) === key);
}
export const whiteBalances = [
  'Auto',
  'Daylight',
  'Shade',
  'Fluorescent',
  'Incandescent',
  'Underwater',
  'Color temperature',
] as const;
export const numericFields = [
  'redShift',
  'blueShift',
  'dynamicRange',
  'highlight',
  'shadow',
  'color',
  'sharpness',
  'noiseReduction',
  'clarity',
  'kelvin',
] as const;
export const finishChoices = {
  grainRoughness: ['Off', 'Weak', 'Strong'],
  grainSize: ['Small', 'Large'],
  colorChrome: ['Off', 'Weak', 'Strong'],
  colorChromeFxBlue: ['Off', 'Weak', 'Strong'],
} as const;
export type FinishField = keyof typeof finishChoices;
export const finishFields = Object.keys(finishChoices) as FinishField[];
export type NumericField = (typeof numericFields)[number];
export type RecipeSettings = Readonly<
  {
    simulation: Setting<(typeof simulations)[number]>;
    whiteBalance: Setting<(typeof whiteBalances)[number]>;
    extra: Readonly<Record<string, JsonValue>>;
  } & Record<NumericField, Setting<number>> & {
      [K in FinishField]: Setting<(typeof finishChoices)[K][number]>;
    }
>;

export interface RecipeInput {
  readonly name: string;
  readonly settings: RecipeSettings;
  readonly notes: string;
}

export interface RecipeRevision extends RecipeInput {
  readonly id: string;
  readonly recipeId: string;
  readonly parentId: string | null;
  readonly createdAt: string;
}

function freeze<T>(value: T): T {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Invalid recipe data');
  }
  return value as Record<string, unknown>;
}

function requireKeys(
  data: Record<string, unknown>,
  allowed: readonly string[],
) {
  if (Object.keys(data).some(key => !allowed.includes(key))) {
    throw new Error('Unrecognized recipe metadata');
  }
}

function string(value: unknown): string {
  if (typeof value !== 'string') {
    throw new Error('Invalid recipe text');
  }
  return value;
}

function identifier(value: unknown): string {
  const id = string(value);
  if (!id.trim()) {
    throw new Error('Invalid recipe ID');
  }
  return id;
}

function json(value: unknown): JsonValue {
  if (
    value === null ||
    typeof value === 'string' ||
    typeof value === 'boolean'
  ) {
    return value;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map(json);
  }
  const entries = Object.entries(object(value)).map(([key, item]) => [
    key,
    json(item),
  ]);
  return Object.fromEntries(entries);
}

function setting<T>(
  value: unknown,
  valid: (item: unknown) => item is T,
): Setting<T> {
  const item = object(value);
  requireKeys(
    item,
    item.kind === 'known' ? ['kind', 'value'] : ['kind', 'raw'],
  );
  if (item.kind === 'known' && valid(item.value)) {
    return { kind: 'known', value: item.value };
  }
  if (item.kind === 'unknown') {
    return item.raw === undefined
      ? { kind: 'unknown' }
      : { kind: 'unknown', raw: json(item.raw) };
  }
  throw new Error('Invalid recipe setting');
}

function member<T extends string>(values: readonly T[]) {
  return (item: unknown): item is T =>
    typeof item === 'string' && values.includes(item as T);
}

const finite = (item: unknown): item is number =>
  typeof item === 'number' && Number.isFinite(item);

export function emptySettings(): RecipeSettings {
  const numbers = Object.fromEntries(
    numericFields.map(key => [key, { kind: 'unknown' }]),
  ) as Record<NumericField, Setting<number>>;
  return freeze({
    ...numbers,
    ...(Object.fromEntries(
      finishFields.map(key => [key, { kind: 'unknown' }]),
    ) as Pick<RecipeSettings, FinishField>),
    simulation: { kind: 'unknown' },
    whiteBalance: { kind: 'unknown' },
    extra: {},
  });
}

export function parseSettings(value: unknown): RecipeSettings {
  const data = object(value);
  const allowed = new Set<string>([
    'simulation',
    'whiteBalance',
    'extra',
    ...numericFields,
    ...finishFields,
  ]);
  if (Object.keys(data).some(key => !allowed.has(key))) {
    throw new Error('Unrecognized recipe settings schema');
  }
  const numbers = Object.fromEntries(
    numericFields.map(key => [
      key,
      data[key] === undefined && key === 'kelvin'
        ? { kind: 'unknown' }
        : setting(data[key], finite),
    ]),
  ) as Record<NumericField, Setting<number>>;
  const extra = Object.fromEntries(
    Object.entries(object(data.extra)).map(([key, item]) => [key, json(item)]),
  );
  const simulation = setting(data.simulation, member(simulations));
  return freeze({
    ...numbers,
    ...(Object.fromEntries(
      finishFields.map(key => [
        key,
        data[key] === undefined
          ? { kind: 'unknown' }
          : setting(data[key], member(finishChoices[key] as readonly string[])),
      ]),
    ) as Pick<RecipeSettings, FinishField>),
    simulation,
    whiteBalance: setting(data.whiteBalance, member(whiteBalances)),
    extra,
  });
}

export function parseRevision(value: unknown): RecipeRevision {
  const data = object(value);
  requireKeys(data, [
    'id',
    'recipeId',
    'parentId',
    'createdAt',
    'name',
    'notes',
    'settings',
  ]);
  const name = string(data.name);
  const createdAt = string(data.createdAt);
  if (!name.trim() || !Number.isFinite(Date.parse(createdAt))) {
    throw new Error('A recipe needs a name and valid creation date');
  }
  return freeze({
    id: identifier(data.id),
    recipeId: identifier(data.recipeId),
    parentId: data.parentId === null ? null : identifier(data.parentId),
    createdAt,
    name,
    notes: string(data.notes),
    settings: parseSettings(data.settings),
  });
}

export function createRecipe(
  input: RecipeInput,
  recipeId: string,
  id: string,
  createdAt: string,
): RecipeRevision {
  // Normalize an explicitly supplied name for a new recipe. Decoding and
  // editing stored revisions must retain the original unknown designation.
  const simulation = input.settings.simulation;
  const recognized =
    simulation.kind === 'unknown' && typeof simulation.raw === 'string'
      ? simulationName(simulation.raw)
      : undefined;
  return parseRevision({
    ...input,
    settings: recognized
      ? { ...input.settings, simulation: { kind: 'known', value: recognized } }
      : input.settings,
    name: input.name.trim(),
    recipeId,
    id,
    parentId: null,
    createdAt,
  });
}

export function editRecipe(
  parent: RecipeRevision,
  input: RecipeInput,
  id: string,
  createdAt: string,
): RecipeRevision {
  return parseRevision({
    ...input,
    name: input.name.trim(),
    recipeId: parent.recipeId,
    parentId: parent.id,
    id,
    createdAt,
  });
}

export function validateHistory(revisions: readonly RecipeRevision[]): void {
  const ids = new Set<string>();
  const heads = new Map<string, string>();
  for (const revision of revisions) {
    if (
      ids.has(revision.id) ||
      (heads.get(revision.recipeId) ?? null) !== revision.parentId
    ) {
      throw new Error('Invalid recipe history or stale parent');
    }
    ids.add(revision.id);
    heads.set(revision.recipeId, revision.id);
  }
}

function legacySetting<T>(
  value: unknown,
  valid: (item: unknown) => item is T,
): Setting<T> {
  if (valid(value)) {
    return { kind: 'known', value };
  }
  return value === undefined
    ? { kind: 'unknown' }
    : {
        kind: 'unknown',
        raw: json(value),
      };
}

export function migrateLegacyRecipe(value: unknown): RecipeRevision {
  const data = object(value);
  requireKeys(data, ['id', 'name', 'notes', 'createdAt', 'settings']);
  const id = identifier(data.id);
  const old = object(data.settings);
  const knownKeys = new Set<string>([
    'simulation',
    'whiteBalance',
    ...numericFields.filter(key => key !== 'kelvin'),
  ]);
  const numbers = Object.fromEntries(
    numericFields.map(key => [
      key,
      legacySetting(key === 'kelvin' ? undefined : old[key], finite),
    ]),
  ) as Record<NumericField, Setting<number>>;
  const extra = Object.fromEntries(
    Object.entries(old)
      .filter(([key]) => !knownKeys.has(key))
      .map(([key, item]) => [key, json(item)]),
  );
  return parseRevision({
    id: `${id}:v0`,
    recipeId: id,
    parentId: null,
    createdAt: string(data.createdAt),
    name: string(data.name),
    notes: data.notes === undefined ? '' : string(data.notes),
    settings: {
      ...numbers,
      ...Object.fromEntries(
        finishFields.map(key => [key, { kind: 'unknown' }]),
      ),
      simulation: legacySetting(old.simulation, member(simulations)),
      whiteBalance: legacySetting(old.whiteBalance, member(whiteBalances)),
      extra,
    },
  });
}
