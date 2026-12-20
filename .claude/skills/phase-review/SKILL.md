---
name: phase-review
description: Honest review of a finished phase of the ticketing project against the spec, in Egyptian Arabic - what matches, real problems with fixes, missing tasks, concepts exercised, weak spots and a progress-note summary. Use when the user says a phase is finished or asks for a review of his code for a phase.
license: MIT
---

# Phase review

Use this when Ibrahim says a phase is finished or asks for a review of his code for a phase.

## Steps

1. Read PROJECT_SPEC.md (phase tasks, section 6 architecture decisions, section 10 conventions) and CLAUDE.md. Identify which phase is being reviewed.
2. Read his code for that phase. If the code is not available, ask him to paste the relevant files. Read only; do not edit files.
3. Run build, lint and tests if the project has them, and report the real output. Do not claim anything passes without running it.
4. Review against the spec and report in the chat, in Egyptian Arabic (RTL rules: no line starts with an English word or a number):
   - **اتعمل صح:** what matches the spec and decisions, briefly.
   - **مشاكل:** real problems, most serious first. For each: where it is, what goes wrong and when, and the fix with a code example in the chat. Be blunt about bad design even if it works (leaking Prisma models, forwardRef instead of events, REQUEST scope without reason, process.env outside config, missing cleanup in lifecycle hooks, non-idempotent handlers, missing tests).
   - **تاسكات ناقصة:** tasks from the phase that are missing or only half done.
   - **المفاهيم اللي اتطبقت:** which concepts from the spec this phase exercised, and which ones were skipped or used superficially.
   - **نقط ضعف:** topics that look shaky from the code, with what to review before the next phase.
   - **الخطوة الجاية:** the next phase and its prerequisites in one or two lines.
5. Finish with a short summary he can paste into his progress notes (what was done, concepts practiced, what to review).

## Rules

- Show fixes as code in the chat only. Never edit project files unless he explicitly asks in that message.
- Do not quiz him and do not ask him why he did something. If the reason is unclear, explain the risk yourself.
- For the reservation phase (Phase 3), always check: transaction, row locking or conditional update, idempotency key, hold expiry job, and the parallel-requests test.
- Do not review code from later phases; mention it in one line if it is there.
