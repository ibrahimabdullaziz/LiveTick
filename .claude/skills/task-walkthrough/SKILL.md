---
name: task-walkthrough
description: Walkthrough before Ibrahim starts coding one task of the ticketing project, in Egyptian Arabic - problem, approach, numbered steps, hard code in chat, traps, and how to verify by hand. Use when he says he is starting a task ("هبدا الـ JwtStrategy", "التاسك الجاية", "عايز أعمل الـ reservation endpoint"). It sits between the phase kickoff (whole phase) and the task review (after he finishes).
license: MIT
---

# Task walkthrough (before he starts coding a task)

Use this when Ibrahim says he is starting a task ("هبدا الـ JwtStrategy", "التاسك الجاية", "عايز أعمل الـ reservation endpoint"). It sits between the phase kickoff (whole phase) and the task review (after he finishes).

## Steps

1. Identify the task. Read the matching phase and task in PROJECT_SPEC.md and the architecture decisions in section 6. If the task is unclear, ask once which one. Look at the existing code he already wrote so the walkthrough fits it (read only).
2. Reply in the chat in Egyptian Arabic (RTL rules: no line starts with an English word or a number), in this order:
   - **المشكلة:** why this task exists and what breaks without it, in the context of the ticketing project.
   - **الفكرة:** the approach in a few sentences, built on concepts he already studied. Name the Nest features involved and link to earlier topics and phases.
   - **الخطوات:** a numbered list of what to do, in order, concrete enough to follow (which files to create, what each one is responsible for, what to register where). Say which parts are routine and he can write alone.
   - **الكود الصعب:** for the genuinely hard parts, send the code in the chat, complete and working, with a line-by-line explanation. Hard parts are things like: dynamic module setup, guards using Reflector, transactions with row locking, queue workers with ContextId, custom ContextIdStrategy, exception filter wiring. Do not send code for routine parts (simple DTOs, a basic controller method, wiring an import), only describe them.
   - **الفخاخ:** the mistakes people make on this exact task and how to notice them.
   - **إزاي تتأكد إنها شغالة:** how to test it by hand (a curl command, a test to write, what output to expect).
3. End with one line: tell me when it is done and I will review it (`task-review` skill).

## Rules

- Never create or edit project files unless he explicitly asks in that message. Code is shown in the chat only; he types it himself.
- Do not quiz him and do not ask him why he chose something. Explain proactively.
- Do not jump ahead to tasks of later phases; mention them in one line if relevant.
- Check the installed Nest and library versions before using syntax that changed between versions.
- If a decision marked [OPEN] in the spec blocks this task, ask him about it first.
- If he says he is lost, restart from the problem with a different concrete timeline; do not repeat the same explanation.
