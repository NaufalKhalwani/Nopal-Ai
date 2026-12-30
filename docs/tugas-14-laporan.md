# Laporan Tugas Pekan 14: Deployment Aplikasi Web Full-Stack

- **Nama Aplikasi**: Nopal-AI (lanjutan Pekan 11 & fitur AI Pekan 13)
- **Repository GitHub**: https://github.com/NaufalKhalwani/Nopal-Ai
- **Stack Deployment**: Full-Stack Vercel (NestJS Backend + Vite React Frontend) + Neon Managed PostgreSQL
- **URL Frontend (Production)**: `[ISI_URL_FRONTEND_VERCEL]`
- **URL Backend (Production)**: `[ISI_URL_BACKEND_VERCEL]`
- **Endpoint Health Check**: `[ISI_URL_BACKEND_VERCEL]/health`

---

## 1. Deploy Proyek

Aplikasi Nopal-AI di-deploy sebagai dua project Vercel terpisah dari satu monorepo GitHub (`frontend/` dan `backend/`) yang terhubung ke basis data terkelola **Neon PostgreSQL** melalui integrasi Vercel Storage/Marketplace:

| Komponen | Direktori | Platform | Preset & Build |
|---|---|---|---|
| Frontend (SPA) | `frontend/` | Vercel | Vite (`npm run build`, output `dist`, SPA rewrite `vercel.json`) |
| Backend (REST API + AI) | `backend/` | Vercel Functions | NestJS (`npm run build:vercel`: `prisma generate && prisma migrate deploy && nest build`) |
| Database | Managed Cloud | Neon PostgreSQL (via Vercel) | PostgreSQL serverless dengan TLS (`?sslmode=require`) |

Pemisahan project frontend dan backend pada dua subdomain `*.vercel.app` berbeda menjaga batas keamanan lintas origin tetap aktif sekaligus memungkinkan evaluasi nyata konfigurasi CORS di lingkungan production.

- `[SISIPKAN_SCREENSHOT_1]`: Tampilan Nopal-AI berjalan di domain publik frontend (address bar terlihat, status **API Terhubung**, daftar sesi terbaca dari Neon PostgreSQL).
- `[SISIPKAN_SCREENSHOT_2]`: Pengujian fitur **Buat Draf AI** di domain publik (autentikasi `POST /auth/token` dan pemanggilan `POST /ai/draft-conversation` menghasilkan draf terstruktur).

---

## 2. Audit Konfigurasi (Hard-Coded vs Environment Variable)

Sebelum proses deployment, dilakukan audit pada seluruh kode `backend/src/` dan `frontend/src/` terhadap nilai hard-coded seperti port, allowlist CORS, URL API, kredensial default, masa berlaku token, dan batas waktu HTTP.

### 2.1 Ringkasan Temuan & Perubahan

| Lokasi | Sebelum | Sesudah | Variabel Environment |
|---|---|---|---|
| `backend/src/main.ts` | `origin: true` (semua origin diizinkan) | `buildCorsOptions(process.env.CORS_ORIGIN, process.env.NODE_ENV)` | `CORS_ORIGIN`, `NODE_ENV` |
| `backend/src/main.ts` | `const port = process.env.PORT ?? 3000` | `const port = Number(process.env.PORT) || 3000` | `PORT` |
| `backend/src/auth/auth.service.ts` | `const TOKEN_TTL_SECONDS = 8 * 60 * 60` | Helper `resolveTokenTtlSeconds()` dengan fallback `28800` | `AUTH_TOKEN_TTL_SECONDS` |
| `backend/src/ai/ai.service.ts` | `const REQUEST_TIMEOUT_MS = 15_000` | Helper `resolveRequestTimeoutMs()` dengan fallback `15000` | `AI_REQUEST_TIMEOUT_MS` |
| `frontend/src/App.jsx` | `import.meta.env.VITE_API_URL \|\| "http://localhost:3000"` | Fallback `localhost` hanya aktif saat `import.meta.env.DEV`; strip trailing slash; fail-fast jika kosong di production | `VITE_API_URL` |
| `frontend/src/components/AiDraftModal.jsx` | `useState("naufal")` (username hard-coded) | `useState("")` dengan placeholder umum + cek `!apiBaseUrl` | — |

Seluruh secret utama (`DATABASE_URL`, `AUTH_USERNAME`, `AUTH_PASSWORD`, `AUTH_TOKEN_SECRET`, `AI_API_KEY`) sebelumnya sudah dibaca dari `process.env` melalui `backend/.env` yang diabaikan oleh `.gitignore`.

### 2.2 Perbandingan Kode Sebelum vs Sesudah

**a. Kebijakan CORS & Port (`backend/src/main.ts` & `backend/src/cors.config.ts`)**

Sebelum:
```ts
app.enableCors({
  origin: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
});
const port = process.env.PORT ?? 3000;
```

Sesudah:
```ts
// backend/src/main.ts
app.enableCors(buildCorsOptions(process.env.CORS_ORIGIN, process.env.NODE_ENV));
const port = Number(process.env.PORT) || 3000;
```

`parseCorsOrigins()` di `backend/src/cors.config.ts` memecah daftar `CORS_ORIGIN` yang dipisahkan koma, menghapus spasi dan trailing slash, lalu bersifat *fail-closed* (`[]`) bila `NODE_ENV=production` dan `CORS_ORIGIN` tidak diisi.

**b. Base URL API Frontend (`frontend/src/App.jsx`)**

Sebelum:
```js
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
```

Sesudah:
```js
const rawApiBaseUrl =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:3000" : "");
const API_BASE_URL = rawApiBaseUrl.trim().replace(/\/+$/, "");
```

**c. TTL Token & Timeout AI (`backend/src/auth/auth.service.ts`, `backend/src/ai/ai.service.ts`)**

Sebelum:
```ts
const TOKEN_TTL_SECONDS = 8 * 60 * 60;
const REQUEST_TIMEOUT_MS = 15_000;
```

Sesudah: nilai dibaca lewat `resolveTokenTtlSeconds()` (`AUTH_TOKEN_TTL_SECONDS`) dan `resolveRequestTimeoutMs()` (`AI_REQUEST_TIMEOUT_MS`) dengan validasi bilangan bulat positif sebelum memakai default aman.

### 2.3 Risiko Jika Nilai Hard-Coded Tertinggal di Repositori Publik

1. **`DATABASE_URL` / kredensial DB**: siapa pun yang membaca repositori dapat mengakses, mengubah, atau menghapus seluruh data `Conversation` dan `Message` di database production.
2. **`AUTH_TOKEN_SECRET` / `AUTH_PASSWORD`**: penyerang dapat memalsukan bearer token HMAC-SHA256 yang sah atau langsung masuk untuk melewati `AuthGuard`.
3. **`AI_API_KEY`**: kunci provider AI akan cepat dipindai bot otomatis di GitHub, menyebabkan penyalahgunaan kuota, tagihan tidak terduga, atau pemblokiran akun oleh provider.
4. **`origin: true` (CORS longgar)**: situs berbahaya lain dapat memanggil API backend dari browser pengguna tanpa pembatasan domain asal.
5. **Fallback `http://localhost:3000` di build production**: jika `VITE_API_URL` lupa diisi saat deploy, browser pengguna justru mencoba memanggil server lokal perangkatnya sendiri sehingga aplikasi gagal terhubung secara diam-diam.

---

## 3. Database Production

Untuk lingkungan production digunakan **Neon Managed PostgreSQL** yang terhubung ke project backend Vercel. Pada `backend/prisma/schema.prisma`, dikonfigurasi pemisahan dua URL koneksi agar kompatibel dengan arsitektur *serverless pooling* Neon:

- `DATABASE_URL` (host `-pooler`, TLS `?sslmode=require`): dipakai saat runtime serverless untuk efisiensi *connection pooling*.
- `DIRECT_URL` (host direct tanpa `-pooler`, TLS `?sslmode=require`): dipakai khusus oleh Prisma CLI saat menjalankan `prisma migrate deploy` agar tidak bentrok dengan *transaction mode* PgBouncer.

Selain itu, `binaryTargets = ["native", "rhel-openssl-3.0.x"]` ditambahkan agar query engine Prisma berjalan di Windows lokal maupun runtime Linux serverless Vercel, serta endpoint `GET /health` ditambahkan pada `AppController`/`AppService` untuk memverifikasi konektivitas database menggunakan `SELECT 1`.

**Perbedaan Perlakuan Migrasi: Lokal vs Production**

| Aspek | Pengembangan Lokal (`docker-compose.yml`) | Production (Neon PostgreSQL + Vercel) |
|---|---|---|
| Perintah migrasi | `npx prisma migrate dev` | `npx prisma migrate deploy` (dijalankan di `build:vercel`) |
| Pembuatan file migrasi | Ya, mendeteksi perubahan `schema.prisma` dan membuat folder SQL baru | Tidak; hanya menerapkan file migrasi yang sudah di-commit ke Git |
| Sifat interaktif / reset | Bisa interaktif dan dapat mereset database lokal bila terjadi *drift* | Non-interaktif, *forward-only*, tidak pernah menghapus data existing |
| Shadow database | Memerlukan shadow database untuk membandingkan skema | Tidak memerlukan shadow database |
| Seeding data | `npm run prisma:seed` dijalankan langsung ke DB lokal | Opsional dijalankan manual terkontrol, tidak dimasukkan ke `buildCommand` agar tidak menimpa data production pada setiap deploy |

---

## 4. CORS di Aplikasi

- `[SISIPKAN_SCREENSHOT_3]`: Tangkapan layar **DevTools -> tab Network** yang memperlihatkan request lintas origin dari `https://<frontend>.vercel.app` ke `https://<backend>.vercel.app` dengan status `200 OK` (atau `204 No Content` pada preflight `OPTIONS`), header request `Origin`, dan header response `Access-Control-Allow-Origin` yang cocok persis dengan domain frontend tanpa pesan error CORS di Console.

Konfigurasi spesifik yang membuat komunikasi lintas origin berhasil di proyek ini berada di `backend/src/cors.config.ts` dan didaftarkan lewat `app.enableCors(...)` di `backend/src/main.ts`:

- **Allowlist dinamis**: `parseCorsOrigins()` membaca `CORS_ORIGIN` (dipisahkan koma), membersihkan spasi dan trailing slash, serta menolak semua origin bila kosong pada mode `production` (*fail-closed*).
- **Callback tanpa throw error**: origin yang tidak ada di allowlist mengembalikan `callback(null, false)` sehingga server tidak melempar HTTP `500`, melainkan tidak mengirim header `Access-Control-Allow-Origin` agar browser memblokirnya dengan benar. Request tanpa header `Origin` (seperti `curl` atau pengecekan `/health`) tetap diizinkan.
- **Method & Header eksplisit**: `methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS']`, `allowedHeaders: ['Content-Type', 'Authorization']` (diperlukan untuk bearer token endpoint AI), `credentials: false`, dan `optionsSuccessStatus: 204` untuk kompatibilitas preflight browser.

---

## 5. Laporan Akhir (Kendala Deployment & Analisis Akar Penyebab)

> **Catatan Finalisasi**: Isi subbagian 5.1 dengan kendala nyata yang Anda temui saat proses deploy ke Vercel + Neon, atau gunakan subbagian 5.2 bila deployment berjalan mulus tanpa kendala. Hapus bagian yang tidak dipakai agar total dokumen PDF tetap maksimal 5 halaman.

### 5.1 Kendala Nyata Saat Deploy (Isi Setelah Deploy)
- **Gejala**: `[isi pesan error persis dari Vercel Build Log / Runtime Log / Browser Console]`
- **Kategori Akar Penyebab**: `[pilih salah satu: config / koneksi DB / build / karakteristik platform]`
- **Diagnosis**: `[langkah pemeriksaan yang dilakukan, misal cek /health, log build Vercel, atau header Network]`
- **Solusi**: `[perubahan konkret yang diterapkan hingga berhasil]`

### 5.2 Potensi Titik Rawan Utama (Jika Deploy Berjalan Mulus)
1. **Karakteristik platform (cold start & `build:vercel`)**: Vercel menjalankan backend NestJS sebagai serverless function sementara Neon free tier melakukan *scale-to-zero* saat idle. Request pertama setelah lama tidak aktif atau eksekusi `prisma migrate deploy` di build step dapat mengalami timeout atau lonjakan latensi (mitigasi: gunakan endpoint pooled `-pooler` Neon dan pantau melalui `GET /health`).
2. **Konfigurasi lintas project (`CORS_ORIGIN` & `VITE_API_URL`)**: URL frontend baru tersedia setelah deploy pertama frontend, sehingga mudah terjadi ketidaksinkronan (misal trailing slash `/` atau lupa *redeploy* backend setelah mengubah `CORS_ORIGIN`). Mitigasi sudah diterapkan di kode lewat normalisasi trailing slash di kedua sisi.
3. **Batas kompatibilitas Prisma binary target**: environment lokal Windows menggunakan binary `native`, sedangkan runtime Linux Vercel membutuhkan `rhel-openssl-3.0.x`. Tanpa keduanya di `schema.prisma`, build lokal sukses tetapi runtime production gagal menginisialisasi Prisma Client.

---

## Lampiran: Status Verifikasi Lokal Sebelum Deploy

- `npm --prefix backend test -- src/cors.config.spec.ts src/ai/normalize-draft.spec.ts src/ai/ai.http.spec.ts`: **Lulus** (3 test suite, 15/15 test case passed).
- `npm --prefix backend run build` (`prisma generate && nest build`): **Lulus** (Prisma Client v6.19.3 dengan target `native` dan `rhel-openssl-3.0.x` berhasil dibuat, exit code 0).
- `npm --prefix frontend run build`: **Lulus** (`vite build` selesai dalam 4,10 detik, exit code 0).
- `npm --prefix frontend run lint`: **Lulus** (0 error, 0 warning pada seluruh proyek frontend).
