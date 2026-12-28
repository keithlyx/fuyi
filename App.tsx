/**
 * Spike diagnostic root.
 *
 * RICOH-SPIKE-001 intentionally replaces the foundation placeholder with the
 * disposable diagnostic feasibility harness required by the human-operated
 * physical-camera procedure. This is NOT product navigation and NOT the Alpha
 * UX. It contains no production `CameraAdapter`, persistence, sync queue, or
 * capability model.
 *
 * The foundation placeholder exists only in the reviewed working tree and its
 * evidence records; it is not in committed Git history. A later, separately
 * reviewed task owns the real application root.
 *
 * @format
 */

import React from 'react';

import DiagnosticHarnessScreen from './spike/DiagnosticHarnessScreen';

function App(): React.JSX.Element {
  return <DiagnosticHarnessScreen />;
}

export default App;
