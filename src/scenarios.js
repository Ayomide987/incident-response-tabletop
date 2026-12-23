'use strict';
/* Fictional tabletop scenarios. No real organisation, person or incident is depicted. */
(function (root, factory) {
  const data = factory();
  if (typeof module === 'object' && module.exports) module.exports = data;
  root.IRScenarios = data;
})(typeof self !== 'undefined' ? self : this, function () {
  const PHASES = ['prepare', 'detect', 'analyse', 'contain', 'eradicate', 'recover', 'lessons'];
  const DIMENSIONS = ['detection', 'containment', 'comms', 'evidence', 'legal'];

  const scenarios = [
    {
      id: 'ransomware-school',
      title: 'Ransomware in a School',
      sector: 'Education (fictional)',
      summary: 'On a Monday morning, a fictional secondary school finds its file server encrypted and a ransom note on the office PC. Exams start in three days.',
      objectives: ['Protect learners and staff data', 'Keep teaching running safely', 'Preserve evidence before rebuilding', 'Communicate without causing panic'],
      playbook: {
        firstHour: ['Isolate affected systems from the network; do not wipe them', 'Call the incident lead and start a timed log', 'Photograph ransom notes and record affected hosts', 'Check whether backups are offline/immutable and untouched'],
        roles: ['Incident lead (head of school or delegate)', 'IT lead', 'Communications lead', 'Data protection focal person', 'External IR/forensics support if available'],
        comms: ['Staff: short factual holding message, one channel', 'Parents: what happened, what data may be involved, next update time', 'Regulator/insurer/law enforcement as advised by counsel'],
        pitfalls: ['Paying without legal/insurer advice', 'Rebuilding before imaging/logs are preserved', 'Reconnecting restored systems to a still-compromised network', 'Announcing "no data taken" before investigation supports it']
      },
      injects: [
        { id: 'rs-prepare', atMinute: 0, phase: 'prepare', title: 'Before the bell', prompt: 'Facilitator check: the school has backups, but nobody has tested a restore this term. What is the best readiness move to confirm first?',
          choices: [
            { id: 'a', label: 'Assume backups work because the backup job shows green', consequence: 'A green job is not a restore. You discover problems only when you need the data most.', scores: { detection: 1, evidence: 0 } },
            { id: 'b', label: 'Test-restore one critical system and confirm an offline/immutable copy exists', consequence: 'You prove recovery is real and learn restore time before an incident forces the lesson.', scores: { detection: 3, containment: 3, evidence: 2 } },
            { id: 'c', label: 'Buy more storage so backups can run more often', consequence: 'More copies of untested backups do not equal recoverability.', scores: { detection: 1, containment: 1 } }
          ] },
        { id: 'rs-detect', atMinute: 10, phase: 'detect', title: 'Ransom note found', prompt: 'The bursar opens the office PC: files are renamed, a ransom note demands payment in 72 hours. What happens in the first 15 minutes?',
          choices: [
            { id: 'a', label: 'Disconnect the PC and file server from the network, leave them powered on, call the incident lead, start a timed log', consequence: 'Spread is limited, volatile evidence survives, and decisions get a single owner.', scores: { detection: 5, containment: 5, evidence: 5, comms: 3 } },
            { id: 'b', label: 'Shut everything down immediately, including unaffected classroom PCs', consequence: 'Spread may stop, but volatile evidence is lost and teaching is disrupted wider than needed.', scores: { detection: 2, containment: 4, evidence: 0, comms: 1 } },
            { id: 'c', label: 'Email the attacker to ask for proof and more time', consequence: 'You engage without legal/insurer advice and may worsen negotiation and evidence positions.', scores: { detection: 1, containment: 0, evidence: 1, legal: 0 } }
          ] },
        { id: 'rs-analyse', atMinute: 35, phase: 'analyse', title: 'How far has it spread?', prompt: 'Two more office PCs show encrypted files. The student records database server looks normal. What do you establish next?',
          choices: [
            { id: 'a', label: 'Declare the database safe because it looks normal', consequence: 'Absence of symptoms is not evidence of absence. Quiet access is common before detonation.', scores: { detection: 0, evidence: 0, legal: 1 } },
            { id: 'b', label: 'Reimage the two PCs quickly so staff can work', consequence: 'Work resumes on those PCs, but logs and malware artefacts needed to scope the incident are destroyed.', scores: { detection: 1, containment: 2, evidence: 0 } },
            { id: 'c', label: 'Scope from logs and network records: first-seen time, affected hosts, accounts used, data accessed; preserve images/logs', consequence: 'You can bound the incident, target containment, and later support notifications with facts.', scores: { detection: 5, containment: 3, evidence: 5, legal: 3 } }
          ] },
        { id: 'rs-contain', atMinute: 60, phase: 'contain', title: 'Contain without closing the school', prompt: 'Leadership wants classes to continue. The network is flat: office and classroom devices share segments. Best containment?',
          choices: [
            { id: 'a', label: 'Segment/isolate office systems and servers, disable compromised accounts, keep classroom devices on a clean segment with monitoring', consequence: 'Teaching continues on a defensible segment while the blast radius is fenced.', scores: { containment: 5, detection: 3, comms: 3 } },
            { id: 'b', label: 'Leave everything connected so lessons are not disrupted', consequence: 'The attacker and malware keep their pathways. Convenience now, larger incident later.', scores: { containment: 0, detection: 0 } },
            { id: 'c', label: 'Close the school for a week with no assessment', consequence: 'Risk falls, but an unscoped shutdown harms learners and still does not remove the attacker.', scores: { containment: 3, comms: 1 } }
          ] },
        { id: 'rs-eradicate', atMinute: 120, phase: 'eradicate', title: 'Remove the foothold', prompt: 'Investigation suggests entry via a phished staff account with no MFA, plus a dormant remote-access tool. Eradication plan?',
          choices: [
            { id: 'a', label: 'Reset only the phished password', consequence: 'Sessions, tokens and the remote-access tool may keep the attacker inside.', scores: { containment: 1, detection: 1, evidence: 1 } },
            { id: 'b', label: 'Revoke sessions/tokens, reset exposed credentials, enforce MFA, remove the remote tool, hunt for persistence, then rebuild affected hosts from known-good media', consequence: 'You remove access paths, not just symptoms, before trusting rebuilt systems.', scores: { containment: 5, detection: 4, evidence: 4 } },
            { id: 'c', label: 'Install antivirus and run a full scan on the file server', consequence: 'Useful hygiene, but it does not address identity compromise or persistence by itself.', scores: { containment: 2, detection: 2 } }
          ] },
        { id: 'rs-recover', atMinute: 180, phase: 'recover', title: 'Exams in three days', prompt: 'Backups from Friday test-restore cleanly. Leadership asks: pay, restore, or rebuild manually?',
          choices: [
            { id: 'a', label: 'Restore from tested backups into the clean segment, validate records, monitor closely, and take legal/insurer advice before any payment discussion', consequence: 'Recovery is evidence-based and does not fund or trust the attacker.', scores: { containment: 4, evidence: 3, legal: 5, comms: 3 } },
            { id: 'b', label: 'Pay quickly so exams are not at risk', consequence: 'Payment guarantees nothing, may breach policy/law, and does not remove the foothold.', scores: { containment: 0, legal: 0, evidence: 0 } },
            { id: 'c', label: 'Restore everything back onto the original flat network immediately', consequence: 'Restored systems return to the same exposure that allowed spread.', scores: { containment: 1, detection: 1 } }
          ] },
        { id: 'rs-lessons', atMinute: 240, phase: 'lessons', title: 'Tell parents, learn the lesson', prompt: 'Records access is still being confirmed. Parents are asking questions on social media. What closes the exercise well?',
          choices: [
            { id: 'a', label: 'Say nothing until every fact is known', consequence: 'Silence fills with rumour, and notification clocks may be running.', scores: { comms: 0, legal: 1 } },
            { id: 'b', label: 'Post that no data was taken, to calm everyone', consequence: 'An unsupported claim becomes the story if investigation later contradicts it.', scores: { comms: 1, legal: 0, evidence: 0 } },
            { id: 'c', label: 'Send a factual holding update with next-update time, assess NDPA notification duties with counsel, and schedule an after-action review with owners and dates', consequence: 'Trust is protected with honesty, legal duties are assessed, and fixes get owners.', scores: { comms: 5, legal: 5, evidence: 3 } }
          ] }
      ]
    },
    {
      id: 'bec-payment-fraud',
      title: 'BEC Payment Fraud',
      sector: 'Finance / SME (fictional)',
      summary: 'A fictional trading company\'s accountant receives an urgent email, apparently from the CEO, to pay a new supplier account. The money has just left.',
      objectives: ['Stop or recall the payment fast', 'Secure the compromised mailbox/identity', 'Preserve headers and logs', 'Fix payment controls so one email cannot move money'],
      playbook: {
        firstHour: ['Call the bank immediately: recall/freeze request with payment reference', 'Preserve the original email with full headers; do not delete or forward-and-delete', 'Revoke sessions, reset credentials, check mailbox rules and forwarding', 'Warn finance staff about follow-up attempts'],
        roles: ['Incident lead', 'Finance lead', 'IT/identity admin', 'Bank relationship contact', 'Legal counsel'],
        comms: ['Bank: immediate, by phone, with reference numbers', 'Internal: need-to-know alert, no blame language', 'Supplier/CEO: verify through a known channel, not reply-to'],
        pitfalls: ['Replying to the fraudulent thread to verify', 'Resetting password but leaving sessions/rules alive', 'Waiting for perfect attribution before calling the bank', 'Treating it as only a training problem']
      },
      injects: [
        { id: 'bec-prepare', atMinute: 0, phase: 'prepare', title: 'The control that should exist', prompt: 'Before the scenario: which payment control most reduces BEC risk for a small finance team?',
          choices: [
            { id: 'a', label: 'Dual approval plus call-back verification to a known number for new/changed bank details', consequence: 'One compromised mailbox cannot complete the fraud alone.', scores: { containment: 5, detection: 3, legal: 2 } },
            { id: 'b', label: 'A poster reminding staff to be careful with email', consequence: 'Awareness helps, but it is not a control when urgency and authority are faked well.', scores: { detection: 1 } },
            { id: 'c', label: 'Let the CEO approve payments by email reply', consequence: 'That is exactly the channel BEC impersonates.', scores: { containment: 0, detection: 0 } }
          ] },
        { id: 'bec-detect', atMinute: 10, phase: 'detect', title: 'Money has left', prompt: 'The real CEO says they sent no such instruction. The transfer left 20 minutes ago. First move?',
          choices: [
            { id: 'a', label: 'Investigate quietly for a day to be certain before bothering the bank', consequence: 'Recall windows close fast. Certainty is a luxury the payment rail does not offer.', scores: { containment: 0, evidence: 2, legal: 0 } },
            { id: 'b', label: 'Call the bank now to request recall/freeze, give references, and log times and names', consequence: 'Speed is the control. The bank can act while investigation continues.', scores: { containment: 5, comms: 4, evidence: 3, legal: 3 } },
            { id: 'c', label: 'Email the "supplier" demanding a refund', consequence: 'You tip off the fraudster and waste the recall window.', scores: { containment: 0, comms: 0 } }
          ] },
        { id: 'bec-analyse', atMinute: 30, phase: 'analyse', title: 'Spoofed or compromised?', prompt: 'Headers show the message came from a lookalike domain, but the accountant also clicked a login link last week. How do you analyse?',
          choices: [
            { id: 'a', label: 'Preserve original message/headers, check sign-in logs, mailbox rules, forwarding and sent items; treat identity as potentially compromised until cleared', consequence: 'You separate spoofing from account takeover with evidence, and cover both.', scores: { detection: 5, evidence: 5, containment: 3 } },
            { id: 'b', label: 'It is a lookalike domain, so no account work is needed', consequence: 'The clicked login link may be the real story. Lookalike and compromise can coexist.', scores: { detection: 1, evidence: 1 } },
            { id: 'c', label: 'Delete the email so nobody clicks it again', consequence: 'The best evidence of sender infrastructure and timing is gone.', scores: { evidence: 0, detection: 0 } }
          ] },
        { id: 'bec-contain', atMinute: 55, phase: 'contain', title: 'Lock the identity down', prompt: 'A hidden mailbox rule forwards finance mail externally. Containment steps?',
          choices: [
            { id: 'a', label: 'Remove the rule only', consequence: 'The session or credential that created it may simply recreate it.', scores: { containment: 2, detection: 1 } },
            { id: 'b', label: 'Revoke sessions/tokens, reset password, enforce MFA, remove rules/forwarding, review app consents, and hunt for other affected mailboxes', consequence: 'Identity containment is complete enough to trust the mailbox again.', scores: { containment: 5, detection: 4, evidence: 3 } },
            { id: 'c', label: 'Tell the accountant to watch for strange emails', consequence: 'Vigilance is not containment while forwarding continues.', scores: { containment: 0, comms: 1 } }
          ] },
        { id: 'bec-eradicate', atMinute: 90, phase: 'eradicate', title: 'Stop the next attempt', prompt: 'Two more staff receive similar payment requests from another lookalike domain. Eradication focus?',
          choices: [
            { id: 'a', label: 'Block the lookalike domains, search/remove matching messages, check DMARC/SPF/DKIM alignment, and brief finance on the exact pattern', consequence: 'You cut the campaign infrastructure and raise detection where it matters.', scores: { containment: 5, detection: 5, comms: 3 } },
            { id: 'b', label: 'Wait to see if anyone else pays', consequence: 'The campaign continues against the same control gap.', scores: { containment: 0, detection: 0 } },
            { id: 'c', label: 'Change the company logo in email signatures', consequence: 'Cosmetic change; attacker domains and payment process are untouched.', scores: { containment: 0, comms: 1 } }
          ] },
        { id: 'bec-recover', atMinute: 140, phase: 'recover', title: 'Bank outcome and trust', prompt: 'The bank recovers part of the funds. Leadership wants normal payments resumed today. Safe recovery?',
          choices: [
            { id: 'a', label: 'Resume as before; the lesson has been learned', consequence: 'Memory fades. The process that allowed one email to move money remains.', scores: { containment: 0, legal: 1 } },
            { id: 'b', label: 'Resume with dual approval, call-back for bank-detail changes, payment limits, and a finance huddle on the new rules', consequence: 'Operations continue with controls matched to the demonstrated risk.', scores: { containment: 5, comms: 4, legal: 3 } },
            { id: 'c', label: 'Stop all supplier payments indefinitely', consequence: 'Fraud risk falls, but the business cannot operate; controls beat shutdowns.', scores: { containment: 2, comms: 1 } }
          ] },
        { id: 'bec-lessons', atMinute: 200, phase: 'lessons', title: 'Report and improve', prompt: 'What does a good close-out include?',
          choices: [
            { id: 'a', label: 'Blame the accountant in a company-wide email', consequence: 'Blame suppresses future reporting, which is your earliest detection.', scores: { comms: 0, detection: 0 } },
            { id: 'b', label: 'Timeline, loss/recovery figures, police/insurer/bank reports as advised, control fixes with owners and dates, and a no-blame staff briefing', consequence: 'The organisation learns, reports properly, and keeps reporting culture alive.', scores: { comms: 5, legal: 5, evidence: 4 } },
            { id: 'c', label: 'File the bank letter and move on', consequence: 'No owned fixes means the next attempt tests the same gap.', scores: { comms: 1, legal: 2 } }
          ] }
      ]
    },
    {
      id: 'leaked-customer-database',
      title: 'Leaked Customer Database',
      sector: 'E-commerce (fictional)',
      summary: 'A fictional online store is told a sample of its customer database — names, emails, phone numbers, order history — is circulating in a chat group.',
      objectives: ['Verify the leak without spreading it further', 'Close the access path', 'Assess NDPA notification duties', 'Protect customers with honest, useful guidance'],
      playbook: {
        firstHour: ['Preserve the sample and source details securely; restrict access', 'Identify the likely source system and recent access/export logs', 'Rotate exposed credentials/keys and review admin access', 'Engage legal/data-protection advice early'],
        roles: ['Incident lead', 'Engineering lead', 'Data protection focal person', 'Customer communications lead', 'Legal counsel'],
        comms: ['Customers: what data, what you are doing, what they should do, next update', 'Regulator: assess NDPA breach notification with counsel', 'Internal: need-to-know, no forwarding the leaked file around'],
        pitfalls: ['Downloading/sharing the full leak casually', 'Resetting passwords before knowing if hashes were exposed', 'Claiming "no financial data" before scoping', 'Fixing the hole and skipping notification analysis']
      },
      injects: [
        { id: 'leak-prepare', atMinute: 0, phase: 'prepare', title: 'Data you cannot protect if you cannot find it', prompt: 'Which readiness item matters most before a leak?',
          choices: [
            { id: 'a', label: 'A data map: what personal data lives where, who can export it, and how exports are logged', consequence: 'Scoping a leak becomes hours of work, not days of guessing.', scores: { detection: 4, evidence: 3, legal: 3 } },
            { id: 'b', label: 'A longer privacy policy', consequence: 'Policy text does not locate data or log exports.', scores: { legal: 1 } },
            { id: 'c', label: 'Giving every staff member admin access for convenience', consequence: 'Blast radius and insider/export risk grow quietly.', scores: { containment: 0, detection: 0 } }
          ] },
        { id: 'leak-detect', atMinute: 10, phase: 'detect', title: 'A sample appears', prompt: 'A customer sends a screenshot and a small sample file that matches real orders. First steps?',
          choices: [
            { id: 'a', label: 'Forward the sample to the whole company to ask if it looks real', consequence: 'You spread the very personal data you are trying to protect.', scores: { evidence: 0, legal: 0, comms: 0 } },
            { id: 'b', label: 'Secure the sample with restricted access, record source/time, verify against records minimally, and open an incident log', consequence: 'Verification happens without amplifying exposure, and evidence stays clean.', scores: { detection: 5, evidence: 5, legal: 3 } },
            { id: 'c', label: 'Tell the customer it is probably fake and close the ticket', consequence: 'A matching sample deserves investigation, not dismissal.', scores: { detection: 0, comms: 0 } }
          ] },
        { id: 'leak-analyse', atMinute: 40, phase: 'analyse', title: 'Find the door', prompt: 'Export logs show a bulk export at 02:00 from an old admin account. Analysis priorities?',
          choices: [
            { id: 'a', label: 'Determine scope: records, fields, time window, account activity, other exports, and whether password hashes/payment data were included', consequence: 'Notification and customer guidance can be based on facts, not fear.', scores: { detection: 5, evidence: 5, legal: 4 } },
            { id: 'b', label: 'Assume only the sample rows are affected', consequence: 'Samples are advertisements. Scope is usually larger until proven otherwise.', scores: { detection: 0, legal: 0 } },
            { id: 'c', label: 'Delete the old admin account and its logs', consequence: 'You remove the account and the evidence trail in one move.', scores: { evidence: 0, containment: 2 } }
          ] },
        { id: 'leak-contain', atMinute: 70, phase: 'contain', title: 'Close the access path', prompt: 'The old admin account is still active with a shared password. Containment?',
          choices: [
            { id: 'a', label: 'Disable the account, revoke sessions/keys, rotate shared secrets, review all admin/export permissions, and alert on bulk exports', consequence: 'The demonstrated path is closed and similar paths are reviewed.', scores: { containment: 5, detection: 4, evidence: 3 } },
            { id: 'b', label: 'Change the shared password and tell the team the new one', consequence: 'Shared credentials remain shared, unaccountable, and leak-prone.', scores: { containment: 1 } },
            { id: 'c', label: 'Watch the account for a week to see who uses it', consequence: 'Observation without containment risks a second export.', scores: { containment: 0, detection: 2 } }
          ] },
        { id: 'leak-eradicate', atMinute: 120, phase: 'eradicate', title: 'Remove the root cause', prompt: 'Root cause: dormant admin access, no MFA, unlogged exports. Eradication plan?',
          choices: [
            { id: 'a', label: 'Remove dormant accounts, enforce MFA and least privilege, log and approve bulk exports, and review vendor/API access', consequence: 'The class of failure is addressed, not only the one account.', scores: { containment: 5, detection: 4, legal: 2 } },
            { id: 'b', label: 'Add a warning banner in the admin panel', consequence: 'A banner does not stop a compromised or misused account.', scores: { containment: 0, comms: 1 } },
            { id: 'c', label: 'Move the database to a new server with the same accounts', consequence: 'New address, same keys under the mat.', scores: { containment: 1 } }
          ] },
        { id: 'leak-recover', atMinute: 180, phase: 'recover', title: 'Protect customers', prompt: 'Scope confirms names, emails, phones and order history; no payment card data; password hashes were not in the export. Customer recovery steps?',
          choices: [
            { id: 'a', label: 'Notify affected customers honestly: data involved, phishing risk, what you have fixed, support channel, and next update; force resets only if credential risk warrants it', consequence: 'Customers can protect themselves, and guidance matches the actual exposure.', scores: { comms: 5, legal: 4, detection: 2 } },
            { id: 'b', label: 'Send a vague "we value your privacy" email with no specifics', consequence: 'Customers learn nothing useful and trust erodes when details emerge elsewhere.', scores: { comms: 1, legal: 1 } },
            { id: 'c', label: 'Offer a discount code instead of an explanation', consequence: 'Marketing is not incident communication.', scores: { comms: 0 } }
          ] },
        { id: 'leak-lessons', atMinute: 240, phase: 'lessons', title: 'NDPA and the after-action', prompt: 'What completes the response?',
          choices: [
            { id: 'a', label: 'Assess NDPA breach notification to the Nigeria Data Protection Commission and affected individuals with counsel, document decisions, and run an after-action review with owned fixes', consequence: 'Legal duties are handled deliberately and improvements are tracked.', scores: { legal: 5, comms: 4, evidence: 4 } },
            { id: 'b', label: 'Skip regulatory analysis because the hole is fixed', consequence: 'Fixing the hole does not erase notification duties or the record of decisions.', scores: { legal: 0 } },
            { id: 'c', label: 'Wait to see if anyone complains before deciding anything', consequence: 'Clocks and trust do not wait with you.', scores: { legal: 0, comms: 0 } }
          ] }
      ]
    }
  ];

  return { PHASES, DIMENSIONS, scenarios };
});
