# TULPAR-BN (Backend + Node.js)

**TULPAR-BN**, TULPAR ekosisteminin **Modular Monolith + Feature-Based Modules + Katmanlı Mimari** prensipleriyle hazırlanmış, üretime hazır (production-grade) Node.js & TypeScript backend şablonudur. Monolit olarak başlar; katı modül sınırları sayesinde ihtiyaç duyulduğunda herhangi bir modül doğrudan bağımsız mikroservise ayrılabilir.

Ekosistemin diğer parçaları olan [TULPAR-FB](../tulpar-fb) (Next.js + Backend) ve [TULPAR-MFB](../tulpar-mfb) (Flutter + Backend) ile doğrudan uyumludur.

---

## İçindekiler

- [TULPAR-BN (Backend + Node.js)](#tulpar-bn-backend--nodejs)
  - [İçindekiler](#i̇çindekiler)
  - [Teknoloji Yığını](#teknoloji-yığını)
  - [Mimari ve Kurallar](#mimari-ve-kurallar)
  - [Klasör Yapısı](#klasör-yapısı)
  - [Hızlı Başlangıç (Yerel Geliştirme)](#hızlı-başlangıç-yerel-geliştirme)
  - [Ortam Değişkenleri (`.env`)](#ortam-değişkenleri-env)
  - [Komutlar](#komutlar)
  - [API Uç Noktaları](#api-uç-noktaları)
  - [Yeni Modül Oluşturma](#yeni-modül-oluşturma)
  - [Test Stratejisi](#test-stratejisi)
  - [Deploy Rehberi](#deploy-rehberi)
    - [1. DigitalOcean](#1-digitalocean)
    - [2. Vercel (Serverless)](#2-vercel-serverless)
    - [3. Render / Koyeb / Railway / Fly.io \& Custom VPS](#3-render--koyeb--railway--flyio--custom-vps)
  - [TULPAR-FB ile Bağlantı](#tulpar-fb-ile-bağlantı)
  - [📄 Lisans](#-lisans)

---

## Teknoloji Yığını

| Katman                       | Teknoloji                                                                                                                      |
| :--------------------------- | :----------------------------------------------------------------------------------------------------------------------------- |
| **Runtime & Dil**            | Node.js LTS (`>=22`), TypeScript (strict), ESM (`"type": "module"`), pnpm                                                      |
| **HTTP & OpenAPI**           | Fastify 5 + `fastify-type-provider-zod` + `@fastify/swagger` + Scalar UI (`/docs`)                                             |
| **Validasyon & DTO**         | Zod v4 (env, request, response, OpenAPI için tek kaynak)                                                                       |
| **Veritabanı & ORM**         | PostgreSQL + Drizzle ORM + `drizzle-kit` migrations                                                                            |
| **Önbellek & Kuyruk**        | Redis (`ioredis`) + BullMQ (retry, exponential backoff, DLQ)                                                                   |
| **DI Container**             | Awilix (`src/container.ts` composition root)                                                                                   |
| **Güvenlik & Auth**          | JWT Access + Refresh Token Rotation (reuse detection), Argon2id, RBAC, Helmet, CORS, Rate Limit, Idempotency Key, HMAC Webhook |
| **Log & Gözlemlenebilirlik** | Pino (redact + `AsyncLocalStorage` context), OpenTelemetry, Prometheus (`/metrics`)                                            |
| **Test & Kalite**            | Vitest, `fastify.inject`, Testcontainers (Postgres + Redis), ESLint flat config, Prettier, Husky, Commitlint                   |

---

## Mimari ve Kurallar

1. **Tek Yönlü Bağımlılık:** `routes -> controller -> service -> repository -> db`. Ters yön kesinlikle yasaktır.
2. **Framework Bağımsız Servisler:** `*.service.ts` dosyaları Fastify import etmez; `request`/`reply` bilmez. ESLint ile zorlanır.
3. **Modül İzolasyonu:** Modüller birbirine yalnızca `src/modules/<modül>/index.ts` (`@modules/<modül>`) üzerinden erişir. ESLint kuralı doğrudan iç dosya importlarını engeller.
4. **Altyapı Ayrımı:** `src/core/` iş mantığı içermez ve `@modules/*` import edemez.
5. **Env Güvenliği:** `process.env` yalnızca `src/config/env.ts` içinde okunur; eksik/hatalı env varsa uygulama başlamadan fail-fast durur.
6. **Transactional Outbox:** Veritabanı yazımı ile domain event üretimi aynı DB transaction'ında (`outbox_events`) tutulur ve worker tarafından yayınlanır.

---

## Klasör Yapısı

```text
tulpar-bn/
├── .do/app.yaml                  # DigitalOcean App Platform spec (API + Worker)
├── .github/workflows/            # CI (lint, typecheck, test, docker) & Release (tag, migration, GHCR)
├── .husky/                       # pre-commit (lint-staged) & commit-msg (commitlint)
├── api/index.js                  # Vercel serverless entrypoint (../dist/serverless.js)
├── docker/
│   ├── Dockerfile                # Multi-stage, node:22-alpine, non-root user, tini, HEALTHCHECK
│   ├── Dockerfile.dev
│   └── postgres/init.sql
├── docs/
│   ├── adr/                      # Architecture Decision Records
│   └── runbooks/                 # deploy.md, incident.md
├── scripts/
│   ├── create-module.ts          # Yeni modül scaffold generator
│   ├── seed.ts                   # İlk admin & demo kullanıcı seed'i
│   └── wait-for-db.sh
├── src/
│   ├── main.ts                   # Tracing -> App -> Server bootstrap
│   ├── app.ts                    # Fastify instance build (test ve serverless ile ortak)
│   ├── server.ts                 # HTTP listen + graceful shutdown
│   ├── worker.ts                 # Bağımsız BullMQ + Outbox worker process'i
│   ├── serverless.ts             # Vercel serverless HTTP handler
│   ├── container.ts              # Awilix DI container
│   ├── routes.ts                 # /api/v1 altında tüm modül rotaları
│   ├── config/                   # env.ts, index.ts, constants.ts
│   ├── core/                     # Altyapı modülleri (auth, cache, context, database, errors, events, http, i18n, logger, mail, observability, queue, security, storage, utils)
│   ├── plugins/                  # request-id, auth, swagger/scalar
│   ├── modules/                  # auth, users, notifications, files, audit
│   └── jobs/                     # Repeatable bakım job'ları
├── test/                         # Tüm unit, route, factory, helper ve E2E testler
├── docker-compose.yml            # api, worker, postgres, redis, mailpit
├── drizzle.config.ts
├── eslint.config.js
├── tsconfig.json
├── tsconfig.build.json
├── vercel.json                   # Vercel build & rewrite konfigürasyonu
├── vitest.config.ts              # Unit & fastify.inject rota testleri
└── vitest.int.config.ts          # Testcontainers entegrasyon testleri
```

---

## Hızlı Başlangıç (Yerel Geliştirme)

```bash
# 1. Ortam değişkenlerini kopyalayın
cp .env.example .env

# 2. PostgreSQL, Redis ve Mailpit'i Docker ile başlatın
docker compose up -d postgres redis mailpit

# 3. Bağımlılıkları kurun
pnpm install

# 4. Mevcut migration'ları veritabanına uygulayın ve seed çalıştırın
pnpm db:migrate
pnpm db:seed

# 5. API sunucusunu geliştirme modunda başlatın (http://localhost:3001)
pnpm dev

# 6. (Opsiyonel) Ayrı terminalde arka plan worker'ını başlatın
pnpm dev:worker
```

Sunucu açıldığında:

- **OpenAPI / Scalar Docs:** `http://localhost:3001/docs`
- **Liveness Probe:** `http://localhost:3001/health/live`
- **Readiness Probe:** `http://localhost:3001/health/ready`
- **Prometheus Metrics:** `http://localhost:3001/metrics`

---

## Ortam Değişkenleri (`.env`)

Tüm değişkenler `src/config/env.ts` içinde Zod ile doğrulanır:

| Değişken                             | Açıklama                                                    | Varsayılan              |
| :----------------------------------- | :---------------------------------------------------------- | :---------------------- |
| `NODE_ENV`                           | `development` \| `test` \| `production`                     | `development`           |
| `PORT` / `HOST`                      | Dinlenecek port ve host                                     | `3001` / `0.0.0.0`      |
| `DATABASE_URL`                       | PostgreSQL bağlantı adresi (zorunlu)                        | -                       |
| `REDIS_URL`                          | Redis bağlantı adresi (zorunlu)                             | -                       |
| `JWT_ACCESS_SECRET`                  | En az 32 karakter access token imzalama anahtarı (zorunlu)  | -                       |
| `JWT_REFRESH_SECRET`                 | En az 32 karakter refresh token imzalama anahtarı (zorunlu) | -                       |
| `JWT_ACCESS_TTL` / `JWT_REFRESH_TTL` | Token geçerlilik süreleri                                   | `15m` / `30d`           |
| `CORS_ORIGINS`                       | Virgülle ayrılmış izinli origin listesi                     | `http://localhost:3000` |
| `MAIL_PROVIDER`                      | `console` \| `resend`                                       | `console`               |
| `STORAGE_PROVIDER`                   | `local` \| `s3`                                             | `local`                 |
| `OTEL_ENABLED`                       | OpenTelemetry SDK aktif/pasif                               | `false`                 |
| `ENABLE_DOCS_IN_PROD`                | Production'da `/docs` erişimi                               | `false`                 |

---

## Komutlar

```bash
pnpm dev             # Fastify API sunucusu (watch mode)
pnpm dev:worker      # BullMQ & Outbox worker (watch mode)
pnpm build           # TypeScript build + tsc-alias ile dist/ üretimi
pnpm start           # Production API sunucusu (node dist/main.js)
pnpm start:worker    # Production worker (node dist/worker.js)
pnpm lint            # ESLint (mimari sınır + env izolasyonu dahil)
pnpm lint:fix        # ESLint otomatik düzeltme
pnpm typecheck       # tsc --noEmit
pnpm format          # Prettier ile formatlar
pnpm format:check    # Prettier kontrolü
pnpm test            # Unit ve fastify.inject rota testleri
pnpm test:watch      # Watch modunda unit testler
pnpm test:int        # Testcontainers (gerçek Postgres + Redis) testleri
pnpm db:generate     # Drizzle SQL migration üretimi
pnpm db:migrate      # Bekleyen migration'ları uygular
pnpm db:push         # Geliştirme ortamında şemayı doğrudan DB'ye yansıtır
pnpm db:studio       # Drizzle Studio arayüzünü açar
pnpm db:seed         # Admin ve demo kullanıcı ekler
pnpm module:create   # Yeni modül şablonu üretir (ör. pnpm module:create billing)
```

---

## API Uç Noktaları

Tüm iş modülleri `/api/v1` ön eki altındadır:

- **Auth (`/api/v1/auth`):**
  - `POST /register` — Kullanıcı kaydı + access/refresh token çifti
  - `POST /login` — E-posta & Argon2 şifre doğrulama
  - `POST /refresh` — Refresh token rotation (reuse detection aktif)
  - `POST /logout` — Oturum ailesini iptal eder
  - `GET /me` ve `GET /profile` — Giriş yapmış kullanıcı profili (Bearer JWT)
- **Users (`/api/v1/users`):** RBAC korumalı (`users:read`, `users:write`, `users:delete`) cursor pagination'lı CRUD
- **Notifications (`/api/v1/notifications`):** Kullanıcı bildirimleri listeleme, gönderme ve okundu işaretleme
- **Files (`/api/v1/files`):** Presigned upload URL üretme, dosya metadatası ve soft delete
- **Audit (`/api/v1/audit`):** Admin yetkili (`audit:read`) denetim kayıtları
- **Sistem:** `/health/live`, `/health/ready`, `/metrics`, `/docs`

---

## Yeni Modül Oluşturma

```bash
pnpm module:create billing
```

Bu komut `src/modules/billing/` altında `table`, `schema`, `repository`, `service`, `controller`, `routes`, `index.ts` ve `test/modules/billing/billing.service.test.ts` dosyasını otomatik oluşturur. Ardından modülü `src/container.ts` ve `src/routes.ts` dosyalarına eklemeniz yeterlidir.

---

## Test Stratejisi

- **Unit Testler (`pnpm test`):** Servis katmanı, mock repository ve in-memory `EventBus` ile hızlı test edilir (`test/modules/*/*.service.test.ts`).
- **Route / HTTP Testleri (`pnpm test`):** `app.inject(...)` ile Fastify HTTP pipeline'ı, Zod validation (`422`), auth (`401`) ve RBAC (`403`) test edilir (`test/modules/*/*.routes.test.ts`).
- **Entegrasyon / E2E Testleri (`pnpm test:int`):** [test/setup.ts](test/setup.ts) gerçek PostgreSQL ve Redis container'larını Testcontainers ile ayağa kaldırır (Docker gerektirir).

---

## Deploy Rehberi

### 1. DigitalOcean

- **App Platform (`.do/app.yaml` hazır):**
  1. DigitalOcean App Platform'da repoyu bağlayın (`.do/app.yaml` `api` servisini ve `worker` servisini `docker/Dockerfile` ile otomatik tanımlar).
  2. Managed PostgreSQL ve Managed Redis veritabanlarını bağlayıp `.env.example` içindeki gizli anahtarları App Environment Variables kısmına girin.
  3. Deploy öncesi migration için DigitalOcean pre-deploy job veya CI üzerinden `pnpm db:migrate` çalıştırın.
- **DigitalOcean Droplet (Custom Docker):**
  ```bash
  cp .env.example .env
  # .env içinde production değerlerini doldurun
  docker compose up -d --build
  docker compose exec api pnpm db:migrate
  ```

### 2. Vercel (Serverless)

Proje `vercel.json`, `api/index.js` ve `src/serverless.ts` ile Vercel'de doğrudan çalışacak şekilde yapılandırılmıştır:

1. Repoyu Vercel'e bağlayın (`buildCommand: pnpm build` otomatik algılanır).
2. Vercel Project Settings → Environment Variables bölümüne `DATABASE_URL` (Neon/Supabase PostgreSQL), `REDIS_URL` (Upstash Redis), `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` ve `CORS_ORIGINS` değerlerini ekleyin.
3. Production'a almadan önce migration'ları çalıştırın: `DATABASE_URL=... pnpm db:migrate`.
4. _Not:_ BullMQ ve Outbox worker'ları sürekli çalışan process gerektirdiği için Vercel HTTP API'sine ek olarak worker'ı (`node dist/worker.js`) Railway, Render veya DigitalOcean Worker üzerinde çalıştırabilirsiniz.

### 3. Render / Koyeb / Railway / Fly.io & Custom VPS

`docker/Dockerfile` multi-stage, non-root (`appuser`), `tini` ve `/health/live` `HEALTHCHECK` ile tüm container tabanlı platformlara hazırdır:

```bash
# Image build & çalıştırma
docker build -f docker/Dockerfile -t tulpar-bn .
docker run -d --name tulpar-bn-api -p 3001:3001 --env-file .env tulpar-bn

# Ayrı worker container'ı
docker run -d --name tulpar-bn-worker --env-file .env tulpar-bn node dist/worker.js
```

---

## TULPAR-FB ile Bağlantı

[TULPAR-FB](../tulpar-fb) projesindeki `.env.local` dosyasına aşağıdaki satırları ekleyin:

```env
BACKEND_API_URL=http://localhost:3001/api/v1
BACKEND_ME_PATH=/auth/me
```

---

## 🚀 CLI Kullanımı ve Sürümleme (Roadmap)

Bu şablon doğrudan klonlanabileceği gibi **`create-tulpar` CLI** üzerinden tekli proje veya full-stack kombinasyon (Backend + Web + Mobil) olarak da başlatılabilir:

```bash
npx create-tulpar my-app --template tulpar-bn
```

- **Mevcut Durum:** CLI şu aşamada doğrudan `main` dalının en güncel halini çeker.
- **Planlanan Geliştirme (Tag Bazlı Sürümleme):** İleriki geliştirme aşamasında tüm `tulpar-*` repolarında Git tag/release bazlı sürümleme (`v1.0.0` vb.) devreye alınacak; CLI üzerinden belirli bir sürüm etiketine sabitleme desteği eklenecektir.

---

## 📄 Lisans

Bu proje [MIT Lisansı](LICENSE) altında lisanslanmıştır. Ticari veya kişisel tüm projelerinizde serbestçe kullanabilir, değiştirebilir ve dağıtabilirsiniz.
