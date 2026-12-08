# Nopal-AI — Multi-Mode AI Workspace (React + NestJS + PostgreSQL + Prisma ORM)

Nopal-AI adalah aplikasi asisten AI multi-mode yang membantu pengguna dalam empat fokus utama: **Coding**, **Akademik**, **Penulisan**, dan **Brainstorming**. Dimulai dari backend **NestJS MVC** in-memory (Tugas Bab 9), pada **Tugas Bab 10** backend Nopal-AI kini terhubung secara permanen ke basis data **PostgreSQL** menggunakan **Prisma ORM** tanpa mengubah kode `ConversationsController`.

## Arsitektur & Struktur Proyek

```text
nopalai/
├── backend/                                      # NestJS Backend (Port 3000)
│   ├── prisma/
│   │   ├── migrations/
│   │   │   └── 20261208012623_init/
│   │   │       └── migration.sql                 # Migrasi tabel Conversation & Message
│   │   ├── schema.prisma                         # Model Prisma & enum PostgreSQL
│   │   └── seed.ts                               # Data awal idempoten (upsert)
│   ├── src/
│   │   ├── prisma/
│   │   │   ├── prisma.module.ts                  # Modul global Prisma
│   │   │   └── prisma.service.ts                 # PrismaService (extends PrismaClient)
│   │   ├── conversations/
│   │   │   ├── dto/
│   │   │   │   ├── create-conversation.dto.ts    # Validasi input POST
│   │   │   │   └── update-conversation.dto.ts    # Validasi input PATCH
│   │   │   ├── entities/
│   │   │   │   └── conversation.entity.ts        # Tipe data Conversation & AssistantMode
│   │   │   ├── conversations.controller.ts       # Endpoint CRUD utama (tidak diubah dari Bab 9)
│   │   │   ├── conversations-analytics.controller.ts # Endpoint query lanjutan (/stats & /search)
│   │   │   ├── conversations.service.ts          # Logika CRUD + query Prisma Client
│   │   │   └── conversations.module.ts           # Modul resource conversations
│   │   ├── app.module.ts                         # Import PrismaModule & ConversationsModule
│   │   └── main.ts                               # Load .env, Global ValidationPipe & CORS
│   ├── .env.example                              # Template konfigurasi DATABASE_URL
│   └── requests.http                             # Skenario uji REST Client (CRUD + Query Lanjutan)
├── docs/
│   └── screenshots/                              # Screenshot dokumentasi Tahap 1–8 (Bab 9)
├── frontend/                                     # React 19 + Vite + Tailwind CSS (Port 5173)
│   └── src/
│       ├── components/
│       │   ├── ChatHeader.jsx
│       │   ├── ChatHistory.jsx                   # Sidebar CRUD (Create, Edit Judul, Delete)
│       │   ├── ChatInput.jsx
│       │   ├── ChatMessage.jsx
│       │   └── WelcomeMessage.jsx                # Starter prompt 4 mode asisten
│       └── App.jsx                               # Integrasi fetch API ke backend NestJS
├── docker-compose.yml                            # Container PostgreSQL 16 (127.0.0.1:5434)
└── .gitignore                                    # Mengabaikan .env dan build artifacts
```

## Pemenuhan Spesifikasi Tugas Bab 10 (REST API + PostgreSQL + Prisma ORM)

1. **Basis Data PostgreSQL (Docker Compose)**:
   - Menjalankan PostgreSQL `postgres:16-alpine` di container `nopalai-postgres` melalui [`docker-compose.yml`](./docker-compose.yml) dengan port terikat ke loopback `127.0.0.1:5434:5432` dan named volume `nopalai_pgdata`.
   - Kredensial (`POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `DATABASE_URL`) disimpan di `backend/.env` (ter-ignore di `.gitignore`) dengan template [`backend/.env.example`](./backend/.env.example).
2. **Perancangan Model Prisma (`backend/prisma/schema.prisma`)**:
   - Model utama **`Conversation`** dengan relasi one-to-many ke model **`Message`** (`onDelete: Cascade`), serta enum **`AssistantMode`** (`General`, `Coding`, `Akademik`, `Penulisan`, `Brainstorming`) dan **`MessageRole`** (`user`, `assistant`).
   - Field `Conversation`: `id`, `title` (`@unique`), `mode`, `isPinned`, `messageCount`, `createdAt`, `updatedAt`, dan relasi `messages`.
   - Field `Message`: `id`, `role`, `content`, `createdAt`, `conversationId`.
   - Indeks komposit ditambahkan pada `Conversation(isPinned, updatedAt)`, `Conversation(mode)`, dan `Message(conversationId, createdAt)` untuk mempercepat pengurutan dan filter.
3. **Migrasi Awal & Seed Data**:
   - Migrasi `20261208012623_init` dijalankan melalui `npx prisma migrate dev --name init` dan membentuk tabel `Conversation`, `Message`, serta `_prisma_migrations` di PostgreSQL.
   - Data awal dapat diisi secara idempoten melalui `npm run prisma:seed` (`backend/prisma/seed.ts`).
4. **`PrismaService` & Refactor `ConversationsService` Tanpa Mengubah `ConversationsController`**:
   - `PrismaService` (`backend/src/prisma/prisma.service.ts`) mewarisi `PrismaClient` serta mengimplementasikan `OnModuleInit` (`$connect()`) dan `OnModuleDestroy` (`$disconnect()`), diekspor secara global melalui `PrismaModule`.
   - `ConversationsService` menyuntikkan `PrismaService` dan menggantikan seluruh penyimpanan array in-memory Pekan 9 dengan query Prisma (`create`, `findMany`, `findUnique`, `findFirst`, `update`, `delete`), tetap mempertahankan validasi judul unik case-insensitive (`409 Conflict`), `404 NotFound`, dan `400 BadRequest`.
   - Kode `backend/src/conversations/conversations.controller.ts` **tidak diubah sama sekali**.
5. **Persistensi CRUD Permanen**:
   - Seluruh operasi `POST`, `GET`, `PATCH`, dan `DELETE` pada `/conversations` tersimpan di PostgreSQL dan telah diverifikasi tetap ada setelah proses server NestJS dihentikan dan dijalankan ulang.
6. **Endpoint Query Lanjutan (Opsional Nilai Tambah)**:
   - Disediakan melalui `ConversationsAnalyticsController` (terpisah agar `ConversationsController` tetap utuh):
     - `GET /conversations/stats`: Menggunakan Prisma `count` dan `groupBy` untuk menghitung total percakapan, jumlah percakapan yang di-pin, total pesan, serta distribusi per `AssistantMode`.
     - `GET /conversations/search?mode=...&pinned=...&q=...`: Menggunakan Prisma `where` untuk memfilter percakapan berdasarkan `mode`, status `isPinned`, dan pencarian judul case-insensitive (`contains`).

## Cara Menjalankan (Setup PostgreSQL + Prisma + Aplikasi)

### 1. Konfigurasi Environment, Docker PostgreSQL & Migrasi Database
Salin template environment dan isi `POSTGRES_PASSWORD` serta `DATABASE_URL` pada `backend/.env`:

```bash
cp backend/.env.example backend/.env
```

Jalankan container PostgreSQL dari direktori root proyek:

```bash
docker compose up -d
```

Kemudian jalankan instalasi dependency backend, migrasi Prisma, dan seed data awal:

```bash
cd backend
npm install
npx prisma migrate dev
npm run prisma:seed
```

### 2. Menjalankan Server Backend & Frontend

- **Backend (`http://localhost:3000`)**:
  ```bash
  cd backend
  npm run start:dev
  ```
- **Frontend (`http://localhost:5173`)**:
  ```bash
  cd frontend
  npm run dev
  ```

### 3. Pengujian Endpoint
Buka [`backend/requests.http`](./backend/requests.http) di VS Code (dengan ekstensi REST Client) untuk menguji seluruh endpoint CRUD, validasi error (`400`, `404`, `409`), serta endpoint query lanjutan (`/conversations/stats` dan `/conversations/search`).

## Dokumentasi Tampilan Terbaru (Desktop & Mobile)

Seluruh tangkapan layar terbaru disimpan di folder [`docs/screenshots/`](./docs/screenshots/).

### Tampilan Desktop (`1440×900`)

![Tampilan Desktop Nopal-AI](./docs/screenshots/15-bab10-landing-desktop.png)

### Tampilan Mobile (`390×844`)

![Tampilan Mobile Nopal-AI](./docs/screenshots/16-bab10-landing-mobile.png)

### Tampilan Lengkap Halaman Utama Desktop

![Tampilan Lengkap Halaman Utama Nopal-AI Desktop](./docs/screenshots/17-bab10-landing-full-desktop.png)

## Pemenuhan Spesifikasi Tugas Bab 9

1. **Data Utama**: `Conversation` (`/conversations`), merepresentasikan sesi diskusi pengguna beserta mode asisten dan riwayat pesannya.
2. **Entity (`Conversation`)**: Memiliki 8 field dengan tipe data bervariasi:
   - `id` (`string`)
   - `title` (`string`)
   - `mode` (`'General' | 'Coding' | 'Akademik' | 'Penulisan' | 'Brainstorming'`)
   - `isPinned` (`boolean`)
   - `messageCount` (`number`)
   - `messages` (`ConversationMessage[]`)
   - `createdAt` (`string` ISO 8601)
   - `updatedAt` (`string` ISO 8601)
3. **Service (`ConversationsService`)**: Menyimpan data di dalam array in-memory dengan operasi CRUD lengkap (`create`, `findAll`, `findOne`, `update`, `remove`) serta generator balasan asisten sesuai mode (`Coding`, `Akademik`, `Penulisan`, `Brainstorming`, `General`).
4. **Controller (`ConversationsController`)**: Menyediakan endpoint `GET /conversations`, `GET /conversations/:id`, `POST /conversations`, `PATCH /conversations/:id`, dan `DELETE /conversations/:id` melalui Dependency Injection.
5. **DTO & Global `ValidationPipe`**: Menggunakan `class-validator` (`@IsString`, `@IsOptional`, `@MinLength`, `@MaxLength`, `@IsIn`, `@IsBoolean`, `@IsDateString`) dan `ValidationPipe` global di `main.ts`.
6. **Exception Handling**:
   - `NotFoundException` (404): Saat mencari, mengubah, atau menghapus ID percakapan yang tidak ada.
   - `ConflictException` (409): Saat membuat atau mengubah judul percakapan yang sama dengan judul percakapan lain.
   - `BadRequestException` (400): Saat melakukan `PATCH` tanpa mengirimkan field pembaruan.
7. **Pengujian REST Client**: Seluruh skenario pengujian endpoint tersedia pada file [`backend/requests.http`](./backend/requests.http).
8. **Integrasi Frontend-Backend**: Frontend React terhubung ke `http://localhost:3000/conversations` untuk memuat daftar percakapan (`GET`), membuat percakapan baru (`POST`), mengirim pesan / mengubah judul / mengubah mode asisten / pin (`PATCH`), dan menghapus percakapan (`DELETE`).

## Dokumentasi Screenshot Setiap Tahapan (Bab 9)

Seluruh tangkapan layar disimpan di folder [`docs/screenshots/`](./docs/screenshots/) dan dilampirkan sesuai urutan tahapan pada spesifikasi Tugas Bab 9.

### Tahap 1 & 2 — Penentuan Data Utama, Resource NestJS, dan Entity (`Conversation`)

Resource `conversations` dibuat dengan Nest CLI dan Entity `Conversation` memiliki 8 field dengan tipe data bervariasi (`string`, union `AssistantMode`, `boolean`, `number`, array `ConversationMessage[]`, dan timestamp ISO 8601).

![Tahap 1 dan 2 - Resource dan Entity Conversation](./docs/screenshots/01-tahap1-2-resource-entity.png)

### Tahap 3 — Implementasi Service (`ConversationsService`)

Operasi CRUD lengkap (`create`, `findAll`, `findOne`, `update`, `remove`) disimpan sementara pada array in-memory di `ConversationsService`.

![Tahap 3 - Implementasi Service CRUD In-Memory](./docs/screenshots/02-tahap3-service-crud.png)

### Tahap 4 — Implementasi Controller & Dependency Injection (`ConversationsController`)

Seluruh HTTP method (`GET`, `POST`, `PATCH`, `DELETE`) pada endpoint `/conversations` memanggil `ConversationsService` melalui constructor Dependency Injection.

![Tahap 4 - Implementasi Controller dan Dependency Injection](./docs/screenshots/03-tahap4-controller-di.png)

### Tahap 5 — DTO (`class-validator`) & Global `ValidationPipe`

`CreateConversationDto` dan `UpdateConversationDto` menerapkan decorator validasi (`@IsString`, `@MinLength`, `@MaxLength`, `@IsOptional`, `@IsIn`, `@IsBoolean`, `@IsDateString`), serta `ValidationPipe` diaktifkan secara global di `main.ts`.

![Tahap 5 - DTO class-validator dan Global ValidationPipe](./docs/screenshots/04-tahap5-dto-validationpipe.png)

### Tahap 6 — Penanganan Error (Exception Handling)

Penanganan error menggunakan exception bawaan NestJS: `NotFoundException` (404), `ConflictException` (409), dan `BadRequestException` (400).

![Tahap 6 - Exception Handling NestJS](./docs/screenshots/05-tahap6-exception-handling.png)

### Tahap 7 — Pengujian Endpoint dengan REST Client

Pengujian langsung seluruh endpoint pada `backend/requests.http` terhadap server NestJS (`http://localhost:3000`):

#### 1. `GET /conversations` & `GET /conversations/:id` (200 OK)

![Tahap 7 - REST Client GET All dan GET Single](./docs/screenshots/06-tahap7-rest-get.png)

#### 2. `POST /conversations` (201 Created)

![Tahap 7 - REST Client POST Create Conversation](./docs/screenshots/07-tahap7-rest-post.png)

#### 3. `PATCH /conversations/:id` (200 OK)

![Tahap 7 - REST Client PATCH Update Conversation](./docs/screenshots/08-tahap7-rest-patch.png)

#### 4. `DELETE /conversations/:id` (200 OK)

![Tahap 7 - REST Client DELETE Conversation](./docs/screenshots/09-tahap7-rest-delete.png)

#### 5. Pengujian Validasi & Exception Handling (`400`, `409`, `404`)

![Tahap 7 - REST Client ValidationPipe dan Exception Handling](./docs/screenshots/10-tahap7-rest-errors.png)

### Tahap 8 — Integrasi Backend NestJS dengan Frontend React

Alur penuh CRUD berjalan secara langsung antara antarmuka React (`http://localhost:5173`) dan API NestJS (`http://localhost:3000/conversations`):

#### 1. Halaman Utama (Landing Page Terhubung ke Backend)

![Tahap 8 - Landing Page Nopal-AI terhubung ke Backend](./docs/screenshots/11-tahap8-frontend-landing.png)

#### 2. Menambah Data (`POST /conversations`) & Mengirim Pesan (`PATCH /conversations/:id`)

![Tahap 8 - Frontend Menambah Percakapan Baru dan Mengirim Pesan](./docs/screenshots/12-tahap8-frontend-create.png)

#### 3. Mengubah Data — Edit Judul, Mode Asisten, dan Pin (`PATCH /conversations/:id`)

![Tahap 8 - Frontend Mengubah Judul Mode dan Pin Percakapan](./docs/screenshots/13-tahap8-frontend-update.png)

#### 4. Menghapus Data (`DELETE /conversations/:id`)

![Tahap 8 - Frontend Menghapus Percakapan](./docs/screenshots/14-tahap8-frontend-delete.png)
