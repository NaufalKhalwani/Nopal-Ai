# Rancangan Arsitektur Fitur AI — NopalAI (Tugas Pekan 13)

Dokumen ini disusun **sebelum penulisan kode** sebagai rancangan tertulis integrasi layanan kecerdasan buatan (AI) berbasis API ke dalam aplikasi NopalAI (hasil Pekan 11).

## 1. Deskripsi Fitur AI & Transformasi Input → Output Terstruktur

Aplikasi Pekan 11 (**NopalAI**) adalah aplikasi workspace percakapan asisten berbasis NestJS + Prisma (PostgreSQL) + React/Vite. Setiap percakapan di database memiliki struktur: `title`, `mode` (`General`, `Coding`, `Akademik`, `Penulisan`, `Brainstorming`), `isPinned`, dan `prompt` awal.

Fitur AI yang ditambahkan adalah **AI Draft Sesi Percakapan** (`POST /ai/draft-conversation`):

- **Input Pengguna (Unstructured Text):**
  Pengguna menuliskan catatan bebas, ide kasar, atau keluhan singkat pada form *Buat Draf dengan AI* (field `rawText`, 5–1000 karakter), misalnya:
  > `"tolong bantu debug error CORS di NestJS sama React Vite, urgent buat tugas besok"`
- **Output Terstruktur (Structured Draft JSON):**
  Backend memanggil API LLM pihak ketiga (Groq / OpenAI-compatible Chat Completions) dengan instruksi sistem ketat agar mengembalikan JSON, lalu memvalidasi ulang setiap field menggunakan fungsi `normalizeDraftOutput()` sebelum dikirim ke frontend:
  ```json
  {
    "title": "Debugging Error CORS NestJS dan React Vite",
    "mode": "Coding",
    "prompt": "Bantu saya menganalisis dan memperbaiki error CORS saat frontend React Vite memanggil endpoint REST API di backend NestJS.",
    "isPinned": true,
    "summary": "Diklasifikasikan ke mode Coding karena membahas error CORS NestJS dan React, serta ditandai penting karena bersifat mendesak.",
    "meta": {
      "provider": "groq",
      "model": "llama-3.3-70b-versatile",
      "fallbackUsed": false,
      "fallbackFields": []
    }
  }
  ```
- **Prinsip Human-in-the-Loop:**
  Endpoint `POST /ai/draft-conversation` **tidak pernah menulis ke database**. Output hanya mengisi form draf di frontend. Pengguna wajib meninjau, mengedit bila perlu, dan menekan tombol **Konfirmasi & Simpan ke Database** (yang memanggil `POST /conversations`) secara sadar.

## 2. Diagram Arsitektur & Trust Boundary

```mermaid
flowchart LR
    subgraph TB1["Zona Klien — Untrusted (Browser / React Vite)"]
        UI["Form AI Draft & Review<br/>(Human-in-the-Loop)"]
    end

    subgraph TB2["Zona Server — Trusted (Backend NestJS)"]
        AUTH["POST /auth/token<br/>(Issue HMAC Bearer Token)"]
        GUARD["AuthGuard<br/>(Verifikasi Bearer Token)"]
        PIPE["ValidationPipe +<br/>DraftConversationDto"]
        SVC["AiService<br/>(Baca AI_API_KEY dari .env)"]
        NORM["normalizeDraftOutput()<br/>(Validasi Allowlist & Fallback)"]
        CONV["POST /conversations<br/>(Simpan ke PostgreSQL)"]
    end

    subgraph TB3["Zona Eksternal — Untrusted (Provider AI Pihak Ketiga)"]
        LLM["Groq / OpenAI-Compatible API<br/>(Chat Completions)"]
    end

    UI -- "1. POST /ai/draft-conversation<br/>+ Authorization: Bearer token<br/>(melintasi Trust Boundary #1)" --> GUARD
    UI -. "0. Login sesi<br/>(POST /auth/token)" .-> AUTH
    GUARD --> PIPE --> SVC
    SVC -- "2. HTTPS POST + Bearer AI_API_KEY<br/>(melintasi Trust Boundary #2)" --> LLM
    LLM -- "3. Raw LLM Text / JSON<br/>(tidak dipercaya langsung)" --> NORM
    NORM -- "4. JSON Draf Tervalidasi<br/>(belum disimpan ke DB)" --> UI
    UI -- "5. Pengguna klik Konfirmasi & Simpan<br/>(POST /conversations)" --> CONV
```

### Penjelasan Trust Boundary & Penyimpanan API Key

1. **Trust Boundary #1 (Frontend Browser ↔ Backend NestJS):**
   - Browser dianggap *untrusted*: siapa pun dapat memodifikasi request HTTP, mengirim teks berbahaya (*prompt injection*), atau melampaui batas panjang input.
   - Mitigasi di batas ini:
     - `AuthGuard` memverifikasi token bearer bertanda tangan HMAC-SHA256 (`Authorization: Bearer <token>`) sebelum request diproses.
     - `ValidationPipe` global (`whitelist: true`, `forbidNonWhitelisted: true`) bersama `DraftConversationDto` memvalidasi tipe data, panjang teks (`5–1000` karakter), dan menolak field tak dikenal.
2. **Trust Boundary #2 (Backend NestJS ↔ Provider AI Pihak Ketiga):**
   - Output dari model LLM dianggap *untrusted* karena bersifat probabilistik, dapat menyimpang dari format JSON, atau terpengaruh *prompt injection*.
   - Mitigasi di batas ini:
     - Fungsi `normalizeDraftOutput()` mem-parse dan memvalidasi ulang **setiap field** terhadap allowlist dan batasan panjang, lalu mengganti field yang tidak valid dengan nilai fallback yang aman.
     - Request keluar diberi timeout (`15 detik`) dan penanganan error HTTP eksplisit (`502`/`503`/`504`) agar server tidak crash saat provider gagal atau API key rusak.
3. **Lokasi Penyimpanan API Key:**
   - `AI_API_KEY` (beserta `AI_BASE_URL`, `AI_MODEL`, dan kredensial auth) disimpan **eksklusif di file `backend/.env`** (terdaftar di `.gitignore`) dan dibaca hanya di sisi server oleh `AiService` pada endpoint `POST /ai/draft-conversation`.
   - API key **tidak pernah** dikirim ke browser, tidak pernah ditaruh di kode `frontend/`, tidak menggunakan prefix `VITE_`, dan tidak pernah dicetak ke log maupun respons error.

## 3. Kontrak Endpoint Baru

| Endpoint | Proteksi | Input | Output | Error Utama |
| :--- | :--- | :--- | :--- | :--- |
| `POST /auth/token` | Publik (kredensial diverifikasi terhadap `.env`) | `{ username, password }` | `{ accessToken, tokenType, expiresInSeconds, username }` | `400`, `401`, `503` |
| `POST /ai/draft-conversation` | `@UseGuards(AuthGuard)` | `{ rawText, preferredMode? }` | `{ title, mode, prompt, isPinned, summary, meta }` | `400`, `401`, `502`, `503`, `504` |
