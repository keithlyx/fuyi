import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(path, 'utf8').trim();
const plan = JSON.parse(read('tasks/xm5.json'));
const cards = {
  'FUJI-BASE': 'XM5-A',
  'FUJI-IMPORT': 'XM5-B',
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

function validate({ tasks, approval }) {
  const byId = new Map(tasks.map(t => [t.id, t]));
  assert.equal(byId.size, tasks.length, 'Duplicate task');
  for (const id of ['FUJI-PLAN', ...Object.keys(cards)])
    assert(byId.has(id), id);
  if (approval !== null) {
    const decision = JSON.parse(evidence(approval));
    assert.equal(decision.task, 'FUJI-PLAN');
    assert.equal(decision.decision, 'APPROVED');
    assert(decision.owner && decision.date && decision.scope);
    assert(['notebook', 'direct-first'].includes(decision.route));
    if (decision.route === 'direct-first') {
      assert(byId.get('FUJI-RECIPE').dependencies.includes('FUJI-DIRECT'));
    }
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
    for (const path of t.authoritative_documents) assert(read(path), path);
    if (cards[t.id])
      assert.equal(t.hardware_validation_requirement, 'REQUIRED');
    if (['TODO', 'BLOCKED'].includes(t.status)) continue;
    if (t.id !== 'FUJI-PLAN' || t.status === 'DONE')
      assert(approval, 'Missing owner approval');
    for (const dep of t.dependencies)
      assert.equal(byId.get(dep).status, 'DONE', dep);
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
  'tasks, 6 negative cases, entry boundary',
);
