import { readFileSync } from 'fs';

const read = path => readFileSync(path, 'utf8');

test('Android debug has a distinct ID and neutral launcher label', () => {
  const gradle = read('android/app/build.gradle');
  expect(gradle).toMatch(/applicationId\s+"com\.ricohgrcompanion"/);
  expect(gradle).toMatch(
    /debug\s*\{[^}]*applicationIdSuffix\s+"\.xm5\.debug"/s,
  );
  expect(read('android/app/src/main/res/values/strings.xml')).toContain(
    'Photo Notebook',
  );
});

test('both native roots use the registered JavaScript name', () => {
  const { name } = JSON.parse(read('app.json'));
  expect(read('index.js')).toContain('AppRegistry.registerComponent(appName');
  expect(
    read('android/app/src/main/java/com/ricohgrcompanion/MainActivity.kt'),
  ).toContain(`= "${name}"`);
  expect(read('ios/RicohGRCompanion/AppDelegate.swift')).toContain(
    `withModuleName: "${name}"`,
  );
});

test('Android debug bundles JavaScript and disables development and network access', () => {
  expect(read('android/app/build.gradle')).toMatch(
    /debuggableVariants\s*=\s*\[\s*\]/,
  );
  expect(
    read('android/app/src/main/java/com/ricohgrcompanion/MainApplication.kt'),
  ).toMatch(/useDevSupport\s*=\s*false/);
  const manifest = read('android/app/src/main/AndroidManifest.xml');
  expect(manifest).toMatch(
    /android\.permission\.INTERNET"\s+tools:node="remove"/,
  );
  expect(manifest).toContain('android:usesCleartextTraffic="false"');
  for (const permission of ['SYSTEM_ALERT_WINDOW', 'ACCESS_LOCAL_NETWORK']) {
    expect(manifest).toContain(
      `android:name="android.permission.${permission}" tools:node="remove"`,
    );
  }
});

test('Android applies system insets to the content root', () => {
  const activity = read(
    'android/app/src/main/java/com/ricohgrcompanion/MainActivity.kt',
  );
  expect(activity).toContain('setOnApplyWindowInsetsListener');
  expect(activity).toContain('WindowInsets.Type.systemBars()');
  expect(activity).toContain('WindowInsets.Type.displayCutout()');
});
