# Incident Response Tabletop Simulator

**Lab project** by **Ayomide Titus Alonge** (Ibadan, Nigeria) — cybersecurity / SOC track of my portfolio: https://ayomide987.github.io/

> **Fictional exercise material.** Every organisation, person and incident here is invented for training. No real incident is claimed or depicted. Regulatory references (e.g. Nigeria's NDPA) are discussion prompts, not legal advice.

## The problem

Most organisations discover their incident response gaps during a real incident: nobody knows who can authorise isolation, the bank recall number is in someone's inbox, evidence gets wiped by a helpful rebuild, and the first public message says more than the facts support. Tabletop exercises surface those gaps cheaply — but only if they are structured, timed, scored, and written up. This simulator provides that structure.

## What it does

Three facilitated scenarios, each with **7 timed injects** mapped to the **NIST SP 800-61** lifecycle (prepare → detect → analyse → contain → eradicate → recover → lessons learned):

| Scenario | Sector | Core tension |
|---|---|---|
| Ransomware in a School | Education | Exams in three days vs. evidence, backups and parent communications |
| BEC Payment Fraud | Finance / SME | Money already gone: bank recall speed vs. identity compromise |
| Leaked Customer Database | E-commerce | Verify and scope a leak without spreading it; NDPA notification analysis |

Each inject offers three decisions with written consequences. Choices are scored against a five-dimension rubric:

- **Detection & analysis** · **Containment & eradication** · **Communications** · **Evidence preservation** · **Legal / regulatory**

At the end you get dimension scores with bands (Excellent / Strong / Developing / At risk), named gaps with improvement actions, and a downloadable **after-action report** (Markdown) containing the timeline, every decision and consequence, the rubric table, gaps, and an improvement plan with owner/date columns. A **playbook library** gives one page per scenario: first hour, roles, communications, pitfalls.

## Architecture

Zero dependencies. Node.js built-ins and vanilla HTML/CSS/JS only — no CDN, no build step.

```
src/scenarios.js   Scenario data: injects, choices, consequences, rubric scores, playbooks
src/engine.js      Pure logic: session state, scoring, bands, gaps, report generation
index.html/app.js  Browser UI (same engine, loaded directly)
server.js          Tiny static server (127.0.0.1) + /api/health
playbooks/*.md     Playbook page per scenario
examples/          Sample after-action report (best-play run)
tests/             Automated tests (node tests/run-tests.js)
```

The engine is deliberately pure (no I/O): the same code runs in the browser UI and in Node tests, so what is tested is what is played.

## How to run

```bash
npm start          # http://127.0.0.1:4182
npm test           # automated tests
```

Or open `index.html` directly in a browser.

### How to facilitate (45–60 minutes)

1. Pick a scenario; assign roles from its playbook page (incident lead, IT, comms, data-protection focal person, legal).
2. Read each inject aloud at its clock time (T+0 to T+240 simulated minutes). Give the room 3–5 minutes per decision.
3. The group must commit to one choice before seeing the consequence. Disagreement is the point — note it for the after-action.
4. Finish with the score screen: which dimensions fell below 70%, and who owns each improvement action by when?
5. Download the after-action report and file it with owners and dates filled in.

## Verification

Automated tests actually run: **18 passed, 0 failed** (`npm test`), covering scenario/phase coverage, timed-inject ordering, session state transitions, scoring bands at boundaries, best-play (Excellent) vs. worst-play (At risk) discrimination in all three scenarios, gap generation, report contents, playbook presence, and zero external URLs. Smoke-verified locally: UI, assets, playbook page and `/api/health` served with HTTP 200; encoded path traversal returns 403.

## Limitations (stated plainly)

- Multiple-choice decisions simplify reality; real incidents have incomplete information, parallel workstreams and no tidy options.
- Scores are a facilitation aid, not a maturity certification. Rubric weights are judgement calls, documented in the scenario data.
- Single-player/facilitated-screen only: no multi-user rooms, timers enforced by the app, or saved sessions.
- Legal/regulatory content (NDPA, insurer, law-enforcement steps) is a discussion prompt. Real incidents need qualified counsel in the relevant jurisdiction.
- Scenarios are Nigeria-flavoured (NDPA, school/SME/e-commerce contexts) and fictional; adapt injects before use elsewhere.

## Production next steps

- Multi-participant rooms with role-based views and a facilitator console (inject release, timer, notes).
- Scenario authoring format + validation CLI so teams can write their own injects.
- Export to PDF/Word, and action tracking (owner, due date, status) across exercises.
- Mapped control references (NIST CSF / ISO 27035) per inject for audit-friendly reporting.
- Accessibility pass with screen-reader testing and keyboard-only play.

## Interview talking points

- Why tabletop exercises fail without scoring and an after-action: discussion feels productive, but unowned gaps survive.
- The recurring lesson across all three scenarios: speed on the irreversible things (bank recall, isolation, evidence preservation), honesty on the uncertain things (scope, data exposure), and identity containment (sessions/tokens/MFA) over symptom fixes.
- How the rubric was designed so best play scores Excellent and worst play scores At risk in every scenario — discrimination is tested, not assumed.
- Why the engine is pure and shared between UI and tests: one source of truth for scoring.
