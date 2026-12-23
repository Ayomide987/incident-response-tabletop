'use strict';
/* Tabletop engine: session state, scoring rubric, after-action report.
   Pure logic, no I/O. Works in Node (tests) and the browser (UI). */
(function (root, factory) {
  const deps = (typeof module === 'object' && module.exports)
    ? require('./scenarios')
    : root.IRScenarios;
  const api = factory(deps);
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.IREngine = api;
})(typeof self !== 'undefined' ? self : this, function (data) {
  const { PHASES, DIMENSIONS, scenarios } = data;
  const DIMENSION_LABELS = {
    detection: 'Detection & analysis',
    containment: 'Containment & eradication',
    comms: 'Communications',
    evidence: 'Evidence preservation',
    legal: 'Legal / regulatory'
  };
  const IMPROVEMENTS = {
    detection: 'Improve detection: centralise logs, alert on bulk exports and impossible travel, and rehearse scoping in the first hour.',
    containment: 'Improve containment: pre-authorise isolation steps, segment critical systems, and keep an identity kill-switch checklist (revoke sessions, rotate secrets, enforce MFA).',
    comms: 'Improve communications: keep holding-message templates, one spokesperson, and a promised next-update time in every message.',
    evidence: 'Improve evidence handling: preserve originals with headers/logs, image before rebuilding, restrict access, and keep a timed decision log.',
    legal: 'Improve legal readiness: keep counsel/insurer contacts in the playbook and assess NDPA notification duties early, documenting decisions either way.'
  };

  function getScenario(id) {
    const s = scenarios.find((x) => x.id === id);
    if (!s) throw new Error('Unknown scenario: ' + id);
    return s;
  }

  function createSession(scenarioId, facilitator) {
    const scenario = getScenario(scenarioId);
    return {
      scenarioId,
      facilitator: facilitator || 'Facilitator',
      startedAt: new Date().toISOString(),
      index: 0,
      decisions: [],
      complete: false
    };
  }

  function currentInject(session) {
    const scenario = getScenario(session.scenarioId);
    return session.complete ? null : scenario.injects[session.index] || null;
  }

  function choose(session, choiceId) {
    if (session.complete) throw new Error('Session is already complete');
    const inject = currentInject(session);
    if (!inject) throw new Error('No inject available');
    const choice = inject.choices.find((c) => c.id === choiceId);
    if (!choice) throw new Error('Unknown choice: ' + choiceId);
    const decision = {
      injectId: inject.id,
      phase: inject.phase,
      atMinute: inject.atMinute,
      injectTitle: inject.title,
      choiceId: choice.id,
      choiceLabel: choice.label,
      consequence: choice.consequence,
      scores: Object.assign({}, choice.scores)
    };
    session.decisions.push(decision);
    session.index += 1;
    if (session.index >= getScenario(session.scenarioId).injects.length) session.complete = true;
    return decision;
  }

  function maxScores(scenario) {
    const max = {};
    DIMENSIONS.forEach((d) => { max[d] = 0; });
    scenario.injects.forEach((inject) => {
      DIMENSIONS.forEach((d) => {
        max[d] += Math.max.apply(null, inject.choices.map((c) => c.scores[d] || 0));
      });
    });
    return max;
  }

  function bandFor(percent) {
    if (percent >= 85) return 'Excellent';
    if (percent >= 70) return 'Strong';
    if (percent >= 50) return 'Developing';
    return 'At risk';
  }

  function scoreSession(session) {
    const scenario = getScenario(session.scenarioId);
    const max = maxScores(scenario);
    const earned = {};
    DIMENSIONS.forEach((d) => { earned[d] = 0; });
    session.decisions.forEach((dec) => {
      DIMENSIONS.forEach((d) => { earned[d] += dec.scores[d] || 0; });
    });
    const dimensions = {};
    DIMENSIONS.forEach((d) => {
      const percent = max[d] === 0 ? 100 : Math.round((earned[d] / max[d]) * 100);
      dimensions[d] = { earned: earned[d], max: max[d], percent, band: bandFor(percent), label: DIMENSION_LABELS[d] };
    });
    const totalEarned = DIMENSIONS.reduce((a, d) => a + earned[d], 0);
    const totalMax = DIMENSIONS.reduce((a, d) => a + max[d], 0);
    const overall = totalMax === 0 ? 100 : Math.round((totalEarned / totalMax) * 100);
    const gaps = DIMENSIONS.filter((d) => dimensions[d].percent < 70)
      .map((d) => ({ dimension: d, label: DIMENSION_LABELS[d], percent: dimensions[d].percent, improvement: IMPROVEMENTS[d] }));
    return { dimensions, overall, band: bandFor(overall), gaps, answered: session.decisions.length, totalInjects: scenario.injects.length };
  }

  function generateAfterActionReport(session) {
    const scenario = getScenario(session.scenarioId);
    const score = scoreSession(session);
    const lines = [];
    lines.push('# After-Action Report — ' + scenario.title);
    lines.push('');
    lines.push('> FICTIONAL TABLETOP EXERCISE. No real organisation, person or incident is depicted. Generated by the Incident Response Tabletop Simulator (lab project).');
    lines.push('');
    lines.push('- Scenario: ' + scenario.title + ' (' + scenario.sector + ')');
    lines.push('- Facilitator: ' + session.facilitator);
    lines.push('- Started: ' + session.startedAt);
    lines.push('- Decisions: ' + score.answered + ' of ' + score.totalInjects);
    lines.push('- Overall score: ' + score.overall + '/100 (' + score.band + ')');
    lines.push('');
    lines.push('## Objectives');
    scenario.objectives.forEach((o) => lines.push('- ' + o));
    lines.push('');
    lines.push('## Scoring rubric');
    lines.push('');
    lines.push('| Dimension | Score | Band |');
    lines.push('|---|---:|---|');
    DIMENSIONS.forEach((d) => {
      const x = score.dimensions[d];
      lines.push('| ' + x.label + ' | ' + x.earned + '/' + x.max + ' (' + x.percent + '%) | ' + x.band + ' |');
    });
    lines.push('');
    lines.push('## Timeline and decisions');
    lines.push('');
    if (!session.decisions.length) lines.push('_No decisions recorded._');
    session.decisions.forEach((dec, i) => {
      lines.push('### ' + (i + 1) + '. T+' + dec.atMinute + ' min — ' + dec.injectTitle + ' (' + dec.phase + ')');
      lines.push('- Decision: ' + dec.choiceLabel);
      lines.push('- Consequence: ' + dec.consequence);
      lines.push('');
    });
    lines.push('## Gaps');
    lines.push('');
    if (!score.gaps.length) lines.push('- No dimension scored below 70%. Keep rehearsing to sustain this level.');
    score.gaps.forEach((g) => lines.push('- **' + g.label + '** (' + g.percent + '%): ' + g.improvement));
    lines.push('');
    lines.push('## Improvement plan');
    lines.push('');
    lines.push('| Action | Owner | Due |');
    lines.push('|---|---|---|');
    const actions = score.gaps.length ? score.gaps.map((g) => g.improvement) : ['Re-run the exercise with a harder variant and new participants.'];
    actions.forEach((a) => lines.push('| ' + a + ' | _assign owner_ | _set date_ |'));
    lines.push('| Update the relevant playbook with decisions from this exercise | _assign owner_ | _set date_ |');
    lines.push('| Schedule the next tabletop (rotate scenario) | _assign owner_ | _set date_ |');
    lines.push('');
    lines.push('## Framework note');
    lines.push('');
    lines.push('Phases follow the NIST SP 800-61 incident response lifecycle (prepare, detect, analyse, contain, eradicate, recover, lessons learned), adapted for a facilitated tabletop. Regulatory references (e.g. Nigeria Data Protection Act, NDPA) are discussion prompts, not legal advice.');
    lines.push('');
    return lines.join('\n');
  }

  function validateScenarios() {
    const problems = [];
    scenarios.forEach((s) => {
      const phases = new Set(s.injects.map((i) => i.phase));
      PHASES.forEach((p) => { if (!phases.has(p)) problems.push(s.id + ' missing phase ' + p); });
      s.injects.forEach((inject) => {
        if (inject.choices.length < 3) problems.push(s.id + '/' + inject.id + ' has fewer than 3 choices');
        inject.choices.forEach((c) => {
          if (!c.consequence) problems.push(s.id + '/' + inject.id + '/' + c.id + ' missing consequence');
          Object.keys(c.scores).forEach((d) => {
            if (!DIMENSIONS.includes(d)) problems.push(s.id + '/' + inject.id + ' unknown dimension ' + d);
          });
        });
      });
      const max = maxScores(s);
      DIMENSIONS.forEach((d) => { if (max[d] === 0) problems.push(s.id + ' dimension ' + d + ' can never score'); });
    });
    return problems;
  }

  return { PHASES, DIMENSIONS, DIMENSION_LABELS, scenarios, getScenario, createSession, currentInject, choose, scoreSession, bandFor, generateAfterActionReport, validateScenarios };
});
