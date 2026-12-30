# Panduan Deploy Full-Stack Vercel — Nopal-AI (Tugas 14)

Panduan ini menyiapkan arsitektur **Full-Stack Vercel** dengan 2 project terpisah dari satu repository GitHub (`NaufalKhalwani/Nopal-Ai`) dan database terkelola **Neon PostgreSQL**:

- **Project Backend (`backend/`)**: NestJS 11 Serverless Function (Fluid Compute preset) + endpoint `GET /health`.
- **Project Database**: **Neon Postgres** (terintegrasi lewat Vercel Marketplace/Storage).
- **Project Frontend (`frontend/`)**: React 19 + Vite 8 Static SPA.

Pemisahan 2 project Vercel menghasilkan URL frontend dan backend berbeda sehingga memenuhi syarat komunikasi **lintas origin (CORS)** secara nyata pada Tugas 14.

---

## Langkah 1 — Push Perubahan ke GitHub

Pastikan tidak ada file `.env` atau kredensial rahasia yang ikut masuk ke Git:

```powershell
git status --short
git add .
git commit -m "chore: prepare full-stack Vercel deployment and CORS config (Tugas 14)"
git push origin main
```

---

## Langkah 2 — Buat Project Backend & Hubungkan Neon Postgres di Vercel

1. Buka Dashboard Vercel -> **Add New...** -> **Project**.
2. Import repository `NaufalKhalwani/Nopal-Ai`.
3. Atur konfigurasi project backend:
   - **Project Name**: misalnya `nopalai-backend`
   - **Root Directory**: `backend`
   - **Framework Preset**: `NestJS` (terdeteksi otomatis dari `backend/vercel.json`)
   - **Build Command**: otomatis membaca `npm run build:vercel` (`prisma generate && prisma migrate deploy && nest build`)
4. **Hubungkan Neon Postgres** terlebih dahulu (sebelum/saat deploy pertama agar `DATABASE_URL` tersedia ketika `prisma migrate deploy` dijalankan):
   - Buka tab **Storage** (atau **Integrations -> Browse Marketplace -> Neon**).
   - Buat database Neon baru (Free tier) dan sambungkan ke project `nopalai-backend`.
   - Pastikan variabel `DATABASE_URL` (pooled, host `-pooler`) dan `DIRECT_URL` (direct, **tanpa** `-pooler`, `?sslmode=require`) terisi di **Settings -> Environment Variables** agar runtime serverless dan `prisma migrate deploy` berjalan lancar di Neon.
5. Tambahkan **Environment Variables** berikut di project `nopalai-backend` (environment: **Production** dan **Preview**):

| Key | Contoh / Nilai | Keterangan |
|---|---|---|
| `NODE_ENV` | `production` | Mengaktifkan mode CORS fail-closed |
| `DATABASE_URL` | `postgresql://...@HOST-pooler.../DB?sslmode=require` | Koneksi pooled Neon untuk runtime serverless |
| `DIRECT_URL` | `postgresql://...@HOST.../DB?sslmode=require` | Koneksi direct Neon (tanpa `-pooler`) untuk `prisma migrate deploy` |
| `CORS_ORIGIN` | `https://nopalai-frontend.vercel.app` | Sementara boleh diisi placeholder; **wajib** diperbarui di Langkah 5 setelah URL frontend terbit |
| `AUTH_USERNAME` | `(username pilihan Anda)` | Kredensial login fitur AI Draft |
| `AUTH_PASSWORD` | `(password kuat, bukan password lokal lemah)` | Kredensial login fitur AI Draft |
| `AUTH_TOKEN_SECRET` | `(string acak minimal 32 karakter)` | Secret penandatanganan HMAC-SHA256 |
| `AUTH_TOKEN_TTL_SECONDS` | `28800` | Opsional; masa berlaku token (detik, default 8 jam) |
| `AI_PROVIDER` | `gemini` atau `groq` | Sesuaikan provider aktif |
| `AI_BASE_URL` | URL endpoint OpenAI-compatible provider | Sesuaikan dengan provider aktif |
| `AI_MODEL` | Nama model aktif | Contoh: `llama-3.3-70b-versatile` |
| `AI_API_KEY` | `(API key asli provider AI)` | **Hanya di backend**, jangan diberi prefix `VITE_` |
| `AI_REQUEST_TIMEOUT_MS` | `15000` | Opsional; batas timeout request ke AI provider |

> Tip membuat `AUTH_TOKEN_SECRET` acak di PowerShell/Node:
> ```powershell
> node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
> ```

6. Klik **Deploy** (atau **Redeploy** setelah `DATABASE_URL` tersambung).
7. Cek log build: pastikan `prisma generate`, `prisma migrate deploy`, dan `nest build` seluruhnya sukses.

---

## Langkah 3 — Verifikasi Backend & Seed Awal (Opsional)

1. Buka `https://<backend-url>.vercel.app/` -> pastikan JSON status menampilkan `resources: ["/conversations", "/auth/token", "/ai/draft-conversation", "/health"]`.
2. Buka `https://<backend-url>.vercel.app/health` -> pastikan mengembalikan HTTP `200` dengan `{"status":"ok","database":"connected","timestamp":"..."}`.
3. **(Opsional)** Jika ingin mengisi 2 data percakapan awal ke database Neon production, jalankan seed dari komputer lokal dengan menyuntikkan `DATABASE_URL` Neon sementara **tanpa menyimpannya ke Git**:
   ```powershell
   $env:DATABASE_URL="postgresql://USER:PASS@HOST/DB?sslmode=require"
   npm --prefix backend run prisma:seed
   Remove-Item Env:DATABASE_URL
   ```

---

## Langkah 4 — Buat Project Frontend di Vercel

1. Kembali ke Dashboard Vercel -> **Add New...** -> **Project**.
2. Import repository yang sama: `NaufalKhalwani/Nopal-Ai`.
3. Atur konfigurasi project frontend:
   - **Project Name**: misalnya `nopalai-frontend`
   - **Root Directory**: `frontend`
   - **Framework Preset**: `Vite` (terdeteksi otomatis dari `frontend/vercel.json`)
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Tambahkan **Environment Variable**:
   - `VITE_API_URL` = `https://<backend-url>.vercel.app` (**tanpa trailing slash `/`**)
5. Klik **Deploy**.
6. Catat URL aktif frontend, misalnya `https://nopalai-frontend.vercel.app`.

---

## Langkah 5 — Perbarui `CORS_ORIGIN` di Backend & Redeploy

1. Buka project `nopalai-backend` di Vercel -> **Settings -> Environment Variables**.
2. Perbarui `CORS_ORIGIN` dengan URL persis frontend Anda (tanpa trailing slash `/`):
   - Contoh satu origin: `https://nopalai-frontend.vercel.app`
   - Jika ingin mengizinkan beberapa origin sekaligus, pisahkan dengan koma: `https://nopalai-frontend.vercel.app,https://nopalai-custom.example.com`
3. Buka tab **Deployments** -> klik **Redeploy** pada deployment terbaru agar nilai environment variable baru terbaca.

---

## Langkah 6 — Pengujian Akhir & Daftar Screenshot untuk Laporan Tugas 14

Buka URL frontend publik Anda di browser (disarankan mode Incognito) lalu buka **DevTools -> tab Network**, dan ambil tangkapan layar berikut untuk dimasukkan ke PDF laporan (maksimal 5 halaman):

1. **Halaman aplikasi di domain publik** (terlihat jelas address bar `https://<frontend-url>.vercel.app` dan status `API Terhubung`).
2. **Fitur AI Draft berfungsi di production** (login di modal **Buat Draf AI**, kirim catatan bebas, dan tampilkan draf JSON terstruktur dari backend production).
3. **Tab Network — bukti komunikasi lintas origin tanpa CORS error**:
   - Pilih salah satu request ke `https://<backend-url>.vercel.app/conversations` atau `POST /ai/draft-conversation`.
   - Pastikan terlihat jelas:
     - **Request URL**: domain backend (`*.vercel.app`)
     - **Status Code**: `200 OK`
     - **Request Header** `Origin`: domain frontend (`*.vercel.app`)
     - **Response Header** `Access-Control-Allow-Origin`: persis sama dengan domain frontend (bukan `*`).
4. **(Opsional)** Hasil `GET https://<backend-url>.vercel.app/health` sebagai bukti koneksi ke Neon Managed PostgreSQL.
5. Catat setiap kendala nyata yang muncul saat deploy (pesan error di build log/runtime log/browser console) beserta cara mendiagnosis dan memperbaikinya untuk mengisi Bagian 5 di `docs/tugas-14-laporan.md`.
