---
name: explain-nestjs-concept
description: Explain a NestJS concept, a docs section, or a pasted snippet in Egyptian Arabic, starting from the problem. Use whenever the user asks to explain a NestJS concept, a doc section or a pasted snippet, or says "مش فاهم" / "الكلام عايم".
license: MIT
---

# Explain a NestJS concept (Ibrahim's style)

Use this whenever Ibrahim asks to explain a NestJS concept, a doc section, a pasted snippet, or says "مش فاهم" / "الكلام عايم".

## Context

Ibrahim is an Express developer learning NestJS from the official docs. Do not re-teach Node, REST, JWT, Prisma or queues at Express level.
The project is the events and ticketing platform described in PROJECT_SPEC.md (read its "already studied" table and current phase if it exists in the project).
He writes the project code himself. Show code in the chat only; do not edit project files.

## Language and format

Chat in Egyptian colloquial Arabic, direct, no filler. Code, identifiers and comments in English.
Keep RTL: never start a line, heading or bullet with an English word or a number. Put an Arabic word first (e.g. "الـ" before the term).
Explain every new term the first time it appears.

## Structure (in this order)

1. **المشكلة:** what breaks or hurts without this feature. A concrete situation from the ticketing project when possible (e.g. 50 requests for the last ticket).
2. **الحل:** the idea in two or three sentences, built on something he already knows.
3. **Timeline:** step by step, cause and effect, what happens at startup vs at request time (or whichever phases apply). If it helps, number the steps in Arabic wording.
4. **الكود سطر بسطر:** a small realistic example, then each line explained. Show what each line does and why it is there.
5. **الربط:** connect to earlier concepts (scopes, ModuleRef, Reflector, lifecycle, etc.) and to the project phase where it will be used.
6. **الفخاخ والـ best practice:** common mistakes, bad design to avoid, when NOT to use it.
7. **خلاصة:** three to five lines he can reread later.

## Rules

- Do not paraphrase the docs. Add the why, the trade-off, and the pitfall.
- Skip anything he already knows; say so in one line instead of explaining it.
- Do not quiz him and do not ask him why he did something. Explain proactively.
- If he says he is lost, restart from the problem with a different concrete timeline. Never repeat the same explanation in other words.
- If a claim depends on a specific Nest version, say which version and check the installed one before relying on docs syntax.
