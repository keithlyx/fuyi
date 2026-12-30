import {
  finishChoices,
  finishFields,
  FinishField,
  numericFields,
  NumericField,
  RecipeSettings,
  Setting,
  simulationName,
  simulations,
  whiteBalances,
} from './domain';
import { parseSafeNumber } from './safeNumber';

export type SettingField =
  | 'simulation'
  | 'whiteBalance'
  | NumericField
  | FinishField;
export const settingFields: readonly SettingField[] = [
  'simulation',
  'whiteBalance',
  ...numericFields,
  ...finishFields,
];
export type SettingForm = Record<SettingField, string>;

export function settingsToForm(settings: RecipeSettings): SettingForm {
  return Object.fromEntries(
    settingFields.map(key => {
      const item = settings[key];
      const value =
        item.kind === 'known'
          ? String(item.value)
          : item.raw === undefined
          ? ''
          : typeof item.raw === 'string'
          ? item.raw
          : JSON.stringify(item.raw);
      return [key, value];
    }),
  ) as SettingForm;
}

function choice<T extends string>(
  text: string,
  options: readonly T[],
): Setting<T> {
  const value = options.find(
    option => option.toLowerCase() === text.toLowerCase(),
  );
  return value
    ? { kind: 'known', value }
    : text
    ? { kind: 'unknown', raw: text }
    : { kind: 'unknown' };
}

export function formToSettings(
  form: SettingForm,
  original: RecipeSettings,
): RecipeSettings {
  const initial = settingsToForm(original);
  const result = { ...original };
  for (const key of settingFields) {
    if (form[key] === initial[key]) {
      continue;
    }
    const value = form[key].trim();
    if (key === 'simulation') {
      const simulation = simulationName(value);
      result.simulation = simulation
        ? { kind: 'known', value: simulation }
        : choice(value, simulations);
    } else if (key === 'whiteBalance') {
      result.whiteBalance = choice(value, whiteBalances);
    } else if (key in finishChoices) {
      const field = key as FinishField;
      const selected = choice(value, finishChoices[field] as readonly string[]);
      if (selected.kind === 'unknown' && selected.raw !== undefined) {
        throw new Error('Choose a listed finish setting or leave it blank.');
      }
      Object.assign(result, { [field]: selected });
    } else {
      try {
        const number = value ? parseSafeNumber(value) : undefined;
        if (
          key === 'kelvin' &&
          number !== undefined &&
          (!Number.isInteger(number) ||
            number < 2500 ||
            number > 10000 ||
            number % 10 !== 0)
        ) {
          throw new Error('Invalid Kelvin');
        }
        result[key as NumericField] =
          number !== undefined
            ? { kind: 'known', value: number }
            : { kind: 'unknown' };
      } catch {
        throw new Error(
          key === 'kelvin'
            ? 'Kelvin must be 2500–10000 in multiples of 10, or blank.'
            : 'Numeric settings must be safe, precise numbers or left blank.',
        );
      }
    }
  }
  return result;
}
