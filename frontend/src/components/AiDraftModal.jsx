import { useState } from "react";

const MODES = ["General", "Coding", "Akademik", "Penulisan", "Brainstorming"];

export default function AiDraftModal({
  isOpen,
  apiBaseUrl,
  authToken,
  authUsername,
  onLoginSuccess,
  onLogout,
  onConfirmSave,
  onClose,
}) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [rawText, setRawText] = useState("");
  const [preferredMode, setPreferredMode] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState("");

  const [draft, setDraft] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  async function handleLogin(event) {
    event.preventDefault();
    setAuthError("");
    if (!apiBaseUrl) {
      setAuthError(
        "Konfigurasi VITE_API_URL belum diatur untuk lingkungan production."
      );
      return;
    }
    setIsLoggingIn(true);

    try {
      const response = await fetch(`${apiBaseUrl}/auth/token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        const message = Array.isArray(data?.message)
          ? data.message.join(", ")
          : data?.message || `Login gagal (HTTP ${response.status})`;
        throw new Error(message);
      }
      onLoginSuccess(data.accessToken, data.username);
      setPassword("");
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setIsLoggingIn(false);
    }
  }

  async function handleGenerateDraft(event) {
    event.preventDefault();
    setAiError("");
    if (!apiBaseUrl) {
      setAiError(
        "Konfigurasi VITE_API_URL belum diatur untuk lingkungan production."
      );
      return;
    }
    setIsGenerating(true);

    try {
      const payload = { rawText };
      if (preferredMode) {
        payload.preferredMode = preferredMode;
      }

      const response = await fetch(`${apiBaseUrl}/ai/draft-conversation`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => null);

      if (response.status === 401) {
        onLogout();
        throw new Error(
          data?.message || "Sesi autentikasi tidak valid. Silakan login ulang."
        );
      }

      if (!response.ok) {
        const message = Array.isArray(data?.message)
          ? data.message.join(", ")
          : data?.message || `Gagal membuat draf AI (HTTP ${response.status})`;
        throw new Error(message);
      }

      setDraft({
        title: data.title,
        mode: data.mode,
        prompt: data.prompt,
        isPinned: Boolean(data.isPinned),
        summary: data.summary,
        meta: data.meta,
      });
    } catch (error) {
      setAiError(error.message);
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleConfirm(event) {
    event.preventDefault();
    if (!draft) return;
    setAiError("");
    setIsSaving(true);

    try {
      const saved = await onConfirmSave({
        title: draft.title.trim(),
        mode: draft.mode,
        prompt: draft.prompt.trim(),
        isPinned: Boolean(draft.isPinned),
      });
      if (saved) {
        setDraft(null);
        setRawText("");
        setPreferredMode("");
        onClose();
      }
    } catch (error) {
      setAiError(error.message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-draft-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-[var(--border-color)] bg-[var(--card-bg)] text-[var(--text-primary)] shadow-xl">
        <div className="flex items-center justify-between border-b border-[var(--border-color)] bg-[var(--surface-bg)] px-5 py-3.5">
          <div>
            <h2 id="ai-draft-modal-title" className="text-sm font-bold">
              Buat Draf Sesi dengan AI (Human-in-the-Loop)
            </h2>
            <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
              AI hanya menghasilkan draf terstruktur. Data baru disimpan ke
              database setelah Anda menekan tombol konfirmasi.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal draf AI"
            className="rounded px-2 py-1 text-xs font-bold text-[var(--text-secondary)] hover:bg-[var(--hover-bg)]"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto p-5 text-xs">
          {!authToken ? (
            <form
              onSubmit={handleLogin}
              className="space-y-3 rounded-md border border-[var(--border-color)] bg-[var(--surface-bg)] p-4"
            >
              <div>
                <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                  1. Autentikasi Sesi Endpoint AI
                </h3>
                <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                  Endpoint <code className="font-mono">POST /ai/draft-conversation</code>{" "}
                  dilindungi AuthGuard. Masuk untuk memperoleh token sesi.
                </p>
              </div>

              {authError && (
                <div
                  role="alert"
                  className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-400"
                >
                  {authError}
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="space-y-1">
                  <span className="block text-[11px] font-medium text-[var(--text-secondary)]">
                    Username
                  </span>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Masukkan username"
                    required
                    className="w-full rounded-md border border-[var(--input-border)] bg-[var(--input-bg)] px-3 py-1.5 text-xs text-[var(--text-primary)] outline-none"
                  />
                </label>

                <label className="space-y-1">
                  <span className="block text-[11px] font-medium text-[var(--text-secondary)]">
                    Password
                  </span>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password"
                    required
                    className="w-full rounded-md border border-[var(--input-border)] bg-[var(--input-bg)] px-3 py-1.5 text-xs text-[var(--text-primary)] outline-none"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={isLoggingIn}
                className="rounded-md bg-[var(--accent)] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
              >
                {isLoggingIn ? "Memverifikasi..." : "Masuk & Aktifkan Fitur AI"}
              </button>
            </form>
          ) : (
            <>
              <div className="flex items-center justify-between rounded-md border border-[var(--border-color)] bg-[var(--surface-bg)] px-3.5 py-2">
                <span className="text-[11px] text-[var(--text-secondary)]">
                  Sesi terautentikasi sebagai{" "}
                  <strong className="text-[var(--text-primary)]">
                    {authUsername || "pengguna"}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={onLogout}
                  className="rounded border border-[var(--border-color)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  Keluar Sesi
                </button>
              </div>

              <form onSubmit={handleGenerateDraft} className="space-y-3">
                <label className="block space-y-1">
                  <span className="font-semibold text-[var(--text-primary)]">
                    1. Tulis catatan bebas / ide percakapan
                  </span>
                  <textarea
                    rows={3}
                    value={rawText}
                    onChange={(e) => setRawText(e.target.value)}
                    placeholder="Contoh: tolong bantu debug error CORS di NestJS sama React Vite, urgent buat tugas besok"
                    minLength={5}
                    maxLength={1000}
                    required
                    className="w-full rounded-md border border-[var(--input-border)] bg-[var(--input-bg)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none"
                  />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="flex items-center gap-2 text-[11px] text-[var(--text-secondary)]">
                    <span>Preferensi mode (opsional):</span>
                    <select
                      value={preferredMode}
                      onChange={(e) => setPreferredMode(e.target.value)}
                      className="rounded-md border border-[var(--input-border)] bg-[var(--input-bg)] px-2 py-1 text-xs text-[var(--text-primary)]"
                    >
                      <option value="">Biarkan AI memilih</option>
                      {MODES.map((mode) => (
                        <option key={mode} value={mode}>
                          {mode}
                        </option>
                      ))}
                    </select>
                  </label>

                  <button
                    type="submit"
                    disabled={isGenerating || rawText.trim().length < 5}
                    className="rounded-md bg-[var(--accent)] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
                  >
                    {isGenerating ? "Meminta draf ke AI..." : "Hasilkan Draf AI"}
                  </button>
                </div>
              </form>
            </>
          )}

          {aiError && (
            <div
              role="alert"
              className="rounded-md border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-400"
            >
              <strong>Error Layanan AI:</strong> {aiError}
            </div>
          )}

          {draft && (
            <form
              onSubmit={handleConfirm}
              className="space-y-3 rounded-md border border-[var(--accent)] bg-[var(--surface-bg)] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] pb-2.5">
                <div>
                  <span className="inline-block rounded bg-[var(--accent)] px-2 py-0.5 text-[10px] font-semibold text-white">
                    DRAF BELUM TERSIMPAN
                  </span>
                  <h3 className="mt-1 text-xs font-bold text-[var(--text-primary)]">
                    2. Tinjau & Edit Draf Sebelum Disimpan ke Database
                  </h3>
                </div>
                {draft.meta && (
                  <span className="text-[10px] text-[var(--text-muted)]">
                    {draft.meta.provider} · {draft.meta.model}
                  </span>
                )}
              </div>

              {draft.meta?.fallbackUsed && (
                <div className="rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-300">
                  Normalisasi output mengaktifkan fallback aman untuk field:{" "}
                  <strong>{draft.meta.fallbackFields.join(", ")}</strong>.
                </div>
              )}

              <p className="text-[11px] text-[var(--text-secondary)]">
                <strong>Catatan AI:</strong> {draft.summary}
              </p>

              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                  Judul Percakapan
                </span>
                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, title: e.target.value }))
                  }
                  minLength={3}
                  maxLength={100}
                  required
                  className="w-full rounded-md border border-[var(--input-border)] bg-[var(--input-bg)] px-3 py-1.5 text-xs text-[var(--text-primary)] outline-none"
                />
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                    Mode Asisten
                  </span>
                  <select
                    value={draft.mode}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, mode: e.target.value }))
                    }
                    className="w-full rounded-md border border-[var(--input-border)] bg-[var(--input-bg)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] outline-none"
                  >
                    {MODES.map((mode) => (
                      <option key={mode} value={mode}>
                        {mode}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex items-center gap-2 self-end pb-1.5 text-xs text-[var(--text-primary)]">
                  <input
                    type="checkbox"
                    checked={draft.isPinned}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        isPinned: e.target.checked,
                      }))
                    }
                  />
                  <span>Sematkan percakapan (Pin)</span>
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                  Prompt Awal
                </span>
                <textarea
                  rows={3}
                  value={draft.prompt}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, prompt: e.target.value }))
                  }
                  minLength={2}
                  required
                  className="w-full rounded-md border border-[var(--input-border)] bg-[var(--input-bg)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none"
                />
              </label>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setDraft(null)}
                  className="rounded-md border border-[var(--border-color)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--hover-bg)]"
                >
                  Buang Draf
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-md bg-[var(--accent)] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
                >
                  {isSaving
                    ? "Menyimpan..."
                    : "Konfirmasi & Simpan ke Database"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
