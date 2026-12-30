import React, { useEffect, useRef, useState } from 'react';
import {
  AppState,
  Alert,
  BackHandler,
  Image,
  NativeSyntheticEvent,
  Pressable,
  requireNativeComponent,
  StyleSheet,
  Text,
  TextInput,
  View,
  ViewProps,
} from 'react-native';
import { RecipeRevision } from '../recipes/domain';
import { RecipeServices } from '../storage/nativeRecipeStorage';
import { GalleryExample } from './domain';
import { Candidate, ExampleInput, Preview } from './gallery';
import { canCompareExamples, linkedExamples } from '../compare/domain';
import {
  NOTES_PAGE_SIZE,
  revisionTitle,
  searchExamples,
} from '../recipes/notebook';

type Mode = 'list' | 'add' | 'edit' | 'relink';

function Button({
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
      style={[styles.button, disabled && styles.disabled]}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

type PreviewEvent = NativeSyntheticEvent<{ reference: string; state: string }>;
type NativePictureProps = ViewProps & {
  reference: string;
  requireDurable: boolean;
  onPreviewReady: (event: PreviewEvent) => void;
};
let NativePicture:
  | ReturnType<typeof requireNativeComponent<NativePictureProps>>
  | undefined;

export function Picture({
  uri,
  native,
  durable = false,
  onReady,
  label = 'Current gallery preview',
}: {
  uri: string;
  native?: boolean;
  durable?: boolean;
  onReady?: (state: string) => void;
  label?: string;
}) {
  if (native) {
    NativePicture ??=
      requireNativeComponent<NativePictureProps>('GalleryPreview');
    return (
      <NativePicture
        accessibilityLabel={label}
        reference={uri}
        requireDurable={durable}
        style={styles.picture}
        onPreviewReady={event => {
          if (event.nativeEvent.reference === uri) {
            onReady?.(event.nativeEvent.state);
          }
        }}
      />
    );
  }
  return (
    <Image
      accessibilityLabel={label}
      source={{ uri }}
      resizeMode="contain"
      style={styles.picture}
    />
  );
}

// Mounted only for the current page while the app is foregrounded.
function NotePreview({
  example,
  services,
}: {
  example: GalleryExample;
  services: RecipeServices;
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
    <View>
      {!preview && <Text style={styles.text}>Loading preview…</Text>}
      {preview?.state === 'available' && (
        <Picture
          uri={preview.uri}
          native={preview.native}
          durable
          label="Field note gallery preview"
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
              ? 'Gallery access was lost. Relink to restore access.'
              : preview.state === 'missing'
              ? 'Gallery image is missing. Relink to restore the preview.'
              : 'Gallery image is temporarily unavailable. Your notes are still saved.'}
          </Text>
          <Button
            label="Retry preview"
            onPress={() => setAttempt(value => value + 1)}
          />
        </>
      )}
    </View>
  );
}

export function GalleryNotebook({
  services,
  revisions,
  initialRevision,
  startAdding = false,
  onExit,
  onBusy,
  onCompare,
  onOpenRevision,
}: {
  services: RecipeServices;
  revisions: readonly RecipeRevision[];
  initialRevision?: string;
  startAdding?: boolean;
  onExit?: () => void;
  onBusy: (busy: boolean) => void;
  onCompare?: (saved: boolean) => void;
  onOpenRevision?: (id: string) => void;
}) {
  const [mode, setMode] = useState<Mode>(
    initialRevision || startAdding ? 'add' : 'list',
  );
  const [target, setTarget] = useState<string | null>(null);
  const [input, setInput] = useState<ExampleInput>({
    revisionId: initialRevision ?? null,
    light: '',
    note: '',
  });
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [readyReference, setReadyReference] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [foreground, setForeground] = useState(
    AppState.currentState !== 'background' &&
      AppState.currentState !== 'inactive',
  );
  const [previewEpoch, setPreviewEpoch] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const active = useRef(true);
  const running = useRef(false);
  const previewGeneration = useRef(0);
  const cancelForegroundWait = useRef<(() => void) | null>(null);

  useEffect(() => {
    active.current = true;
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'background' || state === 'inactive') {
        previewGeneration.current += 1;
        setCandidate(null);
        setReadyReference(null);
        setForeground(false);
        setPreviewEpoch(value => value + 1);
      } else if (state === 'active') {
        setForeground(true);
      }
    });
    return () => {
      active.current = false;
      previewGeneration.current += 1;
      cancelForegroundWait.current?.();
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (running.current) {
          return true;
        }
        if ((initialRevision || startAdding) && onExit) {
          onExit();
          return true;
        }
        if (mode !== 'list') {
          setCandidate(null);
          setError('');
          setMode('list');
          return true;
        }
        return false;
      },
    );
    return () => subscription.remove();
  }, [initialRevision, startAdding, mode, onExit]);

  async function run(operation: () => Promise<void>) {
    if (running.current) {
      return;
    }
    running.current = true;
    setBusy(true);
    onBusy(true);
    setError('');
    try {
      await operation();
    } catch (err) {
      if (active.current) {
        setError(
          err instanceof Error &&
            err.message === 'This photo and revision are already linked.'
            ? err.message
            : 'Could not complete the action. Check access and try again.',
        );
      }
    } finally {
      running.current = false;
      onBusy(false);
      if (active.current) {
        setBusy(false);
      }
    }
  }

  function close() {
    setCandidate(null);
    setError('');
    if ((initialRevision || startAdding) && onExit) {
      onExit();
    } else {
      setMode('list');
    }
  }

  function start(next: Mode, example?: GalleryExample) {
    setTarget(example?.id ?? null);
    setInput({
      revisionId: example?.revisionId ?? null,
      light: example?.light ?? '',
      note: example?.note ?? '',
    });
    setCandidate(null);
    setError('');
    setMode(next);
  }

  function pick() {
    run(async () => {
      setCandidate(null);
      setReadyReference(null);
      const reference = await services.gallery.pickReference();
      if (!reference || !active.current) {
        return;
      }
      if (
        AppState.currentState === 'background' ||
        AppState.currentState === 'inactive'
      ) {
        const returnedToForeground = await new Promise<boolean>(resolve => {
          const subscription = AppState.addEventListener('change', state => {
            if (state === 'active') {
              subscription.remove();
              cancelForegroundWait.current = null;
              resolve(true);
            }
          });
          cancelForegroundWait.current = () => {
            subscription.remove();
            resolve(false);
          };
        });
        if (!returnedToForeground) {
          return;
        }
      }
      const generation = previewGeneration.current;
      const selection = await services.gallery.prepare(reference);
      if (
        active.current &&
        generation === previewGeneration.current &&
        AppState.currentState !== 'background' &&
        AppState.currentState !== 'inactive'
      ) {
        setCandidate(selection);
        if (!selection.native) {
          setReadyReference(reference);
        }
      }
    });
  }

  function confirm() {
    run(async () => {
      if (
        mode === 'add' &&
        candidate &&
        readyReference === candidate.reference
      ) {
        const duplicate = services.store.examples.some(
          item =>
            item.reference === candidate.reference &&
            item.revisionId === input.revisionId,
        );
        const example = await services.gallery.add(candidate, input);
        if (duplicate && active.current) {
          start('edit', example);
          return;
        }
      } else if (
        mode === 'relink' &&
        candidate &&
        target &&
        readyReference === candidate.reference
      ) {
        await services.gallery.relink(target, candidate);
      } else if (mode === 'edit' && target) {
        await services.gallery.attribute(target, input);
      } else {
        return;
      }
      if (active.current) {
        close();
      }
    });
  }

  function revisionName(id: string | null) {
    const revision = revisions.find(item => item.id === id);
    return revision ? revision.name + ' · ' + revision.createdAt : 'Unassigned';
  }

  const renderGeneration = previewGeneration.current;

  return (
    <View style={styles.container}>
      {mode === 'list' ? (
        <>
          <Text accessibilityRole="header" style={styles.heading}>
            Field notes
          </Text>
          {services.store.examples.length === 0 && (
            <Text style={styles.text}>No field notes yet.</Text>
          )}
          <Button
            label="Add example"
            onPress={() => start('add')}
            disabled={busy}
          />
          {onCompare &&
            (() => {
              const ready = canCompareExamples(
                linkedExamples(services.store.examples, revisions),
              );
              return (
                <>
                  <Button
                    label="Compare examples"
                    onPress={() => onCompare(false)}
                    disabled={busy || !ready}
                  />
                  {!ready && (
                    <Text style={styles.text}>
                      Link two different photos with the same light to compare.
                    </Text>
                  )}
                  {services.store.preferences.length > 0 && (
                    <Button
                      label="Saved light preferences"
                      onPress={() => onCompare(true)}
                      disabled={busy}
                    />
                  )}
                </>
              );
            })()}
          {!!services.store.examples.length && (
            <TextInput
              accessibilityLabel="Search field notes"
              placeholder="Search light, revision, name or observation"
              style={styles.input}
              value={query}
              onChangeText={value => {
                setQuery(value);
                setPage(0);
              }}
            />
          )}
          {(() => {
            const results = searchExamples(
              services.store.examples,
              revisions,
              query,
            );
            const pages = Math.max(
              1,
              Math.ceil(results.length / NOTES_PAGE_SIZE),
            );
            const current = Math.min(page, pages - 1);
            return (
              <>
                {!results.length && !!services.store.examples.length && (
                  <Text style={styles.text}>No matching field notes.</Text>
                )}
                {results
                  .slice(
                    current * NOTES_PAGE_SIZE,
                    (current + 1) * NOTES_PAGE_SIZE,
                  )
                  .map(example => {
                    const revision = revisions.find(
                      item => item.id === example.revisionId,
                    );
                    return (
                      <View key={example.id} style={styles.card}>
                        {foreground && (
                          <NotePreview
                            key={example.id + ':' + previewEpoch}
                            example={example}
                            services={services}
                          />
                        )}
                        <Text style={styles.label}>
                          {revision
                            ? revisionTitle(revision, revisions)
                            : 'Unassigned'}
                        </Text>
                        <Text style={styles.text}>
                          {'Light: ' + (example.light || 'Unknown')}
                        </Text>
                        {!!example.note && (
                          <Text style={styles.text}>
                            {'Note: ' + example.note}
                          </Text>
                        )}
                        {revision && onOpenRevision && (
                          <Button
                            label="Open attributed revision"
                            onPress={() => onOpenRevision(revision.id)}
                            disabled={busy}
                          />
                        )}
                        <Button
                          label="Edit attribution and notes"
                          onPress={() => start('edit', example)}
                          disabled={busy}
                        />
                        <Button
                          label="Relink image"
                          onPress={() => start('relink', example)}
                          disabled={busy}
                        />
                        <Button
                          label="Unlink image"
                          onPress={() =>
                            Alert.alert(
                              'Unlink image?',
                              'Remove this notebook link and its observation? The gallery image stays on your device.',
                              [
                                { text: 'Cancel', style: 'cancel' },
                                {
                                  text: 'Unlink',
                                  style: 'destructive',
                                  onPress: () =>
                                    run(async () => {
                                      await services.gallery.unlink(example.id);
                                    }),
                                },
                              ],
                            )
                          }
                          disabled={busy}
                        />
                      </View>
                    );
                  })}
                {pages > 1 && (
                  <View style={styles.card}>
                    <Text style={styles.text}>
                      {'Page ' + (current + 1) + ' of ' + pages}
                    </Text>
                    <Button
                      label="Previous page"
                      disabled={current === 0}
                      onPress={() => setPage(current - 1)}
                    />
                    <Button
                      label="Next page"
                      disabled={current === pages - 1}
                      onPress={() => setPage(current + 1)}
                    />
                  </View>
                )}
              </>
            );
          })()}
        </>
      ) : (
        <>
          <Text accessibilityRole="header" style={styles.heading}>
            {mode === 'add'
              ? 'Add example'
              : mode === 'edit'
              ? 'Edit example'
              : 'Relink image'}
          </Text>
          {mode !== 'edit' && (
            <>
              <Text style={styles.text}>
                Choose one JPEG from the system picker. Review the preview
                before confirming.
              </Text>
              <Button
                label={candidate ? 'Choose another JPEG' : 'Choose JPEG'}
                onPress={pick}
                disabled={busy}
              />
              {candidate && (
                <Picture
                  uri={candidate.uri}
                  native={candidate.native}
                  onReady={state => {
                    if (renderGeneration !== previewGeneration.current) {
                      return;
                    }
                    if (state === 'available') {
                      setReadyReference(candidate.reference);
                    } else {
                      setReadyReference(null);
                      setError('Preview unavailable. Choose the JPEG again.');
                    }
                  }}
                />
              )}
            </>
          )}
          {mode !== 'relink' && (
            <>
              <Text style={styles.label}>Revision</Text>
              <Button
                label={
                  'Unassigned' +
                  (input.revisionId === null ? ' · Selected' : '')
                }
                onPress={() => setInput({ ...input, revisionId: null })}
                disabled={busy}
              />
              {revisions.map(revision => (
                <Button
                  key={revision.id}
                  label={
                    revisionName(revision.id) +
                    (input.revisionId === revision.id ? ' · Selected' : '')
                  }
                  onPress={() =>
                    setInput({ ...input, revisionId: revision.id })
                  }
                  disabled={busy}
                />
              ))}
              <Text style={styles.label}>Light (optional)</Text>
              <TextInput
                accessibilityLabel="Light"
                style={styles.input}
                value={input.light}
                editable={!busy}
                onChangeText={light => setInput({ ...input, light })}
              />
              <Text style={styles.label}>Observation (optional)</Text>
              <TextInput
                accessibilityLabel="Observation"
                style={styles.input}
                value={input.note}
                editable={!busy}
                onChangeText={note => setInput({ ...input, note })}
                multiline
              />
            </>
          )}
          <Button
            label={mode === 'relink' ? 'Confirm relink' : 'Save example'}
            onPress={confirm}
            disabled={
              busy ||
              (mode !== 'edit' &&
                (!candidate || readyReference !== candidate.reference))
            }
          />
          <Button label="Cancel example" onPress={close} disabled={busy} />
        </>
      )}
      {!!error && (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  heading: { color: '#222222', fontSize: 28, fontWeight: '600' },
  text: { color: '#444444', fontSize: 17 },
  label: { color: '#222222', fontSize: 17, fontWeight: '600' },
  button: {
    alignSelf: 'flex-start',
    backgroundColor: '#303030',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    minHeight: 48,
    justifyContent: 'center',
  },
  buttonText: { color: '#ffffff', fontSize: 17, fontWeight: '600' },
  disabled: { opacity: 0.6 },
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
  picture: { width: '100%', height: 240, backgroundColor: '#e4e2de' },
  card: {
    gap: 10,
    borderTopWidth: 1,
    borderColor: '#cccccc',
    paddingVertical: 12,
  },
  error: { color: '#8a2424', fontSize: 16 },
});
