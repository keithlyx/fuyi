import React, { useEffect, useRef, useState } from 'react';
import {
  AppState,
  BackHandler,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { GalleryExample } from '../gallery/domain';
import { Preview } from '../gallery/gallery';
import { Picture } from '../gallery/GalleryNotebook';
import { RecipeRevision } from '../recipes/domain';
import { settingFields } from '../recipes/form';
import { RecipeServices } from '../storage/nativeRecipeStorage';
import { RecipeConflictError } from '../storage/recipeStore';
import {
  differences,
  canCompareExamples,
  formatSetting,
  independentExamples,
  lightKey,
  lightOptions,
  linkedExamples,
  settingLabels,
} from './domain';

function Choice({
  label,
  onPress,
  disabled = false,
  selected = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  selected?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, disabled && styles.disabled]}
    >
      <Text style={styles.buttonText}>
        {label}
        {selected ? ' · Selected' : ''}
      </Text>
    </Pressable>
  );
}

function ComparePreview({
  example,
  services,
  label,
  onRelink,
}: {
  example: GalleryExample;
  services: RecipeServices;
  label: string;
  onRelink: () => void;
}) {
  const [attempt, setAttempt] = useState(0);
  const [preview, setPreview] = useState<Preview | null>(null);
  useEffect(() => {
    let live = true;
    setPreview(null);
    services.gallery
      .displayPreview(example.reference)
      .then(result => {
        if (live) {
          setPreview(result);
        }
      })
      .catch(() => {
        if (live) {
          setPreview({ state: 'offline' });
        }
      });
    return () => {
      live = false;
    };
  }, [example.reference, services, attempt]);

  return (
    <View style={styles.section}>
      {!preview && <Text style={styles.text}>Loading preview…</Text>}
      {preview?.state === 'available' && (
        <Picture
          uri={preview.uri}
          native={preview.native}
          durable
          label={label}
          onReady={state => {
            if (state !== 'available') {
              setPreview({
                state:
                  state === 'accessLost' || state === 'missing'
                    ? state
                    : 'offline',
              });
            }
          }}
        />
      )}
      {preview && preview.state !== 'available' && (
        <>
          <Text style={styles.text}>
            {preview.state === 'accessLost'
              ? 'Gallery access was lost. Relink the image in Field notes.'
              : preview.state === 'missing'
              ? 'The gallery image is missing. Relink it in Field notes.'
              : 'The gallery image is temporarily unavailable. Settings are still saved.'}
          </Text>
          <Choice
            label={'Retry ' + label}
            onPress={() => setAttempt(value => value + 1)}
          />
          <Choice
            label={'Open Field notes to relink ' + label}
            onPress={onRelink}
          />
        </>
      )}
    </View>
  );
}

export function Checklist({ revision }: { revision: RecipeRevision }) {
  const [checked, setChecked] = useState<readonly string[]>([]);
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.heading}>
        Manual checklist
      </Text>
      <Text style={styles.text}>
        {revision.name + ' · ' + revision.createdAt}
      </Text>
      <Text style={styles.text}>
        Set these on your X-M5 manually. Check the film simulation dial. Use C
        for menu-selected film simulations. Confirm the result on the camera.
      </Text>
      {settingFields.map(key => (
        <Pressable
          key={key}
          accessibilityRole="checkbox"
          accessibilityLabel={
            settingLabels[key] + ' ' + formatSetting(revision.settings[key])
          }
          accessibilityState={{ checked: checked.includes(key) }}
          onPress={() =>
            setChecked(previous =>
              previous.includes(key)
                ? previous.filter(item => item !== key)
                : [...previous, key],
            )
          }
          style={styles.check}
        >
          <Text style={styles.text}>
            {checked.includes(key) ? '✓ ' : '□ '}
            {settingLabels[key]} · {formatSetting(revision.settings[key])}
          </Text>
        </Pressable>
      ))}
      {Object.entries(revision.settings.extra).map(([key, value]) => (
        <Text key={key} style={styles.text}>
          {key + ' · Unknown (' + JSON.stringify(value) + ')'}
        </Text>
      ))}
      {!!revision.notes && (
        <Text style={styles.text}>{'Manual notes · ' + revision.notes}</Text>
      )}
      <Text style={styles.text}>
        Unknown values need your own confirmation.
      </Text>
    </View>
  );
}

export function CompareNotebook({
  services,
  startWithSaved = false,
  onExit,
  onBusy,
  onRefresh,
}: {
  services: RecipeServices;
  startWithSaved?: boolean;
  onExit: () => void;
  onBusy: (busy: boolean) => void;
  onRefresh: () => void;
}) {
  const options = lightOptions(
    linkedExamples(services.store.examples, services.store.revisions),
    services.store.preferences,
  );
  const [light, setLight] = useState(
    () =>
      (startWithSaved ? services.store.preferences[0]?.light : undefined) ??
      options[0] ??
      '',
  );
  const [leftId, setLeftId] = useState<string | null>(null);
  const [rightId, setRightId] = useState<string | null>(null);
  const [checklistId, setChecklistId] = useState<string | null>(() =>
    startWithSaved ? services.store.preferences[0]?.revisionId ?? null : null,
  );
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [foreground, setForeground] = useState(
    AppState.currentState !== 'background' &&
      AppState.currentState !== 'inactive',
  );
  const [previewEpoch, setPreviewEpoch] = useState(0);
  const running = useRef(false);
  const [, setVersion] = useState(0);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'background' || state === 'inactive') {
        setForeground(false);
        setPreviewEpoch(value => value + 1);
      } else if (state === 'active') {
        setForeground(true);
      }
    });
    return () => subscription.remove();
  }, []);
  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (!running.current) {
          onExit();
        }
        return true;
      },
    );
    return () => subscription.remove();
  }, [onExit]);

  const revisions = services.store.revisions;
  const examples = linkedExamples(services.store.examples, revisions).filter(
    item => lightKey(item.light) === lightKey(light),
  );
  const left = examples.find(item => item.id === leftId);
  const right = examples.find(item => item.id === rightId);
  const revisionFor = (example: GalleryExample | undefined) =>
    revisions.find(item => item.id === example?.revisionId);
  const leftRevision = revisionFor(left);
  const rightRevision = revisionFor(right);
  const preferred = services.store.preferences.find(
    item => lightKey(item.light) === lightKey(light),
  );
  const checklist = revisions.find(item => item.id === checklistId);
  const revisionTitle = (revision: RecipeRevision) =>
    revision.name +
    ' · Revision ' +
    (revisions
      .filter(item => item.recipeId === revision.recipeId)
      .findIndex(item => item.id === revision.id) +
      1);
  const labelFor = (example: GalleryExample) => {
    const revision = revisionFor(example);
    return (
      'Example ' +
      (examples.indexOf(example) + 1) +
      ' · ' +
      (revision ? revision.name + ' · ' + revision.createdAt : 'Unassigned') +
      (example.note.trim() ? ' · Observation: ' + example.note.trim() : '')
    );
  };

  async function prefer(revision: RecipeRevision) {
    if (running.current) {
      return;
    }
    running.current = true;
    setBusy(true);
    onBusy(true);
    setError('');
    try {
      await services.store.prefer(light, revision.id);
      setChecklistId(revision.id);
      setVersion(value => value + 1);
    } catch (err) {
      setError(
        err instanceof RecipeConflictError
          ? 'Saved data changed. Reload before choosing a preference.'
          : 'Could not save the preference. Your saved settings remain safe.',
      );
    } finally {
      running.current = false;
      setBusy(false);
      onBusy(false);
    }
  }

  async function reload() {
    if (running.current) {
      return;
    }
    running.current = true;
    setBusy(true);
    onBusy(true);
    try {
      await services.store.load();
      onRefresh();
      setLeftId(null);
      setRightId(null);
      setChecklistId(null);
      setError('');
      setVersion(value => value + 1);
    } catch {
      setError('Could not reload saved data. Nothing was changed.');
    } finally {
      running.current = false;
      setBusy(false);
      onBusy(false);
    }
  }

  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.heading}>
        Compare examples
      </Text>
      <Text style={styles.text}>Choose a light and two linked examples.</Text>
      {!options.length && (
        <Text style={styles.text}>
          Add linked examples with a light in Field notes first.
        </Text>
      )}
      {options.map(option => (
        <Choice
          key={lightKey(option)}
          label={'Light · ' + option}
          selected={lightKey(option) === lightKey(light)}
          disabled={busy}
          onPress={() => {
            setLight(option);
            setLeftId(null);
            setRightId(null);
            setChecklistId(null);
            setError('');
          }}
        />
      ))}
      {!canCompareExamples(examples) && (
        <Text style={styles.text}>
          Two different linked photos in this light are needed to compare.
        </Text>
      )}
      {canCompareExamples(examples) &&
        (['First', 'Second'] as const).map(side => (
          <View key={side} style={styles.section}>
            <Text accessibilityRole="header" style={styles.subheading}>
              {side + ' example'}
            </Text>
            {examples.map(example => {
              const other = side === 'First' ? right : left;
              const unavailable =
                !!other && !independentExamples(example, other);
              return (
                <Choice
                  key={example.id}
                  label={side + ' · ' + labelFor(example)}
                  selected={
                    example.id === (side === 'First' ? leftId : rightId)
                  }
                  disabled={busy || unavailable}
                  onPress={() => {
                    if (!unavailable) {
                      side === 'First'
                        ? setLeftId(example.id)
                        : setRightId(example.id);
                    }
                  }}
                />
              );
            })}
          </View>
        ))}
      {left &&
        right &&
        independentExamples(left, right) &&
        leftRevision &&
        rightRevision && (
          <>
            <Text style={styles.warning}>
              Settings and attribution are owner-recorded. Previews show current
              gallery content. Lighting and exposure can differ. These
              differences do not establish what caused the result.
            </Text>
            {(
              [
                ['First', left, leftRevision],
                ['Second', right, rightRevision],
              ] as const
            ).map(([side, example, revision]) => (
              <View key={side} style={styles.section}>
                <Text accessibilityRole="header" style={styles.subheading}>
                  {side + ' · ' + revisionTitle(revision)}
                </Text>
                {foreground && (
                  <ComparePreview
                    key={example.id + ':' + previewEpoch}
                    example={example}
                    services={services}
                    label={side + ' gallery preview'}
                    onRelink={onExit}
                  />
                )}
                {!!example.note && (
                  <Text style={styles.text}>
                    {'Observation · ' + example.note}
                  </Text>
                )}
                <Choice
                  label={'Prefer ' + side + ' revision'}
                  disabled={busy}
                  selected={preferred?.revisionId === revision.id}
                  onPress={() => prefer(revision)}
                />
              </View>
            ))}
            <Text accessibilityRole="header" style={styles.heading}>
              Recorded settings
            </Text>
            {differences(leftRevision, rightRevision).map((field, index) => (
              <View key={field.label + ':' + index} style={styles.field}>
                <Text style={styles.subheading}>
                  {field.label + ' · ' + field.status}
                </Text>
                <Text style={styles.text}>{'First · ' + field.left}</Text>
                <Text style={styles.text}>{'Second · ' + field.right}</Text>
              </View>
            ))}
          </>
        )}
      {preferred &&
        (() => {
          const revision = revisions.find(
            item => item.id === preferred.revisionId,
          );
          return revision ? (
            <View style={styles.section}>
              <Text accessibilityRole="header" style={styles.subheading}>
                {'Preferred for ' +
                  preferred.light +
                  ' · ' +
                  revisionTitle(revision)}
              </Text>
              <Choice
                label="Open preferred checklist"
                onPress={() => setChecklistId(revision.id)}
                disabled={busy}
              />
            </View>
          ) : null;
        })()}
      {checklist && <Checklist key={checklist.id} revision={checklist} />}
      {!!error && (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      )}
      {!!error && (
        <Choice label="Reload saved data" onPress={reload} disabled={busy} />
      )}
      <Choice label="Back to field notes" onPress={onExit} disabled={busy} />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  heading: { color: '#222222', fontSize: 28, fontWeight: '600' },
  subheading: { color: '#222222', fontSize: 18, fontWeight: '600' },
  text: { color: '#444444', fontSize: 17 },
  warning: {
    color: '#493c23',
    backgroundColor: '#eee5d2',
    padding: 12,
    fontSize: 17,
  },
  button: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    backgroundColor: '#303030',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    minHeight: 48,
    justifyContent: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '600',
    flexShrink: 1,
  },
  disabled: { opacity: 0.6 },
  field: {
    gap: 4,
    borderTopWidth: 1,
    borderColor: '#cccccc',
    paddingVertical: 10,
  },
  check: { minHeight: 48, justifyContent: 'center', paddingVertical: 8 },
  error: { color: '#8a2424', fontSize: 16 },
});
