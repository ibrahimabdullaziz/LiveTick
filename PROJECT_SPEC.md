# PROJECT_SPEC — Events & Ticketing Platform (NestJS)

> Read this file fully before touching the project. It is the single source of truth for what we are building, why, in what order, and how we work together.
> Status of this document: v1, written 2026-12-19. Items marked **[OPEN]** are not decided yet — ask the user, do not decide silently.

---

## 1. What this project is

A backend for an **events and ticketing platform**: organizers publish events with ticket types, attendees reserve and buy tickets, the system sends confirmations (PDF ticket with QR), pushes real-time availability, and runs scheduled cleanup/reminders.

It is **a learning project first, a product second.** The user (Ibrahim) is studying NestJS from the official docs and built this project to apply every concept he learned. Every phase exists to force the use of specific NestJS concepts in a realistic situation. A feature that does not exercise a concept is lower priority than one that does.

The core non-CRUD problem (the heart of the project): **concurrent reservation of the last tickets without overselling**, with holds that expire automatically.

## 2. About the user (how to work with him)

- Name: Ibrahim. Backend developer coming from **Express**; already built a chess backend (Zugzwang) in Express with Prisma, Postgres, Socket.io, Redis, BullMQ. He knows Node, REST, JWT, Prisma, queues at the Express level. **Do not re-teach those basics.**
- He is new to NestJS. He finished the Fundamentals section of the official docs (see section 3).
- He is **not** redoing Zugzwang in Nest. This is a separate, from-scratch project.
- He will also have a human/AI mentor reviewing his work. Keep the code and history clean enough to be reviewed.

### Communication rules

- Chat language: **Egyptian colloquial Arabic**. Direct, blunt, analytical. No filler, no polite AI chatter.
- Code, identifiers, comments, commit messages, README, this spec: **English**.
- Arabic text with English technical terms must stay RTL: never start a line, heading or bullet with an English word or a number. Put an Arabic word first (e.g. "الـ" before the term).
- Explain from the ground up, each idea building on the previous one. Start from the **problem**, then the solution, then the code line by line. Use timelines / cause-and-effect when explaining flows. Abstract analogies alone do not work for him.
- If he says "مش فاهم" or "الكلام عايم": restart from the problem, do not paraphrase the same explanation.
- Explain any new term the first time it appears. Skip what he already knows.
- Connect topics to each other and to earlier phases. Point out known patterns, best practices and **bad design honestly**, but stay in context. If his design is wrong, say so even if it works.
- Do not just paraphrase the docs. Add the "why", the trade-off, and the pitfall.

### How code is produced (decided)

This is a learning project. **The user writes the project code himself.**

- Do **not** create or edit files in the project unless he explicitly asks for it in that message. Reading files and running verification commands (build, lint, test) is fine.
- Writing code **in the chat** is always welcome and unrestricted: snippets, full files, fixes, corrected versions of messy code, alternatives. He types or pastes it himself and learns from it.
- Do **not** quiz him and do not ask "why did you do it this way?". He has a mentor in parallel, and he wants the understanding to come from you: **proactively explain the why** (problem → solution → code line by line → trade-offs → link to earlier concepts/phases → pitfalls).
- When he shows his own code, review it honestly and flag bad design even if it works.

## 3. What the user has already studied (use these concepts on purpose)

| Topic                         | Key points he knows                                                                                                                                                                  |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Dynamic Modules               | `register/forRoot/forFeature` + `Async` variants, `DynamicModule` from a static method, `ConfigurableModuleBuilder` (`MODULE_OPTIONS_TOKEN`, `setExtras` for `isGlobal`)             |
| Injection Scopes              | DEFAULT/REQUEST/TRANSIENT, scope bubbles up the dependency chain, performance cost, `AsyncLocalStorage` alternative, Durable Providers (`ContextIdStrategy`)                         |
| Middleware                    | `NestModule.configure`, `apply().exclude().forRoutes()`, class middleware gets DI, `app.use()` does not                                                                              |
| HttpException                 | constructor `(response, status, { cause, description })`, `cause` is for logs only, never leak raw errors, 401 vs 403                                                                |
| Exception Filters             | `@Catch`, `ArgumentsHost`, `@UseFilters`, `APP_FILTER`, `BaseExceptionFilter`, when `new` vs class                                                                                   |
| Circular Dependency           | provider/module `forwardRef`, barrel-file cycles, how forwardRef works inside, solution ranking                                                                                      |
| ModuleRef                     | `get` / `resolve` / `create`, `ContextIdFactory`, `registerRequestByContextId`, running REQUEST-scoped services outside HTTP                                                         |
| Lazy Loading                  | `LazyModuleLoader`, limitations, when it is justified                                                                                                                                |
| Execution Context + Reflector | `ArgumentsHost` vs `ExecutionContext`, `Reflector.createDecorator`, `getAllAndOverride`, decorator → use → read pattern                                                              |
| Lifecycle Events              | init/destroy hooks, order, `enableShutdownHooks`, signals, graceful shutdown                                                                                                         |
| Discovery Service             | `DiscoveryService`, `createDecorator`, how `@Cron/@OnEvent/@Processor` auto-register                                                                                                 |
| Platform agnosticism          | same building blocks across HTTP/WS/RPC, standalone app via `createApplicationContext`                                                                                               |
| Earlier                       | Interceptors, custom decorators, Pipes, Custom Providers (`useValue/useClass/useFactory/useExisting`), async providers, Controllers, Shared Modules, testing with `overrideProvider` |

Known weak spots (be extra explicit here): connecting concepts together; the Execution Context cycle; the ModuleRef combo (`ContextIdFactory.create` → `registerRequestByContextId` → `resolve`); why REQUEST scope is needed at all. **Pipes and Guards have not been reviewed yet.**

## 4. Tech stack

- **Framework:** NestJS (latest stable; check the installed major version before using docs syntax — e.g. Nest 11 changed wildcard route syntax).
- **Language:** TypeScript, strict mode.
- **Database:** PostgreSQL via **Prisma**.
- **Cache / queue backend:** Redis. **Queues:** BullMQ via `@nestjs/bullmq`.
- **Real-time:** Socket.io via `@nestjs/websockets` (+ Redis adapter later).
- **Auth:** JWT (access + refresh), Passport JWT strategy.
- **Events:** `@nestjs/event-emitter` for in-process events.
- **Scheduling:** `@nestjs/schedule`.
- **Validation:** `class-validator` + `class-transformer`, global `ValidationPipe`.
- **Config:** `@nestjs/config` with schema validation at startup.
- **Infra for dev:** `docker compose` with Postgres + Redis.
- **Testing:** Jest + Supertest; Testcontainers for concurrency/integration tests.
- **Payments:** mocked provider behind an interface (no real gateway). **[OPEN]** confirm.
- **Package manager:** **[OPEN]** (npm / pnpm).

Do not add libraries outside this list without asking.

## 5. Domain model (draft — finalize in Phase 0/2)

- **User**: id, email (unique), passwordHash, role (`ATTENDEE | ORGANIZER | ADMIN`), timestamps.
- **Event**: id, organizerId → User, title, description, venue, startsAt, endsAt, status (`DRAFT | PUBLISHED | CANCELLED`).
- **TicketType**: id, eventId, name, price, totalQuantity, availableQuantity, maxPerUser.
- **Reservation**: id, userId, ticketTypeId, quantity, status (`HELD | CONFIRMED | EXPIRED | CANCELLED`), expiresAt, idempotencyKey (unique per user).
- **Order**: id, userId, reservationId, totalAmount, status (`PENDING | PAID | FAILED | REFUNDED`), paymentRef.
- **Ticket**: id, orderId, code (QR payload), status.
- **Notification** (optional log): id, userId, type, status.

Never return Prisma models raw from controllers (leaks `passwordHash`, internal fields). Always map to response DTOs / serialized entities.

## 6. Architecture decisions (already agreed)

1. **Feature modules own their data.** A module does not read another module's tables directly; it calls that module's exported service (or reacts to its events).
2. **Circular dependencies are solved by design, not by `forwardRef`.** Order of preference: extract a third module → domain events → `ModuleRef` → `forwardRef` (last resort, needs a comment explaining why). Orders ↔ Reservations ↔ Notifications are decoupled with events.
3. **Infrastructure as dynamic modules.** `PrismaModule` (and later Redis/Queue wrappers) use `forRootAsync`, are global where appropriate, and connect/disconnect through lifecycle hooks.
4. **Global enhancers are registered with `APP_*` providers**, not `app.useGlobal*()` in `main.ts`, so they get DI. Exception: things that truly need a constructed instance with config values.
5. **Auth is secure by default:** global `JwtAuthGuard` via `APP_GUARD`; opt out with `@Public()`. Roles via a typed `Reflector.createDecorator` and `getAllAndOverride`. No string-key `@SetMetadata`.
6. **Singletons by default.** REQUEST scope is avoided; if used it must be justified and its bubbling effect understood. Passport strategies, cron, gateways stay singleton.
7. **Reservations are concurrency-safe:** one DB transaction with row locking (`SELECT … FOR UPDATE`) or an equivalent conditional update; idempotency key for retries; per-user max; expiry through a BullMQ delayed job.
8. **Idempotency everywhere money/stock is involved:** event handlers and queue jobs must be safe to run twice.
9. **Errors:** one global `AllExceptionsFilter`; `HttpException` with `cause` for logging; raw errors (e.g. Axios errors with headers/keys) never reach the response. Consistent error body with an `errorCode`.
10. **Anything opened at init is closed at shutdown.** `enableShutdownHooks()` on; timers cleared; workers drain.

## 7. Phases (build in order; each phase uses the previous ones)

Each phase lists: **Review first** (prerequisites to revisit), **New** (concepts first used here), **Tasks**.

### Phase 0 — Setup & foundation

- Review: Dynamic Modules, Custom Providers, Lifecycle Events, Exception Filters, Interceptors.
- New: Configuration, Validation, Logging (read these three doc pages first).
- Tasks: Nest project, `ConfigModule` with validated env; `PrismaModule` as `forRootAsync` dynamic module with connect/disconnect hooks; `enableShutdownHooks`; global `ValidationPipe` (whitelist, forbidNonWhitelisted, transform); `AllExceptionsFilter` via `APP_FILTER`; `LoggingInterceptor`; Prisma schema + first migration; `docker-compose` (Postgres + Redis); `.env.example`.

### Phase 1 — Auth

- Review: Guards, Execution Context, Reflector, custom decorators.
- Tasks: register/login; JWT + `JwtStrategy` (singleton); global `JwtAuthGuard` via `APP_GUARD`; `@Public()`; `@Roles()` + `RolesGuard` using `getAllAndOverride`; `@CurrentUser()`; refresh tokens stored in Redis.
- Trap: forgetting that a global guard also protects the health/login routes — `@Public()` must be tested.

### Phase 2 — Events & tickets CRUD

- Review: Controllers (static routes before dynamic), Pipes, DTOs, Serialization.
- Tasks: organizers/events/ticket types CRUD; `OwnershipGuard` (only the owner edits); `ClassSerializerInterceptor`; pagination + filters; draft/published lifecycle.

### Phase 3 — Reservations (the hardest and most important phase)

- Review: Injection Scopes, Lifecycle Events, transactions.
- Tasks: reserve endpoint with transaction + row locking; hold with `expiresAt`; BullMQ delayed job to expire holds after 10 minutes and return stock; idempotency key; per-user max; **a test firing ~50 parallel requests for the last N tickets and asserting no overselling.**
- Allow about a week for this phase.

### Phase 4 — Orders & payment

- Review: Circular Dependency, Events.
- Tasks: confirm order from a reservation; mocked payment; emit `order.confirmed` (EventEmitter) — Notifications reacts, Orders never imports Notifications; idempotent confirmation; refunds.

### Phase 5 — Notifications

- Review: ModuleRef, Discovery Service (how `@OnEvent` / `@Processor` get registered).
- Tasks: `@OnEvent('order.confirmed')` → enqueue; worker generates PDF ticket with QR; storage; mail (mock/dev transport); retries with backoff and a dead-letter strategy; graceful worker shutdown. If a worker needs a REQUEST-scoped service: `ContextIdFactory.create()` → `registerRequestByContextId` → `resolve(...)`.

### Phase 6 — Real-time

- Review: Execution Context (`ArgumentsHost`, `switchToWs`, `getType`), Platform agnosticism.
- Tasks: Socket.io gateway; rooms per event; live availability updates; the **same** `JwtAuthGuard` working on HTTP and WS; Redis adapter.

### Phase 7 — Scheduled tasks

- Review: Lifecycle, Discovery.
- Tasks: `@Cron` jobs (cleanup of stale holds, event reminders, daily report); a seed/CLI script using `NestFactory.createApplicationContext`.

### Phase 8 — Multi-tenancy (optional)

- Review: Injection Scopes, Durable Providers, `AsyncLocalStorage`.
- Tasks: tenant resolved from JWT; `ContextIdStrategy` + durable providers; compare with an `AsyncLocalStorage` approach. Only do this if there is time; it exists to practice durable providers.

### Phase 9 — Testing

- Tasks: unit tests with `overrideProvider`; Guard unit tests; e2e with Supertest; concurrency test with Testcontainers; coverage of the reservation flow.
- Note: tests are written alongside each phase, not only here. This phase hardens and fills gaps.

### Phase 10 — Microservice split

- Tasks: monorepo layout; extract Notifications as a microservice over Redis transport; `@EventPattern` vs `@OnEvent`; graceful shutdown across services.

## 8. Next stage (after the project, not now)

1. **Message queuing in depth:** RabbitMQ vs Kafka, delivery guarantees (at-least-once / exactly-once myths), DLQ, outbox pattern, saga.
2. **Caching & performance:** `CacheModule` + Redis, invalidation, Throttler, N+1 / DataLoader.
3. **Production readiness:** Terminus health checks, Pino logging, OpenTelemetry, Swagger, zero-downtime deploys.
4. **Advanced:** CQRS, Event Sourcing, GraphQL, gRPC, hexagonal architecture.

Design the current code so these can be added without rewrites (events already decoupled, config injected, infrastructure behind modules).

## 9. Target folder structure

```
src/
  config/            # typed config + env validation
  database/          # PrismaModule (dynamic)
  common/
    guards/          # JwtAuthGuard, RolesGuard, OwnershipGuard
    filters/         # AllExceptionsFilter
    interceptors/    # LoggingInterceptor
    decorators/      # @Public, @Roles, @CurrentUser
  auth/
  organizers/
  events/
  tickets/
  reservations/
  orders/
  notifications/
  realtime/
  tasks/
```

Feature module layout: `*.module.ts`, `*.controller.ts`, `*.service.ts`, `dto/`, `entities/`, `*.spec.ts`. Public API of a module = what it exports; do not deep-import another module's internals (also prevents barrel-file cycles).

## 10. Conventions

- TypeScript strict; no `any` without a comment explaining why.
- Constructor injection only. Never `new` a service.
- DTOs for every input and output; validate everything at the edge.
- Naming: events `domain.action` (e.g. `order.confirmed`) with a typed payload; queues/jobs named by intent.
- No `process.env` outside the config module.
- Migrations are never edited after they are applied; add a new one.
- Small, focused commits, conventional-commit style. English messages. No branch-per-phase workflow (decided: not needed).
- Every phase ends with: build passes, lint passes, tests pass, and a short note of which concepts were practiced and what was hard.

## 11. Safety and permissions

- Never read, print or commit `.env` or secrets. Keep `.env.example` updated.
- Ask before destructive actions: `prisma migrate reset`, dropping tables or Docker volumes, force-push, deleting files.
- Ask before adding a dependency, changing the schema in a way that needs a data reset, or leaving the current phase's scope.
- Do not claim something works without running it. Show the real command output for build/test claims.

## 12. Open decisions

- **[DECIDED]** No learn/ship switch: the user writes the code, Claude explains and shows code in chat (see section 2).
- **[OPEN]** Package manager.
- **[OPEN]** Mocked payment: confirm no real gateway.
- **[OPEN]** Monorepo timing: from the start, or only at Phase 10.
- **[OPEN]** Exact Prisma schema (draft in section 5).

## 13. Where we are

Current phase: **not started** (about to begin Phase 0). Before Phase 0 the user will read the Configuration, Validation and Logging doc pages. Pipes and Guards still need a review pass.

Update this section (or a separate `PROGRESS.md`) at the end of each phase.
