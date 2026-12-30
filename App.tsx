import React, {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  Alert,
  BackHandler,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  createRecipe,
  editRecipe,
  emptySettings,
  finishChoices,
  FinishField,
  RecipeInput,
  RecipeRevision,
  Setting,
  simulations,
  whiteBalances,
} from './src/recipes/domain';
import {
  formToSettings,
  SettingField,
  settingFields,
  settingsToForm,
} from './src/recipes/form';
import {
  createNativeRecipeServices,
  RecipeServices,
} from './src/storage/nativeRecipeStorage';
import { RecipeConflictError } from './src/storage/recipeStore';
import { GalleryNotebook } from './src/gallery/GalleryNotebook';
import { Checklist, CompareNotebook } from './src/compare/CompareNotebook';
import { settingLabels } from './src/compare/domain';
import {
  revisionTitle,
  savedLightsFor,
  searchRecipes,
  summarySetting,
} from './src/recipes/notebook';

type Screen =
  | 'recipes'
  | 'fieldNotes'
  | 'detail'
  | 'form'
  | 'gallery'
  | 'photoFirst'
  | 'checklist'
  | 'compare';
type EditorHandle = { requestExit: (exit: () => void) => void };
const labels: Record<SettingField, string> = settingLabels;

function FieldChoices({
  field,
  value,
  onChange,
  disabled,
}: {
  field: SettingField;
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const options: readonly string[] | undefined =
    field === 'simulation'
      ? simulations
      : field === 'whiteBalance'
      ? whiteBalances
      : field in finishChoices
      ? finishChoices[field as FinishField]
      : undefined;
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{labels[field]}</Text>
      <TextInput
        accessibilityLabel={labels[field]}
        style={styles.input}
        value={value}
        editable={!disabled}
        placeholder="Unknown"
        keyboardType={options ? 'default' : 'numbers-and-punctuation'}
        onChangeText={onChange}
      />
      {field === 'kelvin' && (
        <Text style={styles.hint}>2500–10000 K, in steps of 10</Text>
      )}
      {options && (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={'Choose ' + labels[field]}
            accessibilityState={{ expanded, disabled }}
            disabled={disabled}
            onPress={() => setExpanded(!expanded)}
            style={styles.choiceToggle}
          >
            <Text style={styles.linkText}>
              {expanded ? 'Hide choices' : 'Choose from list'}
            </Text>
          </Pressable>
          {expanded && (
            <View style={styles.choices}>
              {['', ...options].map(option => (
                <Pressable
                  key={option}
                  accessibilityRole="button"
                  accessibilityLabel={
                    labels[field] + ' · ' + (option || 'Unknown')
                  }
                  accessibilityState={{ selected: value === option, disabled }}
                  disabled={disabled}
                  onPress={() => {
                    onChange(option);
                    setExpanded(false);
                  }}
                  style={[
                    styles.choice,
                    value === option && styles.selectedChoice,
                  ]}
                >
                  <Text style={styles.body}>{option || 'Unknown'}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </>
      )}
    </View>
  );
}

function Action({
  label,
  onPress,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.action, disabled && styles.disabled]}
    >
      <Text style={styles.actionText}>{label}</Text>
    </Pressable>
  );
}

function displaySetting(item: Setting<string | number>): string {
  if (item.kind === 'known') {
    return String(item.value);
  }
  return item.raw === undefined
    ? 'Unknown'
    : 'Unknown (' +
        (typeof item.raw === 'string' ? item.raw : JSON.stringify(item.raw)) +
        ')';
}

function RecipeEditor({
  base,
  onSave,
  onCancel,
  onBusy,
  onReload,
  editorRef,
}: {
  base: RecipeRevision | null;
  onSave: (input: RecipeInput) => Promise<void>;
  onCancel: () => void;
  onBusy: (busy: boolean) => void;
  onReload: () => void;
  editorRef: React.RefObject<EditorHandle | null>;
}) {
  const [original] = useState(() => base?.settings ?? emptySettings());
  const [fields, setFields] = useState(() => settingsToForm(original));
  const [name, setName] = useState(base?.name ?? '');
  const [notes, setNotes] = useState(base?.notes ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [conflict, setConflict] = useState(false);
  const saving = useRef(false);
  const initialFields = settingsToForm(original);
  const dirty =
    name !== (base?.name ?? '') ||
    notes !== (base?.notes ?? '') ||
    settingFields.some(key => fields[key] !== initialFields[key]);

  useImperativeHandle(
    editorRef,
    () => ({
      requestExit(exit) {
        if (saving.current) {
          return;
        }
        if (!dirty) {
          exit();
          return;
        }
        Alert.alert('Discard changes?', 'Your unsaved draft will be lost.', [
          { text: 'Keep editing', style: 'cancel' },
          { text: 'Discard', style: 'destructive', onPress: exit },
        ]);
      },
    }),
    [dirty],
  );

  async function save() {
    if (saving.current) {
      return;
    }
    if (!name.trim()) {
      setError('Enter a recipe name.');
      return;
    }
    let settings;
    try {
      settings = formToSettings(fields, original);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Check the settings.');
      return;
    }
    saving.current = true;
    setBusy(true);
    onBusy(true);
    setError('');
    try {
      await onSave({ name, notes, settings });
    } catch (err) {
      if (err instanceof RecipeConflictError) {
        setConflict(true);
        setError(
          'Recipes changed elsewhere. Your draft is still here. Reload to see the latest revisions.',
        );
      } else {
        setError(
          'Could not save. Your previous revisions are safe. Try again.',
        );
      }
    } finally {
      saving.current = false;
      setBusy(false);
      onBusy(false);
    }
  }

  return (
    <>
      <Text accessibilityRole="header" style={styles.title}>
        {base ? 'Edit recipe' : 'New recipe'}
      </Text>
      <Text style={styles.body}>
        Saving an edit creates a new revision. Leave settings blank when
        unknown.
      </Text>
      <Text style={styles.label}>Recipe name</Text>
      <TextInput
        accessibilityLabel="Recipe name"
        style={styles.input}
        value={name}
        onChangeText={setName}
        editable={!busy}
      />
      {settingFields.map(key => (
        <FieldChoices
          key={key}
          field={key}
          value={fields[key]}
          disabled={busy}
          onChange={value =>
            setFields(previous => ({ ...previous, [key]: value }))
          }
        />
      ))}
      <Text style={styles.label}>Manual notes</Text>
      <TextInput
        accessibilityLabel="Manual notes"
        style={styles.input}
        value={notes}
        onChangeText={setNotes}
        multiline
        editable={!busy}
      />
      {!!error && (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      )}
      {conflict && (
        <Action
          label="Reload recipes"
          onPress={() => editorRef.current?.requestExit(onReload)}
        />
      )}
      <Action
        label={busy ? 'Saving' : 'Save revision'}
        onPress={save}
        disabled={busy || conflict}
      />
      <Action
        label="Cancel"
        onPress={() => editorRef.current?.requestExit(onCancel)}
        disabled={busy}
      />
    </>
  );
}

export default function App({
  services: supplied,
}: { services?: RecipeServices } = {}) {
  const [services] = useState(() => supplied ?? createNativeRecipeServices());
  const [screen, setScreen] = useState<Screen>('recipes');
  const [revisions, setRevisions] = useState<readonly RecipeRevision[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  );
  const [selected, setSelected] = useState<string | null>(null);
  const [base, setBase] = useState<RecipeRevision | null>(null);
  const [busy, setBusy] = useState(false);
  const [savedChecklist, setSavedChecklist] = useState(false);
  const [query, setQuery] = useState('');
  const [checklistOrigin, setChecklistOrigin] = useState<'recipes' | 'detail'>(
    'detail',
  );
  const [detailOrigin, setDetailOrigin] = useState<'recipes' | 'fieldNotes'>(
    'recipes',
  );
  const editorRef = useRef<EditorHandle>(null);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const needsReload = useRef(false);

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      await services.store.load();
      // An unreadable document must never cause grants to be released.
      await services.gallery.reconcile().catch(() => undefined);
      setRevisions(services.store.revisions);
      needsReload.current = false;
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, [services]);

  const leaveForm = useCallback(
    (destination: Screen) => {
      setScreen(
        needsReload.current && destination === 'detail'
          ? 'recipes'
          : destination,
      );
      if (needsReload.current) {
        load();
      }
    },
    [load],
  );

  useEffect(() => {
    // The store serializes loads and writes, including repeated mounts.
    load();
    // Services are fixed for the lifetime of this screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo?.({ y: 0, animated: false });
  }, [screen]);

  useEffect(() => {
    if (screen !== 'form') {
      return;
    }
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        editorRef.current?.requestExit(() =>
          leaveForm(base ? 'detail' : 'recipes'),
        );
        return true;
      },
    );
    return () => subscription.remove();
  }, [screen, base, leaveForm]);

  useEffect(() => {
    if (screen !== 'detail' && screen !== 'checklist') {
      return;
    }
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        setScreen(screen === 'detail' ? detailOrigin : checklistOrigin);
        return true;
      },
    );
    return () => subscription.remove();
  }, [screen, detailOrigin, checklistOrigin]);

  function navigate(destination: 'recipes' | 'fieldNotes') {
    if (screen === 'form') {
      editorRef.current?.requestExit(() => leaveForm(destination));
    } else {
      setScreen(destination);
    }
  }

  const heads = new Map<string, RecipeRevision>();
  revisions.forEach(revision => heads.set(revision.recipeId, revision));
  const detail = revisions.find(revision => revision.id === selected);
  function openChecklist(id: string, origin: 'recipes' | 'detail') {
    setSelected(id);
    setChecklistOrigin(origin);
    setScreen('checklist');
  }
  function openRevision(
    id: string,
    origin: 'recipes' | 'fieldNotes' = 'recipes',
  ) {
    setSelected(id);
    setDetailOrigin(origin);
    setScreen('detail');
  }

  function openForm(revision: RecipeRevision | null) {
    setBase(revision);
    setScreen('form');
  }

  async function save(input: RecipeInput) {
    const id = await services.newId();
    const now = new Date().toISOString();
    const revision = base
      ? editRecipe(base, input, id, now)
      : createRecipe(input, await services.newId(), id, now);
    let saved: RecipeRevision;
    try {
      saved = await services.store.append(revision);
    } catch (err) {
      if (err instanceof RecipeConflictError) {
        needsReload.current = true;
      }
      throw err;
    }
    setRevisions(services.store.revisions);
    setSelected(saved.id);
    if (!base) {
      setDetailOrigin('recipes');
    }
    setScreen('detail');
  }

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.screen}
      contentContainerStyle={styles.page}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
    >
      <StatusBar barStyle="dark-content" />
      <View style={styles.content}>
        {screen === 'recipes' && (
          <>
            <Text accessibilityRole="header" style={styles.title}>
              Recipes
            </Text>
            {status === 'loading' && (
              <Text style={styles.body}>Loading recipes…</Text>
            )}
            {status === 'error' && (
              <>
                <Text accessibilityRole="alert" style={styles.error}>
                  Could not load saved recipes. Your data has not been changed.
                </Text>
                <Action label="Retry loading" onPress={load} />
              </>
            )}
            {status === 'ready' && (
              <>
                {heads.size === 0 && (
                  <View style={styles.panel}>
                    <Text style={styles.body}>No recipes yet.</Text>
                    <Text style={styles.label}>Start your notebook</Text>
                    <Text style={styles.body}>
                      Create a recipe from your camera settings, then link a
                      JPEG in Field notes. Find the exact revision when the
                      light returns.
                    </Text>
                    <Action
                      label="Add a photo first"
                      onPress={() => setScreen('photoFirst')}
                    />
                  </View>
                )}
                {heads.size > 0 && (
                  <TextInput
                    accessibilityLabel="Search recipes"
                    placeholder="Search recipe names"
                    style={styles.input}
                    value={query}
                    onChangeText={setQuery}
                  />
                )}
                {heads.size > 0 && !searchRecipes(revisions, query).length && (
                  <Text style={styles.body}>No matching recipes.</Text>
                )}
                {searchRecipes(revisions, query).map(revision => (
                  <View key={revision.recipeId} style={styles.panel}>
                    <Action
                      label={revision.name}
                      onPress={() => openRevision(revision.id)}
                    />
                    <Text style={styles.body}>
                      {revisionTitle(revision, revisions)}
                    </Text>
                    <Text style={styles.hint}>
                      {'Film simulation · ' +
                        summarySetting(revision.settings.simulation) +
                        '  |  White balance · ' +
                        summarySetting(revision.settings.whiteBalance)}
                    </Text>
                    {!!revision.notes && (
                      <Text style={styles.body}>{revision.notes}</Text>
                    )}
                    {savedLightsFor(
                      revision.recipeId,
                      revisions,
                      services.store.preferences,
                    ).map(preference => {
                      const saved = revisions.find(
                        item => item.id === preference.revisionId,
                      )!;
                      return (
                        <Action
                          key={preference.light}
                          label={
                            'Saved light · ' +
                            preference.light +
                            ' · ' +
                            revisionTitle(saved, revisions)
                          }
                          onPress={() => openChecklist(saved.id, 'recipes')}
                        />
                      );
                    })}
                  </View>
                ))}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Create recipe"
                  onPress={() => openForm(null)}
                  style={styles.action}
                >
                  <Text style={styles.actionText}>New recipe</Text>
                </Pressable>
              </>
            )}
          </>
        )}
        {screen === 'fieldNotes' && (
          <GalleryNotebook
            services={services}
            revisions={revisions}
            onBusy={setBusy}
            onOpenRevision={id => openRevision(id, 'fieldNotes')}
            onCompare={saved => {
              setSavedChecklist(saved);
              setScreen('compare');
            }}
          />
        )}
        {screen === 'photoFirst' && (
          <GalleryNotebook
            services={services}
            revisions={revisions}
            startAdding
            onBusy={setBusy}
            onExit={() => setScreen('fieldNotes')}
          />
        )}
        {screen === 'compare' && (
          <CompareNotebook
            services={services}
            startWithSaved={savedChecklist}
            onBusy={setBusy}
            onRefresh={() => setRevisions(services.store.revisions)}
            onExit={() => setScreen('fieldNotes')}
          />
        )}
        {screen === 'gallery' && detail && (
          <GalleryNotebook
            services={services}
            revisions={revisions}
            initialRevision={detail.id}
            onBusy={setBusy}
            onExit={() => setScreen('detail')}
          />
        )}
        {screen === 'detail' && detail && (
          <>
            <Action
              label={
                detailOrigin === 'recipes'
                  ? 'Back to recipes'
                  : 'Back to field notes'
              }
              onPress={() => setScreen(detailOrigin)}
            />
            <Text accessibilityRole="header" style={styles.title}>
              {detail.name}
            </Text>
            <Text style={styles.body}>Revision settings</Text>
            <Text style={styles.hint}>{revisionTitle(detail, revisions)}</Text>
            {settingFields.map(key => (
              <Text key={key} style={styles.body}>
                {labels[key] + ': ' + displaySetting(detail.settings[key])}
              </Text>
            ))}
            <Text style={styles.body}>
              {'Manual notes: ' + (detail.notes || 'None')}
            </Text>
            {Object.entries(detail.settings.extra).map(([key, value]) => (
              <Text key={key} style={styles.body}>
                {key + ': ' + JSON.stringify(value)}
              </Text>
            ))}
            {heads.get(detail.recipeId)?.id === detail.id && (
              <Action label="Edit recipe" onPress={() => openForm(detail)} />
            )}
            <Action label="Add example" onPress={() => setScreen('gallery')} />
            <Action
              label="Manual checklist"
              onPress={() => openChecklist(detail.id, 'detail')}
            />
            <Text accessibilityRole="header" style={styles.label}>
              Revision history
            </Text>
            {revisions
              .filter(item => item.recipeId === detail.recipeId)
              .slice()
              .reverse()
              .map(item => (
                <Action
                  key={item.id}
                  label={
                    item.name +
                    ' · ' +
                    item.createdAt +
                    (item.id === detail.id ? ' · Selected' : '')
                  }
                  onPress={() => setSelected(item.id)}
                />
              ))}
          </>
        )}
        {screen === 'checklist' && detail && (
          <>
            <Action
              label="Back from checklist"
              onPress={() => setScreen(checklistOrigin)}
            />
            <Checklist key={detail.id} revision={detail} />
          </>
        )}
        {screen === 'form' && (
          <RecipeEditor
            base={base}
            editorRef={editorRef}
            onSave={save}
            onBusy={setBusy}
            onReload={() => leaveForm('recipes')}
            onCancel={() => leaveForm(base ? 'detail' : 'recipes')}
          />
        )}
      </View>
      <View style={styles.navigation}>
        {(['recipes', 'fieldNotes'] as const).map(destination => (
          <Pressable
            key={destination}
            accessibilityRole="button"
            accessibilityLabel={
              destination === 'recipes' ? 'Recipes' : 'Field notes'
            }
            accessibilityState={{
              selected:
                destination === 'recipes'
                  ? screen !== 'fieldNotes' &&
                    screen !== 'compare' &&
                    screen !== 'photoFirst'
                  : screen === 'fieldNotes' ||
                    screen === 'compare' ||
                    screen === 'photoFirst',
              disabled: busy,
            }}
            disabled={busy}
            onPress={() => navigate(destination)}
            style={styles.destination}
          >
            <Text style={styles.navigationText}>
              {destination === 'recipes' ? 'Recipes' : 'Field notes'}
            </Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f5f4f1' },
  page: { flexGrow: 1 },
  content: { flexGrow: 1, padding: 24, gap: 16 },
  title: { color: '#222222', fontSize: 32, fontWeight: '600' },
  body: { color: '#444444', fontSize: 17 },
  label: { color: '#222222', fontSize: 17, fontWeight: '600' },
  hint: { color: '#555555', fontSize: 14 },
  field: { gap: 6 },
  panel: {
    gap: 10,
    backgroundColor: '#ffffff',
    borderColor: '#d6d2c9',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
  },
  choiceToggle: {
    minHeight: 44,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  linkText: { color: '#365c57', fontSize: 16, fontWeight: '600' },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: {
    borderWidth: 1,
    borderColor: '#bcbab4',
    borderRadius: 8,
    padding: 10,
    minHeight: 44,
  },
  selectedChoice: { backgroundColor: '#dcebe5', borderColor: '#365c57' },
  input: {
    borderWidth: 1,
    borderColor: '#888888',
    borderRadius: 6,
    color: '#222222',
    backgroundColor: '#ffffff',
    padding: 10,
    minHeight: 48,
    fontSize: 17,
  },
  error: { color: '#8a2424', fontSize: 16 },
  action: {
    alignSelf: 'flex-start',
    backgroundColor: '#303030',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    minHeight: 48,
    justifyContent: 'center',
  },
  disabled: { opacity: 0.6 },
  actionText: { color: '#ffffff', fontSize: 17, fontWeight: '600' },
  navigation: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderColor: '#cccccc',
  },
  destination: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navigationText: {
    color: '#222222',
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
});
