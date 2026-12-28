/**
 * Platform model for the diagnostic harness.
 *
 * NON-PRODUCTION / SPIKE BOUNDARY.
 *
 * Platform differences are explicit here and grounded in the official
 * documentation recorded in `docs/research/platform-constraints.md`. The
 * harness never assumes that one platform's API or permission label applies to
 * the other, and it never treats network association/configuration as proof of
 * camera reachability.
 *
 * @format
 */

import { Platform } from 'react-native';

import type { PlatformKind } from './types';

/** Official Android documentation cited by this harness. */
export const ANDROID_DOCS = Object.freeze({
  bluetoothPermissions:
    'https://developer.android.com/develop/connectivity/bluetooth/bt-permissions',
  networkOperations:
    'https://developer.android.com/develop/connectivity/network-ops/connecting',
  wifiBootstrap:
    'https://developer.android.com/develop/connectivity/wifi/wifi-bootstrap',
  networkReference:
    'https://developer.android.com/reference/android/net/Network',
  localNetworkPermission:
    'https://developer.android.com/privacy-and-security/local-network-permission',
  networkSecurityConfig:
    'https://developer.android.com/privacy-and-security/security-config',
} as const);

/** Official Apple documentation cited by this harness. */
export const IOS_DOCS = Object.freeze({
  coreBluetooth: 'https://developer.apple.com/documentation/corebluetooth/',
  bluetoothUsageDescription:
    'https://developer.apple.com/documentation/bundleresources/information-property-list/nsbluetoothalwaysusagedescription',
  localNetworkUsageDescription:
    'https://developer.apple.com/documentation/bundleresources/information-property-list/nslocalnetworkusagedescription',
  hotspotConfiguration:
    'https://developer.apple.com/documentation/networkextension/nehotspotconfigurationmanager',
} as const);

/** Detect the runtime platform without guessing an unsupported value. */
export function detectPlatform(platformOs: string = Platform.OS): PlatformKind {
  if (platformOs === 'android') {
    return 'ANDROID';
  }
  if (platformOs === 'ios') {
    return 'IOS';
  }
  return 'UNKNOWN';
}

/** A platform-specific, sanitized constraint the operator must act on. */
export interface PlatformConstraint {
  readonly platform: PlatformKind;
  readonly summary: string;
  readonly officialSource: string;
}

/**
 * Constraints for the operations the harness cannot perform itself. Each entry
 * explains why a native/platform step is required and what the operator must
 * do, without exposing identifiers or endpoint content.
 */
export function associationConstraints(
  platform: PlatformKind,
): readonly PlatformConstraint[] {
  switch (platform) {
    case 'ANDROID':
      return [
        {
          platform,
          summary:
            'Android camera Wi-Fi is selected by the OS; a native port that binds each request to the selected Network is required. Association is not reachability.',
          officialSource: ANDROID_DOCS.wifiBootstrap,
        },
        {
          platform,
          summary:
            'A camera-local network may have no internet and may not be the default route, so a JavaScript request can silently use the wrong network.',
          officialSource: ANDROID_DOCS.networkReference,
        },
      ];
    case 'IOS':
      return [
        {
          platform,
          summary:
            'iOS hotspot configuration prompts and applies a configuration; success does not prove joined, routable, or camera-reachable state.',
          officialSource: IOS_DOCS.hotspotConfiguration,
        },
        {
          platform,
          summary:
            'Local Network access requires NSLocalNetworkUsageDescription and a point-of-use grant; configuration completion is not reachability.',
          officialSource: IOS_DOCS.localNetworkUsageDescription,
        },
      ];
    default:
      return [
        {
          platform: 'UNKNOWN',
          summary:
            'The runtime platform is unknown, so no platform-specific association path can be selected.',
          officialSource: ANDROID_DOCS.networkOperations,
        },
      ];
  }
}

/** Constraints for BLE discovery/pairing/wake, which need a native port. */
export function bleConstraints(
  platform: PlatformKind,
): readonly PlatformConstraint[] {
  switch (platform) {
    case 'ANDROID':
      return [
        {
          platform,
          summary:
            'Android 12/API 31+ requires runtime BLUETOOTH_SCAN and BLUETOOTH_CONNECT permissions, and a native BLE port is not implemented in this spike.',
          officialSource: ANDROID_DOCS.bluetoothPermissions,
        },
      ];
    case 'IOS':
      return [
        {
          platform,
          summary:
            'iOS requires NSBluetoothAlwaysUsageDescription and a Core Bluetooth central, and a native BLE port is not implemented in this spike.',
          officialSource: IOS_DOCS.bluetoothUsageDescription,
        },
      ];
    default:
      return [
        {
          platform: 'UNKNOWN',
          summary:
            'The runtime platform is unknown, so no BLE permission model can be selected.',
          officialSource: ANDROID_DOCS.bluetoothPermissions,
        },
      ];
  }
}
