# خريطة مشروع NestJS منصة حجز تذاكر وفعاليات

١١ مرحلة، كل واحدة بتضيف موضوع من اللي ذاكرته أو اللي لسه هتذاكره. علّم على التاسك لما تخلّصها — الصفحة بتفتكر.

NestJS Prisma PostgreSQL Redis BullMQ Socket.io JWT

٠ من ٧٢ — ٠٪

**إزاي تستخدمها:** كل مرحلة فيها «راجع قبلها» — دي المواضيع اللي لازم تكون مذاكرها. لو حاسس إنك نسيت واحد منهم، ارجعله الأول. ومتقفزش مرحلة، كل واحدة بتبني على اللي قبلها.

## الفكرة في سطرين

منظّمين بيعملوا فعاليات وبيحطوا أنواع تذاكر بأسعار وكميات. الناس بتحجز حجز مؤقت بيقع بعد ١٠ دقايق لو مدفعتش، وبعد الدفع بيتبعتلهم تذكرة PDF على الإيميل.

المشكلة التقنية الحقيقية: آخر تذكرتين وعشرين واحد بيضغطوا «احجز» في نفس اللحظة. ده اللي هيعلّمك شغل حقيقي.

## المراحل

٠

### الهيكل والإعداد

المشروع يقوم ويتصل بالداتابيز بشكل نضيف

راجع قبلها Modules Custom Providers Dynamic Modules Lifecycle Events

جديد Configuration Validation Logging

- [ ] اعمل المشروع بـ `nest new` وقسّم الـ folders زي ما في آخر الصفحة
- [ ] الـ `ConfigModule.forRoot({ isGlobal: true })` مع schema تتحقق من الـ env — لو ناقص متغيّر الـ app ما تقومش
- [ ] اعمل `PrismaModule` كـ dynamic module بـ `forRootAsync` ياخد الـ URL من الـ ConfigService
- [ ] الـ `PrismaService` يعمل `$connect` في `onModuleInit` و `$disconnect` في `onModuleDestroy`
- [ ] فعّل `app.enableShutdownHooks()` في الـ main وجرّب `Ctrl+C` وشوف الـ log بيطلع
- [ ] سجّل `ValidationPipe` global بـ `whitelist` و `transform`
- [ ] اعمل `AllExceptionsFilter` وسجّله بـ `APP_FILTER` — متوقع يرجع زي ما هو، غير متوقع يبقى ٥٠٠ ومعاه log
- [ ] اعمل `LoggingInterceptor` بـ `APP_INTERCEPTOR` يطبع الـ method والـ path ووقت التنفيذ
- [ ] صمّم الـ Prisma schema: User, Organizer, Event, TicketType
- [ ] شغّل Postgres و Redis بـ docker compose

**فخ:** متسجّلش الـ filter بـ `new` في الـ main — مش هيوصله DI. استخدم `APP_FILTER`.

١

### الـ Auth والصلاحيات

هنا بتطبّق الـ Reflector pattern اللي ذاكرته بالظبط

راجع قبلها Guards Execution Context Reflector Custom Decorators

جديد Passport JWT

- [ ] تسجيل ودخول مع hashing للـ password بـ argon2 أو bcrypt
- [ ] الـ `JwtStrategy` — وخلّيها singleton، متحقنش فيها حاجة request-scoped
- [ ] الـ `JwtAuthGuard` global بـ `APP_GUARD` — يعني كل حاجة مقفولة بالـ default
- [ ] اعمل `@Public()` بـ `Reflector.createDecorator` عشان تفتح الـ routes اللي عايزها مفتوحة
- [ ] اعمل `@Roles()` و `RolesGuard` بـ `getAllAndOverride` على الـ handler والـ class
- [ ] اعمل `@CurrentUser()` بـ `createParamDecorator` بدل ما تكتب `req.user` في كل مكان
- [ ] جرّب: يوزر عادي يحاول يدخل route بتاع admin ويتبهدل بـ ٤٠٣
- [ ] الـ refresh token — تخزين في Redis وإبطاله عند الـ logout

**فكّر:** ليه الـ `@Public()` أحسن من إنك تحط `@UseGuards` على كل route محتاج حماية؟ (الإجابة: النسيان بيبقى آمن — تنسى تفتح، مش تنسى تقفل).

٢

### الفعاليات والتذاكر

الـ CRUD الأساسي + الملكية

راجع قبلها Controllers Pipes Providers

جديد Serialization

- [ ] الـ CRUD للفعاليات — والـ routes الثابتة قبل الديناميكية (`/events/mine` قبل `/events/:id`)
- [ ] DTOs بـ class-validator و `ParseUUIDPipe` على الـ params
- [ ] أنواع التذاكر: اسم، سعر، كمية، حد أقصى لليوزر الواحد
- [ ] الـ `OwnershipGuard` — المنظّم يعدّل فعالياته هو بس
- [ ] الـ `ClassSerializerInterceptor` مع `@Exclude()` على الـ password
- [ ] Pagination وفلترة على قايمة الفعاليات
- [ ] نشر الفعالية — draft ثم published، ومفيش حجز على draft

**فخ:** الـ `OwnershipGuard` بيحمّل الفعالية من الداتابيز. حطّها في `req` عشان الـ handler ما يحمّلهاش تاني.

٣

### الحجز المؤقت

أصعب وأهم مرحلة — هنا الشغل الحقيقي

راجع قبلها Injection Scopes Lifecycle

جديد Queues (BullMQ) Transactions Locking

- [ ] `POST /events/:id/reserve` — يحجز كمية لمدة ١٠ دقايق
- [ ] الحجز جوه transaction مع قفل الصف (`SELECT ... FOR UPDATE`) عشان ما يتباعش أكتر من المتاح
- [ ] اكتب script يبعت ٥٠ request متوازيين على آخر تذكرتين — وتأكد إن اتنين بس نجحوا
- [ ] ركّب BullMQ واعمل delayed job يلغي الحجز بعد ١٠ دقايق
- [ ] إلغاء يدوي للحجز — ولازم يلغي الـ job المجدول كمان
- [ ] Idempotency key — نفس الريكوست مرتين ما يعملش حجزين
- [ ] احترم الحد الأقصى لليوزر الواحد

**ده أهم جزء في المشروع كله.** لو خلّصته صح، تكون فهمت حاجة أغلب الناس بتتكلم فيها نظري بس. جرّب تكسره بنفسك قبل ما تمشي.

٤

### الطلبات والدفع

وهنا بتحل الـ circular dependency بالطريقة الصح

راجع قبلها Circular Dependency Modules

جديد Events (EventEmitter)

- [ ] تأكيد الحجز وتحويله لـ order (دفع وهمي دلوقتي)
- [ ] ركّب `EventEmitterModule` وابعت `order.confirmed` بعد النجاح
- [ ] لاحظ: الـ OrdersModule ما بيعرفش النوتيفيكيشن موجودة أصلاً — ده الفرق عن `forwardRef`
- [ ] Idempotency على الدفع — نفس العملية ما تتحسبش مرتين
- [ ] استرجاع الفلوس وإلغاء الطلب مع رجوع الكمية للمخزون
- [ ] تاريخ طلبات اليوزر

**اربطها:** في درس الـ circular قلنا الـ events أحسن من `forwardRef`. هنا هتشوف ليه بعينك — ضيف مستمع جديد للحدث ومش هتلمس الـ OrdersModule.

٥

### الإشعارات والتذاكر

هنا بتستخدم الـ ModuleRef + Context ID اللي ذاكرته

راجع قبلها Module Reference Context ID Injection Scopes

جديد Mail File Storage

- [ ] مستمع `@OnEvent('order.confirmed')` بيحط job في الـ queue — مش بيشتغل في الـ request
- [ ] توليد تذكرة PDF فيها QR code
- [ ] رفع الـ PDF على storage (ملف محلي الأول، وبعدين S3)
- [ ] إرسال الإيميل بـ Mailer + template
- [ ] في الـ worker: `ContextIdFactory.create()` + `registerRequestByContextId` + `resolve`
- [ ] retry بـ exponential backoff + dead letter queue للـ jobs اللي فشلت
- [ ] اقفل الـ engine والـ connections في `onApplicationShutdown`

**التطبيق المباشر:** الـ worker مش جاي من HTTP request. فلو فيه service محتاج `@Inject(REQUEST)` ، لازم تفتعل الـ request بالكومبو التلاتي ده.

٦

### الـ Real-time

نفس الـ guards على transport مختلف

راجع قبلها ArgumentsHost Platform Agnosticism Guards

جديد WebSockets Gateways

- [ ] اعمل `EventsGateway` بـ Socket.io
- [ ] اليوزر يدخل room الفعالية ويشوف المتبقي live
- [ ] بث التحديث مع كل حجز أو إلغاء
- [ ] استخدم نفس الـ `JwtAuthGuard` على الـ WS — وعدّله يستخدم `switchToWs()` حسب `getType()`
- [ ] فلتر exceptions للـ WS
- [ ] Redis adapter عشان لو شغّلت أكتر من instance

**اللحظة دي مهمة:** لما نفس الـ Guard يشتغل على HTTP و WebSocket، هتفهم الـ `ArgumentsHost` فعلياً مش نظرياً.

٧

### المهام المجدولة

شغل بيحصل من غير ما حد يطلبه

راجع قبلها Lifecycle Discovery Service

جديد Task Scheduling Standalone Apps

- [ ] `@Cron` ينضّف الحجوزات المنتهية — شبكة أمان لو الـ queue فشلت
- [ ] `@Cron` يبعت تذكير قبل الفعالية بيوم
- [ ] تقرير يومي للمنظّم بمبيعات امبارح
- [ ] Seed script بـ `createApplicationContext` — Nest من غير HTTP
- [ ] اقرا إزاي `@nestjs/schedule` بيلاقي الـ `@Cron` — ده الـ DiscoveryService اللي ذاكرته

**تذكير:** الـ cron مش جاي من request. أي service request-scoped هيفشل معاه — نفس درس الـ worker.

٨

### الـ Multi-tenancy

اختياري — بس هيخليك تستخدم أندر حاجة ذاكرتها

راجع قبلها Durable Providers Context ID Strategy AsyncLocalStorage

- [ ] اعتبر كل منظّم tenant، والـ tenantId يتاخد من الـ JWT مش من header
- [ ] اعمل `TenantContextIdStrategy` وسجّلها بـ `ContextIdFactory.apply`
- [ ] provider بـ `durable: true` — نسخة لكل tenant مش لكل request
- [ ] requestId يعدّي في كل الـ logs بـ AsyncLocalStorage (أو nestjs-cls)
- [ ] قارن: الـ durable مقابل الـ request scope العادي — قيس الفرق فعلياً

**الأمان:** الـ tenantId لو جه من header، أي حد يغيّره ويشوف داتا غيره. خده من الـ JWT بعد ما يتفك.

٩

### الاختبارات

وهنا بتحس بقيمة الـ DI

راجع قبلها Custom Providers overrideProvider

جديد Testing

- [ ] Unit tests للـ services بـ `Test.createTestingModule` و `overrideProvider`
- [ ] اختبر الـ `RolesGuard` لوحده بـ context وهمي
- [ ] E2E على رحلة كاملة: تسجيل ← حجز ← دفع ← تذكرة
- [ ] اختبر سيناريو التزاحم على آخر تذكرة كـ test ثابت
- [ ] Testcontainers أو docker للـ DB في الـ tests

١٠

### الفصل لـ Microservice

ونشوف هل الكود فعلاً platform agnostic

راجع قبلها Platform Agnosticism Lifecycle Events

جديد Microservices Transporters

- [ ] اطلع الـ notifications في app منفصلة بـ monorepo
- [ ] وصّلهم بـ Redis transport (أو RabbitMQ لو عايز تتعمق)
- [ ] `@EventPattern` بدل `@OnEvent` — وشوف الكود اتغيّر قد إيه
- [ ] فعّل `gracefulShutdown` عشان الـ jobs اللي في النص تخلص
- [ ] docker compose فيه الاتنين + Postgres + Redis
- [ ] اكتب لنفسك: إيه اللي اتغيّر في الـ business logic؟ (المفروض يبقى قريب من صفر)

**الهدف التعليمي:** لو اضطريت تعيد كتابة الـ services عشان تفصل، يبقى الـ architecture كان فيه مشكلة من البداية. الفصل السهل هو المقياس.

## شكل الـ folders

```
src/
├── config/              Configuration
├── database/            Prisma — dynamic module
├── common/
│   ├── guards/          RolesGuard, OwnershipGuard
│   ├── filters/         AllExceptionsFilter
│   ├── interceptors/    Logging, Transform
│   └── decorators/      @Public, @Roles, @CurrentUser
│
├── auth/                مرحلة ١
├── organizers/          مرحلة ١-٨
├── events/              مرحلة ٢
├── tickets/             مرحلة ٢
├── reservations/        مرحلة ٣ — أصعب جزء
├── orders/              مرحلة ٤
├── notifications/       مرحلة ٥ → microservice
├── realtime/            مرحلة ٦
└── tasks/               مرحلة ٧
```

## المرحلة اللي بعد كده — مواضيع للمذاكرة

دي مش جزء من المشروع، دي اللي تذاكرها بعد ما تخلّصه — وساعتها هيكون عندك سياق حقيقي تربط بيه.

#### الـ Message Queuing بعمق

بعد المرحلة ١٠ مباشرة

- الفرق بين RabbitMQ و Kafka وإمتى تستخدم كل واحد
- الـ delivery guarantees: at-most-once و at-least-once و exactly-once
- الـ dead letter queues والـ retry policies
- الـ outbox pattern — إزاي تضمن إن الحدث يتبعت مع الـ transaction
- الـ saga pattern للعمليات اللي بتعدي على أكتر من service

#### الـ Caching والأداء

لما تحس المشروع بقى بطيء

- الـ CacheModule و Redis cache
- الـ cache invalidation — أصعب مشكلة في الـ computer science
- الـ Throttler — rate limiting
- الـ N+1 problem مع Prisma و DataLoader

#### الـ Production readiness

قبل ما تنشر أي حاجة

- الـ Health checks (Terminus) — liveness و readiness
- الـ Structured logging (Pino) والـ correlation IDs
- الـ OpenTelemetry — tracing عبر الـ services
- الـ Swagger/OpenAPI documentation
- الـ graceful deployment و zero downtime

#### مواضيع متقدمة

لما تبقى مرتاح في اللي فات

- الـ CQRS — فصل القراءة عن الكتابة
- الـ Event Sourcing
- الـ GraphQL كطبقة API بديلة
- الـ gRPC بين الـ services
- الـ Hexagonal architecture وتطبيقها على Nest

**قاعدة واحدة:** خلّص المرحلة كاملة قبل ما تبدأ اللي بعدها، حتى لو شكلها ممل. المراحل الأولى هي اللي بتخلّي المتأخرة ممكنة. \
\
ولو وقفت في حاجة، ارجع للموضوع اللي في «راجع قبلها» — غالباً المشكلة هناك مش في الكود.