---
name: task-review
description: Short review of one finished task of the ticketing project against the spec, in Egyptian Arabic - verdict, real problems with fixes, edge cases, the Nest concept it exercised. Use when the user says a single task is done ("خلصت الـ JwtStrategy", "راجع لي التاسك ده") or pastes code for one task.
license: MIT
---

# Task review (one task at a time)

Use this when Ibrahim says a single task is done ("خلصت الـ JwtStrategy", "راجع لي التاسك ده") or pastes code for one task. It is lighter and faster than the phase review: one task, a short answer, a clear verdict.

## Steps

1. Identify the task. Read the matching phase and task in PROJECT_SPEC.md and the architecture decisions in section 6. If the task is unclear, ask once which one.
2. Read his code for that task only (files he names, or the files that changed). If you cannot access it, ask him to paste it. Read only; do not edit files.
3. Run the checks that apply to the task (build, lint, the related tests) and report the real output. If there are no tests yet for this task, say so. Never claim something works without running it.
4. Report in the chat in Egyptian Arabic (RTL rules: no line starts with an English word or a number), in this order:
   - **الحكم:** one line. Done, done with fixes, or not done yet.
   - **مشاكل:** real problems, most serious first. For each: where it is, what goes wrong and when, and the fix as a code example in the chat. Be blunt about bad design even if it works.
   - **حالات حدية:** edge cases the task should handle and does not (empty input, duplicate request, expired token, two parallel requests, shutdown in the middle of work).
   - **المفهوم:** the Nest concept this task exercised, in two lines, and whether he used it the intended way. If he used it in a shallow way, explain what he missed.
   - **من غير تعديلات:** only if everything is fine, say so in one line and name the next task from the spec.

Keep it short. A task with no problems gets a short review, not a padded one.

## Rules

- Show fixes as code in the chat only. Never edit project files unless he explicitly asks in that message.
- Do not quiz him and do not ask him why he did something. If the reason is unclear, explain the risk yourself.
- Review only this task. If you notice a problem in older code or a later phase, mention it in one line at the end, no more.
- For concurrency-related tasks (reservations, orders, queue jobs) always check: transaction boundaries, locking or conditional update, idempotency, and what happens if the job or request runs twice.
- Do not repeat what the phase review does (whole-phase summary, progress notes). If he wants that, point him to the `phase-review` skill.
