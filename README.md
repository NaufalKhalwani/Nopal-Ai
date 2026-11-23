# Nopal-AI — Multi-Mode AI Workspace (React + NestJS MVC)

Nopal-AI adalah aplikasi asisten AI multi-mode yang membantu pengguna dalam empat fokus utama: **Coding**, **Akademik**, **Penulisan**, dan **Brainstorming**. Pada Tugas Bab 9 ini, Nopal-AI dilengkapi backend **NestJS** berarsitektur **MVC (Controller, Service, Entity, DTO)** yang terhubung penuh ke antarmuka **React + Vite**.

## Arsitektur & Struktur Proyek

```text
nopalai/
├── backend/                                      # NestJS Backend (Port 3000)
│   ├── src/
│   │   ├── conversations/
│   │   │   ├── dto/
│   │   │   │   ├── create-conversation.dto.ts    # Validasi input POST
│   │   │   │   └── update-conversation.dto.ts    # Validasi input PATCH
│   │   │   ├── entities/
│   │   │   │   └── conversation.entity.ts        # Struktur data Conversation (8 field)
│   │   │   ├── conversations.controller.ts       # Endpoint REST (GET, POST, PATCH, DELETE)
│   │   │   ├── conversations.service.ts          # Logika CRUD in-memory & exception handling
│   │   │   └── conversations.module.ts           # Modul resource conversations
│   │   ├── app.module.ts
│   │   └── main.ts                               # Global ValidationPipe & CORS
│   └── requests.http                             # Skenario uji REST Client
├── docs/
│   └── screenshots/                              # Screenshot dokumentasi Tahap 1–8
├── frontend/                                     # React 19 + Vite + Tailwind CSS (Port 5173)
│   └── src/
│       ├── components/
│       │   ├── ChatHeader.jsx
│       │   ├── ChatHistory.jsx                   # Sidebar CRUD (Create, Edit Judul, Delete)
│       │   ├── ChatInput.jsx
│       │   ├── ChatMessage.jsx
│       │   └── WelcomeMessage.jsx                # Starter prompt 4 mode asisten
│       └── App.jsx                               # Integrasi fetch API ke backend NestJS
└── package.json                                  # Runner script root (npm run dev)
```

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

## Cara Menjalankan

Dari direktori root `D:\fullstack\nopalai`, jalankan kedua server (Backend + Frontend) sekaligus:

```bash
npm run dev
```

Atau jalankan secara terpisah:
- **Backend (`http://localhost:3000`)**: `npm run dev:backend`
- **Frontend (`http://localhost:5173`)**: `npm run dev:frontend`

## Dokumentasi Screenshot Setiap Tahapan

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
