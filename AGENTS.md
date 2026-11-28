# AGENTS.md — TULPAR-BN Mühendislik, Mimari ve Çalışma Kuralları

Bu doküman, **TULPAR-BN (Backend + Node.js)** ve bu şablondan türetilen tüm servislerde çalışan AI ajanları ile geliştiriciler için değişmez mimari sınırları, kodlama standartlarını, güvenlik politikalarını, test beklentilerini ve deploy kurallarını tanımlar.

**Temel İlke:** **Güvenlik > Veri Bütünlüğü > Mimari Sınırlar > Doğruluk > Gözlemlenebilirlik > Performans**.

---

## 1. Mimari Model ve Değişmez Sınırlar

**TULPAR-BN**, **Modular Monolith + Feature-Based Modules + Katmanlı Mimari** üzerine kuruludur. Her modül gerektiğinde bağımsız bir mikroservise ayrılabilir şekilde izole tutulur.

### Bağımlılık Yönü (Ters Yön Kesinlikle Yasak)

```text
routes  ──▶  controller  ──▶  service  ──▶  repository  ──▶  database (PostgreSQL)
```

- **`routes` (`*.routes.ts`):** Yalnızca HTTP metodunu, yolu, middleware/guard'ları (`requireAuth`, `requirePermission`), Zod şemalarını ve controller çağrısını tanımlar. İş mantığı içermez.
- **`controller` (`*.controller.ts`):** İstek parametrelerini/body'yi alır, ilgili service metodunu çağırır ve standart `ok(...)` zarfı ile HTTP yanıtı döner. DB veya ORM bilmez.
- **`service` (`*.service.ts`):** İş kurallarını, transaction sınırlarını (`withTransaction`), outbox/domain event yayınını ve domain hatalarını (`AppError`) yönetir.
  - **Framework Bağımsızlığı (ESLint zorunlu):** Servisler `fastify`, `@fastify/*`, `fastify-*` import edemez; `request` / `reply` nesnelerine dokunamaz.
- **`repository` (`*.repository.ts`):** Veritabanı erişiminin tek yeridir (`BaseRepository` + Drizzle ORM). İş kuralı barındırmaz; `tx?: DbExecutor` üzerinden transaction destekler.

### Modül İzolasyonu ve `src/core/` Kuralı (ESLint ile Zorlanır)

- **Modüller Arası Erişim:** Bir modül başka bir modülden yalnızca hedef modülün kök `src/modules/<modül>/index.ts` (`@modules/<modül>`) dosyası üzerinden import yapabilir. Başka modülün `repository`, `table` veya iç dosyalarına doğrudan erişim yasaktır.
- **`src/core/` İzolasyonu:** `src/core/` yalnızca altyapı ve framework katmanını barındırır; hiçbir iş mantığı içermez ve `@modules/*` import edemez.
- **Ortam Değişkeni İzolasyonu:** `process.env` yalnızca `src/config/env.ts` içinde okunur. Diğer tüm dosyalar tipli `config` nesnesini (`@config/index.js`) kullanır.
- **Test Konumu:** Projedeki tüm unit, route ve E2E testleri kök `test/` klasörü altında (`test/modules/<modül>/`, `test/e2e/`, `test/factories/`, `test/helpers/`) tutulur; `src/` içine test dosyası konulmaz.
- **Path Alias Zorunluluğu:** Modüller arası ve core erişimlerinde `@config/*`, `@core/*`, `@modules/*`, `@plugins/*`, `@tests/*` alias'ları kullanılır (ESM uyumu için `.js` uzantısı korunur).

---

## 2. Dizin Haritası

```text
src/
├── main.ts                  # Tracing başlatma (ilk satır) + app & server bootstrap
├── app.ts                   # Fastify instance oluşturma (dinlemez, testlerde doğrudan kullanılır)
├── server.ts                # HTTP listen + graceful shutdown (SIGTERM/SIGINT)
├── worker.ts                # Bağımsız BullMQ + transactional outbox worker process'i
├── serverless.ts            # Vercel / serverless HTTP handler adapter'ı
├── container.ts             # Awilix DI composition root
├── routes.ts                # Tüm modülleri /api/v1 altında register eder
├── config/                  # env.ts (Zod fail-fast), index.ts (config), constants.ts
├── core/                    # İş mantığı OLMAYAN altyapı katmanı
│   ├── auth/                # JWT (access/refresh), Argon2id password, RBAC, guards
│   ├── cache/               # ioredis client + CacheService
│   ├── context/             # AsyncLocalStorage (requestId, userId, locale)
│   ├── database/            # pg pool, Drizzle client, transaction, baseColumns, migrations
│   ├── errors/              # AppError, HttpErrors, ERROR_CODES, globalErrorHandler
│   ├── events/              # EventBus + transactional outbox tablosu/publisher
│   ├── http/                # ok/fail response zarfı, cursor/offset pagination
│   ├── i18n/                # tr/en hata mesajları
│   ├── logger/              # Pino (redact + requestContext mixin)
│   ├── mail/                # Console / Resend mail provider + HTML şablonları
│   ├── observability/       # OpenTelemetry tracing, Prometheus /metrics, /health/{live,ready}
│   ├── queue/               # BullMQ queue factory & worker factory (retry, backoff, DLQ)
│   ├── security/            # Helmet, CORS whitelist, rate-limit, idempotency, HMAC webhook
│   ├── storage/             # Local / S3-compatible presigned URL soyutlaması
│   └── utils/               # UUIDv7 id, sha256/HMAC crypto, date TTL, async retry/timeout
├── plugins/                 # Fastify eklentileri (request-id, auth, swagger/scalar)
├── modules/<feature>/       # Feature modülleri (auth, users, notifications, files, audit)
└── jobs/                    # Zamanlanmış BullMQ repeatable job'lar
```

---

## 3. Veri, Güvenlik ve API Sözleşmesi Standartları

1. **Tek Kaynak Zod:** Request doğrulama (`body`, `querystring`, `params`), response serialization, TypeScript DTO tipleri ve OpenAPI şemaları aynı Zod şemalarından türetilir.
2. **Response Şeması & Hassas Veri Koruması:** Route `schema.response` tanımları zorunludur; `passwordHash`, `tokenHash` gibi alanlar `*.mapper.ts` ve response Zod şeması ile sızmaya karşı çift katmanlı engellenir.
3. **Refresh Token Rotation & Reuse Detection:** Refresh token'lar DB'de SHA-256 hash olarak (`familyId` ile) saklanır. İptal edilmiş bir refresh token tekrar kullanılırsa tüm oturum ailesi anında iptal edilir (`TOKEN_REUSE_DETECTED`).
4. **Hata Yönetimi:** Doğrudan ham JSON hata dönülmez; `AppError` alt sınıfları (`NotFoundError`, `ConflictError`, `UnauthorizedError`, `ForbiddenError`) fırlatılır ve `globalErrorHandler` tarafından standart `{ success: false, error, requestId }` formatına çevrilir.
5. **Log Redaction:** `authorization`, `cookie`, `password`, `passwordHash`, `token`, `accessToken`, `refreshToken` alanları loglara asla açık yazılmaz.
6. **Transaction & Outbox:** Yan etki üreten domain olayları (`user.created` vb.) DB yazımıyla aynı `withTransaction` içinde `outbox_events` tablosuna kaydedilir.
7. **Veritabanı & Migration:** Tablo ID'leri `UUIDv7`, zaman damgaları `createdAt`, `updatedAt`, `deletedAt` (`baseColumns`) kullanır. Migration'lar uygulama açılışında değil CI/CD veya ayrı deploy adımında (`pnpm db:migrate`) çalıştırılır.

---

## 4. Yeni Modül Ekleme ve Değişiklik Akışı

- Yeni bir domain modülü eklerken daima scaffold aracını kullanın:
  ```bash
  pnpm module:create <kebab-case-name>
  ```
- Oluşturulan modülü [src/container.ts](src/container.ts) ve [src/routes.ts](src/routes.ts) dosyalarına kaydedin; tablo varsa `pnpm db:generate` ile migration üretin.
- Yeni bir modül eklenirken mevcut katmanlı yapı (`table -> schema -> repository -> service -> controller -> routes -> index.ts`) bozulmaz.

---

## 5. Deploy Uyumluluğu Kuralları

Bu şablon hem uzun süre çalışan container ortamlarında hem serverless ortamlarda çalışacak şekilde tasarlanmıştır:

- **Container / PaaS / Custom VPS (`docker/Dockerfile`, `docker-compose.yml`):** `node dist/main.js` API sunucusunu, `node dist/worker.js` arka plan worker'ını çalıştırır. Health check: `/health/live` ve `/health/ready`.
- **DigitalOcean App Platform (`.do/app.yaml`):** `api` servisi ve `worker` servisi ayrı tanımlıdır; Dockerfile üzerinden build alır.
- **Vercel (`vercel.json`, `api/index.js`, `src/serverless.ts`):** `pnpm build` sonrası `api/index.js` tüm HTTP isteklerini `dist/serverless.js` üzerinden Fastify'a iletir. Vercel deploy'unda arka plan BullMQ worker'ları ayrı bir container/worker ortamında çalıştırılmalıdır.
- `server.ts` ve `main.ts` dışındaki dosyalar (`app.ts` dahil) `app.listen(...)` çağırmamalıdır; aksi halde Vercel serverless ve `fastify.inject` testleri bozulur.

---

## 6. Doğrulama Ölçütü

Her kod değişikliğinden sonra aşağıdaki kontrollerin tamamı geçmeden görev tamamlanmış sayılmaz:

1. `pnpm lint` (ESLint sınır ve kural kontrolleri dahil, 0 hata)
2. `pnpm format:check` (Prettier biçim kontrolü)
3. `pnpm typecheck` (`tsc --noEmit`, 0 hata)
4. `pnpm test` (unit ve `fastify.inject` rota testleri)
5. `pnpm build` (`tsc -p tsconfig.build.json && tsc-alias -p tsconfig.build.json`)
6. Şema değiştiyse `pnpm db:generate`; Docker ortamı varsa `pnpm test:int` (Testcontainers)
