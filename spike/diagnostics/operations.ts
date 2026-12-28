/**
 * Bounded diagnostic operation catalog.
 *
 * NON-PRODUCTION / SPIKE BOUNDARY.
 *
 * This is the complete operation surface allowed by the physical procedure
 * (discovery/pairing, one wake/handoff attempt, manual Wi-Fi fallback, local
 * reachability, basic status, and one maximum-five-item media page). The
 * spike must not grow beyond these operations.
 *
 * @format
 */

import type { OperationDescriptor, OperationId } from './types';

/** Maximum entries the harness may request in one bounded media page. */
export const MAX_MEDIA_PAGE_SIZE = 5;

const OPERATION_DESCRIPTORS: readonly OperationDescriptor[] = Object.freeze([
  Object.freeze({
    id: 'DISCOVERY_PAIRING',
    title: 'Discovery / pairing',
    purpose:
      'Perform one bounded BLE discovery scan and the normal pairing flow. Requires a native BLE port, which this harness does not implement.',
    requiresLocalRoute: false,
  }),
  Object.freeze({
    id: 'WAKE_HANDOFF',
    title: 'Wake / automatic handoff',
    purpose:
      'Attempt one bounded wake and automatic BLE-to-Wi-Fi handoff. Automatic handoff is architecture-threatening and must remain UNKNOWN/PARTIAL until hardware evidence exists.',
    requiresLocalRoute: false,
  }),
  Object.freeze({
    id: 'MANUAL_WIFI_FALLBACK',
    title: 'Manual Wi-Fi fallback',
    purpose:
      'Guide the operator to activate and select the camera local network using normal camera/OS controls, without retaining an SSID or address.',
    requiresLocalRoute: false,
  }),
  Object.freeze({
    id: 'LOCAL_REACHABILITY',
    title: 'Local reachability',
    purpose:
      'Make one actual route-bound local request and record only the transport, route-bound result, status class, and timing bucket.',
    requiresLocalRoute: true,
  }),
  Object.freeze({
    id: 'BASIC_STATUS',
    title: 'Basic status',
    purpose:
      'Read one basic status response and record only redacted field names/types and coarse state categories.',
    requiresLocalRoute: true,
  }),
  Object.freeze({
    id: 'BOUNDED_MEDIA_PAGE',
    title: `Bounded media page (max ${MAX_MEDIA_PAGE_SIZE})`,
    purpose: `Request one page with a maximum of ${MAX_MEDIA_PAGE_SIZE} entries and record only a count bucket, parseability, pagination signal, and safe metadata field shapes.`,
    requiresLocalRoute: true,
  }),
] satisfies readonly OperationDescriptor[]);

/** Return the ordered, immutable operation catalog. */
export function listOperations(): readonly OperationDescriptor[] {
  return OPERATION_DESCRIPTORS;
}

/** Look up one operation descriptor by id. */
export function getOperation(id: OperationId): OperationDescriptor {
  const found = OPERATION_DESCRIPTORS.find(descriptor => descriptor.id === id);
  if (found === undefined) {
    throw new Error(`Unknown diagnostic operation: ${id}`);
  }
  return found;
}

/** Clamp a requested page size to the harness maximum. */
export function clampMediaPageSize(requested: number): number {
  if (!Number.isFinite(requested) || requested < 1) {
    return 1;
  }
  return Math.min(Math.floor(requested), MAX_MEDIA_PAGE_SIZE);
}
