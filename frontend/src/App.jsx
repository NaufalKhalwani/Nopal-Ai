import { useEffect, useRef, useState } from "react";
import ChatHeader from "./components/ChatHeader";
import ChatHistory from "./components/ChatHistory";
import WelcomeMessage from "./components/WelcomeMessage";
import ChatMessage from "./components/ChatMessage";
import ChatInput from "./components/ChatInput";
import LandingPage from "./components/LandingPage";
import AiDraftModal from "./components/AiDraftModal";

const rawApiBaseUrl =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:3000" : "");
const API_BASE_URL = rawApiBaseUrl.trim().replace(/\/+$/, "");
const API_URL = API_BASE_URL ? `${API_BASE_URL}/conversations` : "";

async function requestJson(url, options) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = Array.isArray(data?.message)
      ? data.message.join(", ")
      : data?.message || `HTTP Error ${response.status}`;
    throw new Error(message);
  }

  return data;
}

export default function App() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem("nopal-ai-theme") || "dark"
  );
  const [view, setView] = useState("landing");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [selectedMode, setSelectedMode] = useState("General");
  const [isLoading, setIsLoading] = useState(false);
  const [pendingUserMessage, setPendingUserMessage] = useState(null);
  const [errorBanner, setErrorBanner] = useState("");
  const [isBackendConnected, setIsBackendConnected] = useState(true);
  const [isAiDraftOpen, setIsAiDraftOpen] = useState(false);
  const [authToken, setAuthToken] = useState(
    () => sessionStorage.getItem("nopal-ai-auth-token") || ""
  );
  const [authUsername, setAuthUsername] = useState(
    () => sessionStorage.getItem("nopal-ai-auth-user") || ""
  );

  const bottomRef = useRef(null);

  const activeConversation = conversations.find(
    (conversation) => conversation.id === activeConversationId
  );

  const messages = activeConversation?.messages ?? [];
  const displayedMessages = pendingUserMessage
    ? [...messages, pendingUserMessage]
    : messages;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem("nopal-ai-theme", theme);
  }, [theme]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [activeConversation?.messages, pendingUserMessage, isLoading]);

  useEffect(() => {
    let cancelled = false;

    async function fetchInitialConversations() {
      if (!API_URL) {
        setIsBackendConnected(false);
        setErrorBanner(
          "Konfigurasi VITE_API_URL belum diatur untuk lingkungan production."
        );
        return;
      }

      try {
        setErrorBanner("");
        const data = await requestJson(API_URL);
        if (cancelled) return;
        setConversations(data);
        setIsBackendConnected(true);
      } catch (error) {
        if (cancelled) return;
        setIsBackendConnected(false);
        setErrorBanner(
          `Gagal memuat data dari backend NestJS (${API_URL}): ${error.message}`
        );
      }
    }

    fetchInitialConversations();
    return () => {
      cancelled = true;
    };
  }, []);

  function syncConversationInList(updated) {
    setIsBackendConnected(true);
    setConversations((previous) => {
      const exists = previous.some((item) => item.id === updated.id);
      const next = exists
        ? previous.map((item) => (item.id === updated.id ? updated : item))
        : [updated, ...previous];

      return [...next].sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return (b.updatedAt || "").localeCompare(a.updatedAt || "");
      });
    });
  }

  function handleStartFreshChat() {
    setErrorBanner("");
    setActiveConversationId(null);
    setMobileSidebarOpen(false);
  }

  function handleActiveModeChange(nextMode) {
    setSelectedMode(nextMode);
    if (activeConversation) {
      handleUpdateConversation(activeConversation.id, { mode: nextMode });
    }
  }

  function handleExportConversation() {
    if (!activeConversation || messages.length === 0) return;
    const header = `# ${activeConversation.title}\n\n- Mode: ${activeConversation.mode}\n- Diekspor: ${new Date().toLocaleString("id-ID")}\n\n---\n\n`;
    const transcript = messages
      .map(
        (msg) =>
          `### ${msg.role === "user" ? "Anda" : "Nopal-AI"}\n\n${msg.content}`
      )
      .join("\n\n---\n\n");
    const blob = new Blob([header + transcript], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const slug = activeConversation.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48);
    link.href = url;
    link.download = `${slug || "nopal-ai-chat"}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  async function handleNewChat(customTitle, customMode) {
    if (isLoading) return;
    setErrorBanner("");
    setIsLoading(true);

    const suffix = Date.now().toString().slice(-4);
    const title = (customTitle || `Percakapan Baru #${suffix}`).trim();
    const mode = customMode || selectedMode || "General";

    try {
      const created = await requestJson(API_URL, {
        method: "POST",
        body: JSON.stringify({
          title,
          mode,
          isPinned: false,
        }),
      });

      syncConversationInList(created);
      setActiveConversationId(created.id);
      setMobileSidebarOpen(false);
    } catch (error) {
      setErrorBanner(error.message);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSelectConversation(id) {
    setErrorBanner("");
    setActiveConversationId(id);
    setMobileSidebarOpen(false);
  }

  async function handleUpdateConversation(id, payload) {
    setErrorBanner("");
    try {
      const updated = await requestJson(`${API_URL}/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      syncConversationInList(updated);
      return updated;
    } catch (error) {
      setErrorBanner(error.message);
      return null;
    }
  }

  async function handleDeleteConversation(id) {
    setErrorBanner("");
    try {
      await requestJson(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      setConversations((previous) => {
        const remaining = previous.filter((item) => item.id !== id);
        if (activeConversationId === id) {
          setActiveConversationId(remaining[0]?.id ?? null);
        }
        return remaining;
      });
    } catch (error) {
      setErrorBanner(error.message);
    }
  }

  async function handleSend(question, modeOverride) {
    const content = question.trim();
    if (!content || isLoading) return;

    setErrorBanner("");
    setIsLoading(true);
    setPendingUserMessage({
      id: "pending-user",
      role: "user",
      content,
      createdAt: new Date().toISOString(),
    });

    try {
      if (!activeConversation) {
        const rawTitle =
          content.length > 38 ? `${content.slice(0, 38)}…` : content;
        const created = await requestJson(API_URL, {
          method: "POST",
          body: JSON.stringify({
            title: rawTitle,
            mode: modeOverride || selectedMode,
            isPinned: false,
            prompt: content,
          }),
        });
        syncConversationInList(created);
        setActiveConversationId(created.id);
      } else {
        const payload = { prompt: content };
        if (modeOverride) {
          payload.mode = modeOverride;
        }
        const updated = await requestJson(
          `${API_URL}/${activeConversation.id}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          }
        );
        syncConversationInList(updated);
      }
    } catch (error) {
      setErrorBanner(error.message);
    } finally {
      setPendingUserMessage(null);
      setIsLoading(false);
    }
  }

  async function handleStartFromLandingMode(mode) {
    setSelectedMode(mode);
    setView("workspace");
    await handleNewChat(`Diskusi ${mode} #${Date.now().toString().slice(-3)}`, mode);
  }

  async function handleStartFromLandingPrompt(prompt, mode) {
    setSelectedMode(mode);
    setView("workspace");
    setErrorBanner("");
    setIsLoading(true);
    setPendingUserMessage({
      id: "pending-user",
      role: "user",
      content: prompt,
      createdAt: new Date().toISOString(),
    });
    try {
      const suffix = Date.now().toString().slice(-3);
      const baseTitle = prompt.length > 34 ? `${prompt.slice(0, 34)}…` : prompt;
      const created = await requestJson(API_URL, {
        method: "POST",
        body: JSON.stringify({
          title: `${baseTitle} (${suffix})`,
          mode,
          isPinned: false,
          prompt,
        }),
      });
      syncConversationInList(created);
      setActiveConversationId(created.id);
    } catch (error) {
      setErrorBanner(error.message);
    } finally {
      setPendingUserMessage(null);
      setIsLoading(false);
    }
  }

  function handleLoginSuccess(token, username) {
    sessionStorage.setItem("nopal-ai-auth-token", token);
    sessionStorage.setItem("nopal-ai-auth-user", username);
    setAuthToken(token);
    setAuthUsername(username);
  }

  function handleLogout() {
    sessionStorage.removeItem("nopal-ai-auth-token");
    sessionStorage.removeItem("nopal-ai-auth-user");
    setAuthToken("");
    setAuthUsername("");
  }

  async function handleConfirmAiDraft(draft) {
    setErrorBanner("");
    const created = await requestJson(API_URL, {
      method: "POST",
      body: JSON.stringify(draft),
    });
    syncConversationInList(created);
    setActiveConversationId(created.id);
    setMobileSidebarOpen(false);
    return created;
  }

  if (view === "landing") {
    return (
      <LandingPage
        theme={theme}
        onThemeChange={setTheme}
        conversationCount={conversations.length}
        onEnterWorkspace={() => setView("workspace")}
        onStartWithMode={handleStartFromLandingMode}
        onStartWithPrompt={handleStartFromLandingPrompt}
      />
    );
  }

  const activeMode = activeConversation?.mode || selectedMode;

  return (
    <div className="app-shell flex h-dvh min-h-[560px] overflow-hidden bg-[var(--page-bg)] text-[var(--text-primary)]">
      <div className="hidden min-h-0 shrink-0 md:flex">
        <ChatHistory
          conversations={conversations}
          activeConversationId={activeConversationId}
          onNewChat={handleStartFreshChat}
          onSelectConversation={handleSelectConversation}
          onUpdateConversation={handleUpdateConversation}
          onDeleteConversation={handleDeleteConversation}
          onOpenAiDraft={() => setIsAiDraftOpen(true)}
          onBackToLanding={() => setView("landing")}
          isBackendConnected={isBackendConnected}
          authUsername={authUsername}
        />
      </div>

      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative z-50 flex h-full">
            <ChatHistory
              conversations={conversations}
              activeConversationId={activeConversationId}
              onNewChat={handleStartFreshChat}
              onSelectConversation={handleSelectConversation}
              onUpdateConversation={handleUpdateConversation}
              onDeleteConversation={handleDeleteConversation}
              onOpenAiDraft={() => {
                setMobileSidebarOpen(false);
                setIsAiDraftOpen(true);
              }}
              onBackToLanding={() => {
                setMobileSidebarOpen(false);
                setView("landing");
              }}
              onCloseMobile={() => setMobileSidebarOpen(false)}
              isBackendConnected={isBackendConnected}
              authUsername={authUsername}
            />
          </div>
        </div>
      )}

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <ChatHeader
          theme={theme}
          onThemeChange={setTheme}
          onBackToLanding={() => setView("landing")}
          onToggleMobileSidebar={() => setMobileSidebarOpen((prev) => !prev)}
          onOpenAiDraft={() => setIsAiDraftOpen(true)}
          activeConversation={activeConversation}
          activeMode={activeMode}
          onModeChange={handleActiveModeChange}
          onTogglePin={() => {
            if (activeConversation) {
              handleUpdateConversation(activeConversation.id, {
                isPinned: !activeConversation.isPinned,
              });
            }
          }}
          onExport={handleExportConversation}
          canExport={Boolean(activeConversation && messages.length > 0)}
        />

        <AiDraftModal
          isOpen={isAiDraftOpen}
          apiBaseUrl={API_BASE_URL}
          authToken={authToken}
          authUsername={authUsername}
          onLoginSuccess={handleLoginSuccess}
          onLogout={handleLogout}
          onConfirmSave={handleConfirmAiDraft}
          onClose={() => setIsAiDraftOpen(false)}
        />

        {errorBanner && (
          <div className="flex items-center justify-between border-b border-[var(--border-color)] bg-[var(--surface-bg)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] sm:px-6">
            <span>Peringatan: {errorBanner}</span>
            <button
              type="button"
              onClick={() => setErrorBanner("")}
              className="ml-4 rounded-md px-2 py-0.5 font-bold hover:bg-[var(--hover-bg)]"
            >
              ×
            </button>
          </div>
        )}

        <main className="flex min-h-0 min-w-0 flex-1 flex-col">
          {displayedMessages.length === 0 ? (
            <WelcomeMessage
              onSelect={handleSend}
              onSend={handleSend}
              activeMode={activeMode}
              onModeChange={handleActiveModeChange}
              onOpenAiDraft={() => setIsAiDraftOpen(true)}
              disabled={isLoading}
              authUsername={authUsername}
            />
          ) : (
            <>
              <div className="chat-scroll min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-8">
                <div className="mx-auto max-w-[780px] space-y-5">
                  {displayedMessages.map((message) => (
                    <ChatMessage key={message.id} message={message} />
                  ))}

                  {isLoading && (
                    <div className="flex items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[11px] font-bold text-white">
                        AI
                      </div>

                      <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--card-bg)] px-4 py-2.5 text-xs text-[var(--text-secondary)]">
                        Nopal-AI sedang berpikir...
                      </div>
                    </div>
                  )}

                  <div ref={bottomRef} />
                </div>
              </div>

              <ChatInput
                variant="docked"
                onSend={handleSend}
                disabled={isLoading}
                activeMode={activeMode}
                onModeChange={handleActiveModeChange}
                onOpenAiDraft={() => setIsAiDraftOpen(true)}
              />
            </>
          )}
        </main>
      </div>
    </div>
  );
}
