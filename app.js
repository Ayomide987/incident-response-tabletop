'use strict';
(function () {
  const E = window.IREngine;
  const $ = (id) => document.getElementById(id);
  let session = null;
  let lastDecision = null;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function renderScenarios() {
    $('scenarios').innerHTML = E.scenarios.map((s) =>
      '<article class="card"><p class="pill">' + esc(s.sector) + '</p><h3>' + esc(s.title) + '</h3><p>' + esc(s.summary) + '</p>' +
      '<p class="meta">' + s.injects.length + ' timed injects · 7 NIST phases · fictional</p>' +
      '<button type="button" data-start="' + esc(s.id) + '">Start exercise</button></article>'
    ).join('');
    document.querySelectorAll('[data-start]').forEach((btn) => {
      btn.addEventListener('click', () => start(btn.getAttribute('data-start')));
    });
    $('playbook-list').innerHTML = E.scenarios.map((s) =>
      '<article class="card"><h3>' + esc(s.title) + ' playbook</h3>' +
      '<h4>First hour</h4><ul>' + s.playbook.firstHour.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' +
      '<h4>Pitfalls</h4><ul>' + s.playbook.pitfalls.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' +
      '<p><a href="playbooks/' + esc(s.id) + '.md">Open full playbook page (.md)</a></p></article>'
    ).join('');
  }

  function start(id) {
    session = E.createSession(id);
    lastDecision = null;
    $('results').hidden = true;
    $('exercise').hidden = false;
    renderInject();
    $('exercise').scrollIntoView({ behavior: 'smooth' });
  }

  function renderInject() {
    const scenario = E.getScenario(session.scenarioId);
    const inject = E.currentInject(session);
    if (!inject) return finish();
    $('scenario-name').textContent = scenario.title;
    $('clock').textContent = 'T+' + inject.atMinute + ' min';
    $('phase').textContent = inject.phase;
    $('bar').style.width = Math.round((session.index / scenario.injects.length) * 100) + '%';
    $('inject-title').textContent = inject.title;
    $('inject-prompt').textContent = inject.prompt;
    $('feedback').hidden = true;
    $('next').hidden = true;
    $('choices').innerHTML = inject.choices.map((c) =>
      '<button type="button" class="choice" data-choice="' + esc(c.id) + '">' + esc(c.label) + '</button>'
    ).join('');
    document.querySelectorAll('[data-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        lastDecision = E.choose(session, btn.getAttribute('data-choice'));
        document.querySelectorAll('[data-choice]').forEach((b) => { b.disabled = true; });
        btn.classList.add('picked');
        $('feedback').hidden = false;
        $('feedback').innerHTML = '<strong>Consequence:</strong> ' + esc(lastDecision.consequence);
        $('next').hidden = false;
        $('next').textContent = session.complete ? 'See results →' : 'Next inject →';
      });
    });
  }

  function finish() {
    $('exercise').hidden = true;
    $('results').hidden = false;
    const score = E.scoreSession(session);
    $('overall').textContent = 'Overall: ' + score.overall + '/100 — ' + score.band;
    $('scores').innerHTML = E.DIMENSIONS.map((d) => {
      const x = score.dimensions[d];
      return '<div class="score"><span>' + esc(x.label) + '</span><div class="progress"><div style="width:' + x.percent + '%"></div></div><strong>' + x.percent + '% (' + esc(x.band) + ')</strong></div>';
    }).join('');
    $('gaps').innerHTML = score.gaps.length
      ? '<h3>Gaps to close</h3><ul>' + score.gaps.map((g) => '<li><strong>' + esc(g.label) + ' (' + g.percent + '%):</strong> ' + esc(g.improvement) + '</li>').join('') + '</ul>'
      : '<p>No dimension below 70%. Re-run with a harder variant to sustain this level.</p>';
    $('report').textContent = E.generateAfterActionReport(session);
    $('results').scrollIntoView({ behavior: 'smooth' });
  }

  $('next').addEventListener('click', renderInject);
  $('restart').addEventListener('click', () => {
    $('results').hidden = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  $('download').addEventListener('click', () => {
    const blob = new Blob([E.generateAfterActionReport(session)], { type: 'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'after-action-' + session.scenarioId + '.md';
    a.click();
    URL.revokeObjectURL(a.href);
  });

  renderScenarios();
})();
