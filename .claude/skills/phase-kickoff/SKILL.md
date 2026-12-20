---
name: phase-kickoff
description: Brief for starting a phase of the ticketing project in Egyptian Arabic - goal, refresher on the review topics, new concepts, task order, traps and reading list. Use when the user says he is starting a phase of the ticketing project ("هبدأ المرحلة ٣", "phase 0", etc.).
license: MIT
---

# Phase kickoff

Use this when Ibrahim says he is starting a phase of the ticketing project ("هبدأ المرحلة ٣", "phase 0", etc.).

## Steps

1. Read PROJECT_SPEC.md and find the requested phase (section 7). If the phase is not clear, ask once which one. Also check section 13 (where we are) and PROGRESS.md if it exists.
2. Check that earlier phases are really done. If the spec or progress says otherwise, say so before going on.
3. Produce the kickoff brief in the chat, in Egyptian Arabic (RTL rules: no line starts with an English word or a number):
   - **الهدف:** what this phase builds and why it comes at this point, linked to the previous phase.
   - **راجع قبلها:** for each "Review first" topic, a short refresher (three to five lines) of what matters for this phase. This is a refresher, not a quiz. Flag the topics he marked weak (Pipes, Guards, ModuleRef combo, Execution Context cycle) with a bit more detail.
   - **جديد:** the new concepts introduced here, each with one sentence on the problem it solves.
   - **ترتيب التاسكات:** the tasks in the order that makes sense, with the dependency between them.
   - **الفخاخ:** the traps listed in the spec plus any others you see for this phase.
   - **اقرا الأول:** the doc pages to read before starting (e.g. Configuration, Validation, Logging before Phase 0).
   - **سؤال للمينتور:** one or two design decisions worth discussing with his mentor.
4. End with one line: ready to walk through the first task step by step when he says go.

## Rules

- Do not create or edit project files. Show any code in the chat only.
- Do not quiz him. Do not ask him why he chose something.
- Do not start implementing or explaining tasks of later phases; mention them in one line if relevant.
- If a decision marked [OPEN] in the spec is needed for this phase (package manager, payment mock, Prisma schema), ask him about it before the brief ends.
