import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(path, 'utf8').trim();
const plan = JSON.parse(read('tasks/xm5.json'));
const cards = {
  'FUJI-BASE': 'XM5-A',
  'FUJI-DIRECT': 'XM5-C',
  'FUJI-ALPHA': 'XM5-ALPHA',
};

function evidence(path) {
  assert(
    /^tasks\/evidence\/[\w-]+\.(json|md)$/.test(path),
    'Missing evidence path',
  );
  const body = read(path);
  assert(body, path);
  return body;
}

function hardware(task, record) {
  assert.equal(record.task, task.id);
  assert.equal(record.test_id, cards[task.id]);
  assert.equal(record.outcome, 'PASS');
  for (const key of 'build camera firmware phone os date steps expected actual logs follow_up'.split(
    ' ',
  )) {
    const value = String(record[key] ?? '').trim();
    assert(value && !/^(unknown|n\/a)$/i.test(value), key);
  }
  assert.equal(record.camera, 'X-M5');
  if (task.id !== 'FUJI-BASE')
    assert(/^[a-f0-9]{40}$/.test(record.commit), 'Missing app commit');
}

function sessionAuthorization(task, path) {
  assert(path, 'Physical session authorization required');
  const record = JSON.parse(evidence(path));
  assert.equal(record.task, task.id);
  assert.equal(record.decision, 'APPROVED');
  assert(
    record.owner && record.date && record.session && record.scope,
    'Incomplete session authorization',
  );
  return record;
}

function validateApproval(decision) {
  assert.equal(decision.task, 'FUJI-PLAN');
  assert.equal(decision.decision, 'APPROVED');
  assert(decision.owner && decision.date && decision.scope);
  assert.equal(
    decision.scope,
    'Android prototype IDENTITY through COMPARE',
    'Approval scope',
  );
  assert.equal(decision.route, 'notebook', 'Approval route');
  assert.equal(decision.message, 'proceed', 'Approval message');
}

function validate({ tasks, approval }) {
  const byId = new Map(tasks.map(t => [t.id, t]));
  assert.equal(byId.size, tasks.length, 'Duplicate task');
  for (const id of ['FUJI-PLAN', ...Object.keys(cards)])
    assert(byId.has(id), id);
  if (approval !== null) {
    const decision = JSON.parse(evidence(approval));
    validateApproval(decision);
    assert(['notebook', 'direct-first'].includes(decision.route));
    if (decision.route === 'direct-first') {
      assert(byId.get('FUJI-RECIPE').dependencies.includes('FUJI-DIRECT'));
    }
  }
  const sequence = [
    'FUJI-PLAN',
    'FUJI-IDENTITY',
    'FUJI-RECIPE',
    'FUJI-IMPORT',
    'FUJI-COMPARE',
    'FUJI-ALPHA',
    'FUJI-RELEASE',
  ];
  for (const [i, id] of sequence.entries()) {
    const task = byId.get(id);
    assert(task, id);
    if (i)
      assert(
        task.dependencies.includes(sequence[i - 1]),
        'Missing prerequisite ' + id,
      );
    if (i > 0 && i < 5)
      assert.equal(task.hardware_validation_requirement, 'NOT_REQUIRED');
    if (i > 0 && i < 5)
      assert.deepEqual(
        task.dependencies,
        [sequence[i - 1]],
        'Prototype dependency ' + id,
      );
  }
  const visited = new Set();
  const visiting = new Set();
  function visit(id) {
    assert(byId.has(id), 'Unknown dependency ' + id);
    assert(!visiting.has(id), 'Cycle at ' + id);
    if (visited.has(id)) return;
    visiting.add(id);
    const task = byId.get(id);
    if (id !== 'FUJI-PLAN')
      assert(task.dependencies.length, 'Missing dependency ' + id);
    for (const dep of task.dependencies) visit(dep);
    visiting.delete(id);
    visited.add(id);
  }
  for (const { id } of tasks) visit(id);
  for (const id of ['FUJI-BASE', 'FUJI-ROUTE', 'FUJI-IDENTITY']) {
    assert(
      byId.get('FUJI-DIRECT').dependencies.includes(id),
      'Direct requires ' + id,
    );
  }
  for (const t of tasks) {
    assert(/^FUJI-[A-Z0-9-]+$/.test(t.id), t.id);
    assert(
      'TODO READY CLAIMED IN_PROGRESS IMPLEMENTED REVIEW CHANGES_REQUIRED VERIFICATION BLOCKED DONE'
        .split(' ')
        .includes(t.status),
      t.status,
    );
    for (const key of ['customer_value', 'alternative', 'stop_if'])
      assert(t[key]?.trim(), 'Missing business rationale ' + t.id);
    for (const path of t.authoritative_documents) assert(read(path), path);
    if (cards[t.id])
      assert.equal(t.hardware_validation_requirement, 'REQUIRED');
    if (['TODO', 'BLOCKED'].includes(t.status)) continue;
    if (t.id !== 'FUJI-PLAN' || t.status === 'DONE')
      assert(approval, 'Missing owner approval');
    for (const dep of t.dependencies)
      assert.equal(byId.get(dep).status, 'DONE', dep);
    if (cards[t.id]) sessionAuthorization(t, t.session_authorization);
    if (t.id === 'FUJI-ALPHA') {
      const walkthrough = JSON.parse(evidence(t.walkthrough_result));
      assert.equal(walkthrough.task, t.id);
      assert.equal(walkthrough.outcome, 'PASS');
      assert(
        walkthrough.owner &&
          walkthrough.date &&
          walkthrough.consent &&
          walkthrough.participants === 8,
        'Approved walkthrough required',
      );
      sessionAuthorization(t, t.pilot_approval);
    }
    if (t.id === 'FUJI-DIRECT') {
      assert(
        t.route_authorizations?.length,
        'Direct requires session authorization',
      );
      for (const path of t.route_authorizations) {
        const authorization = JSON.parse(evidence(path));
        assert.equal(authorization.task, t.id);
        assert(['wireless', 'USB-C'].includes(authorization.transport));
        assert.equal(authorization.route_decision, 'PERMITTED');
        const consent = sessionAuthorization(t, authorization.session_consent);
        assert.equal(consent.transport, authorization.transport);
        assert.equal(consent.session, authorization.session);
        if (t.status === 'DONE') {
          const result = JSON.parse(evidence(authorization.hardware_result));
          hardware(t, result);
          assert.equal(result.transport, authorization.transport);
          assert.equal(result.session, authorization.session);
        }
      }
    }
    if (t.status !== 'READY')
      assert(t.owner && t.owner_session && t.branch && t.worktree, t.id);
    if (t.status !== 'DONE') continue;
    assert.equal(t.review_status, 'PASS');
    assert.equal(t.verification_status, 'PASS');
    assert(
      new Set(t.evidence).size >= 2,
      'Review and verification records required',
    );
    t.evidence.forEach(evidence);
    const records = t.evidence
      .filter(path => path.endsWith('.json'))
      .map(path => JSON.parse(evidence(path)));
    const review = records.find(
      record =>
        record.task === t.id &&
        record.kind === 'independent-review' &&
        record.outcome === 'PASS',
    );
    const verification = records.find(
      record =>
        record.task === t.id &&
        record.kind === 'deterministic-verification' &&
        record.outcome === 'PASS',
    );
    assert(
      review?.reviewer && review.reviewer !== t.owner_session,
      'Independent review required',
    );
    assert(
      verification?.commands?.length &&
        verification.commands.every(command => command.exit === 0),
      'Passing command evidence required',
    );
    if (t.hardware_validation_requirement === 'REQUIRED') {
      assert(cards[t.id], 'Define hardware test ID');
      hardware(t, JSON.parse(evidence(t.hardware_result)));
    }
  }
}

validate(plan);
const invalid = (change, expected) => {
  const copy = structuredClone(plan);
  change(copy.tasks, copy);
  assert.throws(() => validate(copy), expected);
};
invalid(tasks => tasks.push(tasks[0]), /Duplicate/);
invalid(tasks => {
  tasks[0].customer_value = '';
}, /Missing business rationale/);
invalid(tasks => {
  tasks.find(t => t.id === 'FUJI-COMPARE').dependencies = ['FUJI-PLAN'];
}, /Missing prerequisite/);
invalid(
  tasks => tasks.find(t => t.id === 'FUJI-PLAN').dependencies.push('FUJI-PLAN'),
  /Cycle/,
);
invalid(
  tasks => tasks.find(t => t.id === 'FUJI-PLAN').dependencies.push('MISSING'),
  /Unknown dependency/,
);
invalid(
  tasks =>
    (tasks.find(t => t.id === 'FUJI-DIRECT').dependencies = ['FUJI-PLAN']),
  /Direct requires/,
);
invalid((tasks, copy) => {
  copy.approval = null;
  tasks.find(t => t.id === 'FUJI-BASE').status = 'READY';
}, /Missing owner approval/);
invalid(tasks => {
  tasks.find(t => t.id === 'FUJI-RECIPE').dependencies.push('FUJI-BASE');
}, /Prototype dependency/);
assert.throws(
  () =>
    validateApproval({
      task: 'FUJI-PLAN',
      decision: 'APPROVED',
      owner: 'user',
      date: '2026-09-18',
      scope: 'Physical testing',
      route: 'notebook',
      message: 'proceed',
    }),
  /Approval scope/,
);
invalid((tasks, copy) => {
  copy.approval = 'tasks/evidence/prototype-approval.json';
  tasks.find(t => t.id === 'FUJI-PLAN').review_status = 'PENDING';
  tasks.find(t => t.id === 'FUJI-PLAN').status = 'DONE';
}, /PASS/);
assert.throws(
  () =>
    hardware(
      { id: 'FUJI-DIRECT' },
      { task: 'FUJI-DIRECT', test_id: 'XM5-A', outcome: 'PASS' },
    ),
  /XM5-C/,
);
assert(
  !/['"][^'"]*\b(mock|spike)\//.test(read('App.tsx')),
  'Keep synthetic imports out of App.tsx',
);
console.log(
  'Plan OK:',
  plan.tasks.length,
  'tasks, negative cases and entry boundary',
);
