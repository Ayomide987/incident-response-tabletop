'use strict';
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const E = require('../src/engine');

let passed = 0, failed = 0;
function check(name, fn) {
  try { fn(); passed++; console.log('ok - ' + name); }
  catch (err) { failed++; console.log('FAIL - ' + name + ': ' + err.message); }
}
function playBest(id) {
  const s = E.createSession(id);
  for (const inject of E.getScenario(id).injects) {
    const sum = (c) => Object.values(c.scores).reduce((a, b) => a + b, 0);
    E.choose(s, inject.choices.reduce((a, c) => (sum(c) > sum(a) ? c : a)).id);
  }
  return s;
}
function playWorst(id) {
  const s = E.createSession(id);
  for (const inject of E.getScenario(id).injects) {
    const sum = (c) => Object.values(c.scores).reduce((a, b) => a + b, 0);
    E.choose(s, inject.choices.reduce((a, c) => (sum(c) < sum(a) ? c : a)).id);
  }
  return s;
}

check('three fictional scenarios exist with expected ids', () => {
  assert.deepStrictEqual(E.scenarios.map((s) => s.id), ['ransomware-school', 'bec-payment-fraud', 'leaked-customer-database']);
});
check('scenario validation passes (phases, choices, dimensions)', () => {
  assert.deepStrictEqual(E.validateScenarios(), []);
});
check('every scenario covers all 7 NIST phases', () => {
  for (const s of E.scenarios) {
    assert.deepStrictEqual([...new Set(s.injects.map((i) => i.phase))].sort(), [...E.PHASES].sort());
  }
});
check('injects are timed and strictly increasing', () => {
  for (const s of E.scenarios) {
    for (let i = 1; i < s.injects.length; i++) assert.ok(s.injects[i].atMinute > s.injects[i - 1].atMinute);
  }
});
check('new session starts at first inject, incomplete', () => {
  const s = E.createSession('bec-payment-fraud');
  assert.strictEqual(s.complete, false);
  assert.strictEqual(E.currentInject(s).phase, 'prepare');
});
check('choosing advances state and records consequence', () => {
  const s = E.createSession('bec-payment-fraud');
  const d = E.choose(s, 'a');
  assert.ok(d.consequence.length > 10);
  assert.strictEqual(s.decisions.length, 1);
  assert.strictEqual(E.currentInject(s).phase, 'detect');
});
check('unknown scenario and choice throw', () => {
  assert.throws(() => E.createSession('nope'));
  const s = E.createSession('ransomware-school');
  assert.throws(() => E.choose(s, 'zzz'));
});
check('completing all injects completes the session', () => {
  const s = playBest('leaked-customer-database');
  assert.strictEqual(s.complete, true);
  assert.strictEqual(E.currentInject(s), null);
  assert.throws(() => E.choose(s, 'a'));
});
check('best play scores Excellent band (>=85) in every scenario', () => {
  for (const s of E.scenarios) {
    const score = E.scoreSession(playBest(s.id));
    assert.ok(score.overall >= 85, s.id + ' scored ' + score.overall);
    assert.strictEqual(score.band, 'Excellent');
  }
});
check('worst play scores At risk band (<50) in every scenario', () => {
  for (const s of E.scenarios) {
    const score = E.scoreSession(playWorst(s.id));
    assert.ok(score.overall < 50, s.id + ' scored ' + score.overall);
    assert.strictEqual(score.band, 'At risk');
  }
});
check('scoring bands at boundaries', () => {
  assert.strictEqual(E.bandFor(85), 'Excellent');
  assert.strictEqual(E.bandFor(84), 'Strong');
  assert.strictEqual(E.bandFor(70), 'Strong');
  assert.strictEqual(E.bandFor(69), 'Developing');
  assert.strictEqual(E.bandFor(50), 'Developing');
  assert.strictEqual(E.bandFor(49), 'At risk');
});
check('all five rubric dimensions are scored with max > 0', () => {
  const score = E.scoreSession(playBest('ransomware-school'));
  assert.deepStrictEqual(Object.keys(score.dimensions).sort(), [...E.DIMENSIONS].sort());
  for (const d of E.DIMENSIONS) assert.ok(score.dimensions[d].max > 0);
});
check('worst play produces gaps with improvement actions', () => {
  const score = E.scoreSession(playWorst('bec-payment-fraud'));
  assert.ok(score.gaps.length >= 3);
  for (const g of score.gaps) assert.ok(g.improvement.length > 20);
});
check('after-action report contains timeline, rubric, gaps, plan, fictional label', () => {
  const report = E.generateAfterActionReport(playWorst('leaked-customer-database'));
  for (const needle of ['FICTIONAL TABLETOP', 'Scoring rubric', 'Timeline and decisions', '## Gaps', 'Improvement plan', 'NDPA', 'NIST SP 800-61']) {
    assert.ok(report.includes(needle), 'missing: ' + needle);
  }
});
check('report lists every decision with phase and minute', () => {
  const s = playBest('ransomware-school');
  const report = E.generateAfterActionReport(s);
  for (const d of s.decisions) {
    assert.ok(report.includes(d.injectTitle));
    assert.ok(report.includes('T+' + d.atMinute + ' min'));
  }
});
check('playbook page exists per scenario and is labelled fictional', () => {
  for (const s of E.scenarios) {
    const file = path.join(__dirname, '..', 'playbooks', s.id + '.md');
    const text = fs.readFileSync(file, 'utf8');
    assert.ok(text.includes('FICTIONAL'));
    assert.ok(text.includes('First hour'));
  }
});
check('sample after-action example exists and is fictional-labelled', () => {
  const text = fs.readFileSync(path.join(__dirname, '..', 'examples', 'sample-after-action.md'), 'utf8');
  assert.ok(text.includes('FICTIONAL TABLETOP'));
  assert.ok(text.includes('Overall score'));
});
check('no external URLs in UI files (zero dependencies)', () => {
  for (const f of ['index.html', 'app.js', 'styles.css']) {
    const text = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
    assert.ok(!/https?:\/\//.test(text), f + ' references an external URL');
  }
});

console.log('\n' + passed + ' passed, ' + failed + ' failed, ' + (passed + failed) + ' total');
process.exit(failed ? 1 : 0);
