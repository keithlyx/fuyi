/**
 * Platform-model tests.
 *
 * Prove that Android and iOS differences are explicit, that association is
 * separated from reachability, and that the official documentation sources are
 * cited rather than invented.
 *
 * @format
 */

import { Platform } from 'react-native';

import {
  ANDROID_DOCS,
  associationConstraints,
  bleConstraints,
  detectPlatform,
  IOS_DOCS,
} from '../../spike/diagnostics/platform';

describe('detectPlatform', () => {
  it.each([
    ['android', 'ANDROID'],
    ['ios', 'IOS'],
    ['web', 'UNKNOWN'],
    ['windows', 'UNKNOWN'],
  ])('maps %s to %s', (os, expected) => {
    expect(detectPlatform(os)).toBe(expected);
  });

  it('reads the runtime platform through the Platform module without a hardcoded value', () => {
    expect(detectPlatform()).toBe(detectPlatform(Platform.OS));
  });
});

describe('association constraints', () => {
  it('states Android selected-network binding and association/reachability separation with an official source', () => {
    const constraints = associationConstraints('ANDROID');
    const combined = constraints.map(c => c.summary).join(' ');
    expect(combined).toContain('Network');
    expect(combined).toContain('Association is not reachability');
    expect(
      constraints.every(c => c.officialSource.startsWith('https://')),
    ).toBe(true);
    expect(
      constraints.some(c => c.officialSource === ANDROID_DOCS.wifiBootstrap),
    ).toBe(true);
  });

  it('states iOS configuration-versus-reachability separation with an official source', () => {
    const constraints = associationConstraints('IOS');
    const combined = constraints.map(c => c.summary).join(' ');
    expect(combined).toContain('hotspot configuration');
    expect(
      constraints.some(c => c.officialSource === IOS_DOCS.hotspotConfiguration),
    ).toBe(true);
  });

  it('returns an explicit unknown-platform constraint rather than guessing', () => {
    const constraints = associationConstraints('UNKNOWN');
    expect(constraints).toHaveLength(1);
    expect(constraints[0].summary).toContain('platform is unknown');
  });
});

describe('BLE constraints', () => {
  it('cites the Android Bluetooth permission requirements', () => {
    const constraints = bleConstraints('ANDROID');
    expect(constraints[0].officialSource).toBe(
      ANDROID_DOCS.bluetoothPermissions,
    );
    expect(constraints[0].summary).toContain('BLUETOOTH_SCAN');
  });

  it('cites the iOS Bluetooth usage description requirement', () => {
    const constraints = bleConstraints('IOS');
    expect(constraints[0].officialSource).toBe(
      IOS_DOCS.bluetoothUsageDescription,
    );
    expect(constraints[0].summary).toContain(
      'NSBluetoothAlwaysUsageDescription',
    );
  });

  it('returns an explicit unknown-platform BLE constraint rather than guessing', () => {
    const constraints = bleConstraints('UNKNOWN');
    expect(constraints).toHaveLength(1);
    expect(constraints[0].summary).toContain('platform is unknown');
  });
});

describe('official sources', () => {
  it('uses https and the official developer domains only', () => {
    const all = [...Object.values(ANDROID_DOCS), ...Object.values(IOS_DOCS)];
    expect(all.every(url => url.startsWith('https://developer.'))).toBe(true);
  });
});
