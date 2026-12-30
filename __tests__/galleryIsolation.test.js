const { readFileSync } = require('fs');
const base = 'android/app/src/main/';
const source = name =>
  readFileSync(base + 'java/com/ricohgrcompanion/' + name + '.kt', 'utf8');

// Structural checks only. Process death and provider behavior require Android.
test('reader is private, isolated, and guarded against killing the main process', () => {
  const manifest = readFileSync(base + 'AndroidManifest.xml', 'utf8');
  expect(manifest).toMatch(
    /<service\s+android:name="\.GalleryReaderService"\s+android:process=":gallery"\s+android:exported="false"/,
  );
  expect(source('GalleryReaderService')).toContain(
    'check(isGalleryProcess(this))',
  );
  expect(source('GalleryReaderService')).toContain(
    'if (isGalleryProcess(this)) Process.killProcess(Process.myPid())',
  );
  expect(source('MainApplication')).toContain(
    'if (isGalleryProcess(this)) return',
  );
});

test('provider decoding stays isolated and the client bounds and cancels requests', () => {
  expect(source('GalleryDecoder')).toContain('resolver.openFileDescriptor');
  for (const name of [
    'GalleryReader',
    'GalleryMediaModule',
    'GalleryPreviewManager',
  ]) {
    expect(source(name)).not.toContain('openFileDescriptor');
  }
  const service = source('GalleryReaderService');
  const client = source('GalleryReader');
  expect(service).toContain('GalleryProtocol.WATCHDOG_MS');
  expect(service).toContain('GalleryProtocol.CANCEL');
  expect(service).toContain('ParcelFileDescriptor.createPipe()');
  expect(client).toContain('linkToDeath');
  expect(client).toContain('GalleryProtocol.MAX_BYTES');
  expect(client).toContain('queue.size + (if (current == null) 0 else 1) >= 4');
});

test('preflight is cancelled on host pause and confirmed missing is propagated conservatively', () => {
  const module = source('GalleryMediaModule');
  const decoder = source('GalleryDecoder');
  const service = source('GalleryReaderService');
  const reader = source('GalleryReader');
  expect(module).toContain('preflights.forEach { it.cancel() }');
  expect(module).toContain('generation != preflightGeneration');
  expect(module).toContain('preflight(uriFor(ref), requireDurable)');
  expect(decoder).toContain(
    'if (durable && !hasReadGrant) "accessLost" else "offline"',
  );
  expect(decoder).toContain('unavailableState(durable, hasGrant)');
  expect(decoder).not.toContain('resolver.query(');
  expect(service).toContain('GalleryDecoder.failureState(this, it, durable)');
  expect(reader).toContain('state == "accessLost" || state == "missing"');
});
