# Playbook — BEC Payment Fraud

> FICTIONAL TABLETOP MATERIAL. No real organisation, person or incident is depicted.

**Sector:** Finance / SME (fictional)

A fictional trading company's accountant receives an urgent email, apparently from the CEO, to pay a new supplier account. The money has just left.

## Objectives
- Stop or recall the payment fast
- Secure the compromised mailbox/identity
- Preserve headers and logs
- Fix payment controls so one email cannot move money

## First hour
- Call the bank immediately: recall/freeze request with payment reference
- Preserve the original email with full headers; do not delete or forward-and-delete
- Revoke sessions, reset credentials, check mailbox rules and forwarding
- Warn finance staff about follow-up attempts

## Roles
- Incident lead
- Finance lead
- IT/identity admin
- Bank relationship contact
- Legal counsel

## Communications
- Bank: immediate, by phone, with reference numbers
- Internal: need-to-know alert, no blame language
- Supplier/CEO: verify through a known channel, not reply-to

## Pitfalls
- Replying to the fraudulent thread to verify
- Resetting password but leaving sessions/rules alive
- Waiting for perfect attribution before calling the bank
- Treating it as only a training problem

## Inject map (facilitator)

- T+0 min · prepare · The control that should exist
- T+10 min · detect · Money has left
- T+30 min · analyse · Spoofed or compromised?
- T+55 min · contain · Lock the identity down
- T+90 min · eradicate · Stop the next attempt
- T+140 min · recover · Bank outcome and trust
- T+200 min · lessons · Report and improve

Framework: NIST SP 800-61 lifecycle. Regulatory references (e.g. NDPA) are discussion prompts, not legal advice.
