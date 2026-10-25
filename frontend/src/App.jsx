
import { useEffect, useRef, useState } from "react";
import ChatHeader from "./components/ChatHeader";
import ChatHistory from "./components/ChatHistory";
import WelcomeMessage from "./components/WelcomeMessage";
import ChatMessage from "./components/ChatMessage";
import ChatInput from "./components/ChatInput";

const createId = () => crypto.randomUUID();

const createConversation = () => ({
  id: createId(),
  title: "Percakapan baru",
  messages: [],
  createdAt: new Date().toISOString(),
});

function getDemoAnswer(question) {
  const text = question.toLowerCase();

  if (text.includes("roblox") || text.includes("luau")) {
    return "Untuk membuat game Roblox, kamu bisa menggunakan Roblox Studio dan bahasa scripting Luau.\n\nMulailah dari langkah berikut:\n\n1. Tentukan konsep game dan gameplay utamanya.\n2. Buat map menggunakan Parts dan Terrain.\n3. Tambahkan script Luau untuk mengatur mekanik game.\n4. Uji permainan menggunakan Play Test.\n5. Perbaiki bug sebelum memublikasikan game.\n\nKamu juga bisa mulai dari proyek sederhana seperti Obby, simulator, atau tycoon.";
  }

  if (text.includes("unity") || text.includes("c#")) {
    return "Unity cocok untuk membuat game 2D maupun 3D menggunakan C#.\n\nLangkah awal yang disarankan:\n\n1. Instal Unity Hub dan Unity Editor.\n2. Buat proyek 2D atau 3D.\n3. Pelajari Scene, GameObject, Component, dan Prefab.\n4. Buat script C# untuk mengatur pergerakan karakter.\n5. Uji gameplay dan bangun versi game yang bisa dimainkan.\n\nMulailah dengan prototipe kecil sebelum membuat sistem yang kompleks.";
  }

  if (text.includes("godot") || text.includes("gdscript")) {
    return "Godot adalah game engine yang cocok untuk pemula maupun pengembang berpengalaman.\n\nKamu bisa mulai dengan mempelajari Scene, Node, GDScript, sistem input, collision, dan signal. Cobalah membuat game platformer 2D sederhana untuk memahami dasar-dasarnya.";
  }

  if (text.includes("ide game") || text.includes("ide untuk game")) {
    return "Berikut tiga ide game yang bisa kamu kembangkan:\n\n1. Dungeon Escape — pemain mencari jalan keluar sambil menghindari jebakan.\n2. Island Builder — pemain mengumpulkan sumber daya dan membangun pulau.\n3. Delivery Rush — pemain menyelesaikan misi pengantaran dengan batas waktu.\n\nUntuk memilih ide, pertimbangkan tingkat kesulitan, target pemain, mekanik utama, dan waktu pengerjaan. Mulailah dengan MVP yang memiliki satu gameplay inti.";
  }

  if (text.includes("game") || text.includes("gameplay")) {
    return `Mari kita rancang game kamu!\n\nPertanyaan: "${question}"\n\nUntuk mengembangkan ide tersebut, tentukan:\n\n1. Genre dan target pemain.\n2. Core gameplay atau aktivitas utama pemain.\n3. Mekanik, kontrol, dan sistem progres.\n4. Game engine serta teknologi yang digunakan.\n5. MVP yang bisa diuji sebelum menambah fitur.\n\nNopal-AI saat ini masih menggunakan jawaban demonstrasi. Setelah backend AI terhubung, kamu bisa memperoleh saran yang lebih spesifik berdasarkan kebutuhan proyekmu.`;
  }

  return `Mari kita bahas kebutuhan pengembangan game kamu!\n\nPertanyaan: "${question}"\n\nNopal-AI dirancang untuk membantu proses pengembangan game, mulai dari brainstorming ide, desain gameplay, pemilihan game engine, scripting, hingga debugging.\n\nJawaban saat ini masih berupa simulasi. Hubungkan backend AI agar pertanyaanmu bisa diproses oleh model AI sungguhan.`;
}

export default function App() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem("nopal-ai-theme") || "dark"
  );

  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const bottomRef = useRef(null);
  const requestIdRef = useRef(null);

  const activeConversation = conversations.find(
    (conversation) => conversation.id === activeConversationId
  );

  const messages = activeConversation?.messages ?? [];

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
  }, [messages, isLoading]);

  useEffect(() => {
    return () => {
      if (requestIdRef.current !== null) {
        window.clearTimeout(requestIdRef.current);
      }
    };
  }, []);

  function handleNewChat() {
    if (requestIdRef.current !== null) {
      window.clearTimeout(requestIdRef.current);
      requestIdRef.current = null;
    }

    setIsLoading(false);

    const conversation = createConversation();

    setConversations((previous) => [conversation, ...previous]);
    setActiveConversationId(conversation.id);
  }

  function handleSelectConversation(id) {
    if (requestIdRef.current !== null) {
      window.clearTimeout(requestIdRef.current);
      requestIdRef.current = null;
    }

    setIsLoading(false);
    setActiveConversationId(id);
  }

  function handleSend(question) {
    const content = question.trim();

    if (!content || isLoading) return;

    let conversation = activeConversation;

    if (!conversation) {
      conversation = createConversation();
      setConversations((previous) => [conversation, ...previous]);
      setActiveConversationId(conversation.id);
    }

    const conversationId = conversation.id;

    const userMessage = {
      id: createId(),
      role: "user",
      content,
      createdAt: new Date().toISOString(),
    };

    const title =
      conversation.messages.length === 0
        ? content.length > 38
          ? `${content.slice(0, 38)}…`
          : content
        : conversation.title;

    setConversations((previous) =>
      previous.map((item) =>
        item.id === conversationId
          ? {
              ...item,
              title,
              messages: [...item.messages, userMessage],
            }
          : item
      )
    );

    setIsLoading(true);

    requestIdRef.current = window.setTimeout(() => {
      const assistantMessage = {
        id: createId(),
        role: "assistant",
        content: getDemoAnswer(content),
        createdAt: new Date().toISOString(),
      };

      setConversations((previous) =>
        previous.map((item) =>
          item.id === conversationId
            ? {
                ...item,
                messages: [...item.messages, assistantMessage],
              }
            : item
        )
      );

      requestIdRef.current = null;
      setIsLoading(false);
    }, 700);
  }

  return (
    <div className="app-shell flex h-dvh min-h-[560px] flex-col overflow-hidden bg-[var(--page-bg)] text-[var(--text-primary)] transition-colors duration-200">
      <ChatHeader theme={theme} onThemeChange={setTheme} />

      <div className="flex min-h-0 flex-1">
        <div className="hidden min-h-0 shrink-0 md:flex">
          <ChatHistory
            conversations={conversations}
            activeConversationId={activeConversationId}
            onNewChat={handleNewChat}
            onSelectConversation={handleSelectConversation}
          />
        </div>

        <main className="flex min-h-0 min-w-0 flex-1 flex-col">
          {messages.length === 0 ? (
            <WelcomeMessage onSelect={handleSend} />
          ) : (
            <div className="chat-scroll min-h-0 flex-1 overflow-y-auto px-4 py-8 sm:px-8">
              <div className="mx-auto max-w-4xl space-y-7">
                {messages.map((message) => (
                  <ChatMessage key={message.id} message={message} />
                ))}

                {isLoading && (
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-xl text-white">
                      ✦
                    </div>

                    <div className="flex items-center gap-1 rounded-2xl border border-[var(--border-color)] bg-[var(--card-bg)] px-5 py-4">
                      {[0, 1, 2].map((dot) => (
                        <span
                          key={dot}
                          className="h-2 w-2 animate-bounce rounded-full bg-blue-500"
                          style={{ animationDelay: `${dot * 150}ms` }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                <div ref={bottomRef} />
              </div>
            </div>
          )}

          <ChatInput onSend={handleSend} disabled={isLoading} />
        </main>
      </div>
    </div>
  );
}
