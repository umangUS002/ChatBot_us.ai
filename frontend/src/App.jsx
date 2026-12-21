import { useState, useRef, useEffect } from "react";
import MarkdownMessage from "./components/MarkdownMessage";

const SUGGESTIONS = [
  "Explain LangGraph in simple terms",
  "How does SSE streaming work?",
  "Give me 3 creative app ideas",
  "Write a quick Python tip",
];

const PARTICLES = [
  { left: "8%", size: 3, duration: "14s", delay: "0s", color: "bg-indigo-400/70" },
  { left: "18%", size: 2, duration: "19s", delay: "-4s", color: "bg-cyan-300/70" },
  { left: "29%", size: 4, duration: "16s", delay: "-9s", color: "bg-violet-400/60" },
  { left: "41%", size: 2, duration: "21s", delay: "-2s", color: "bg-sky-300/70" },
  { left: "53%", size: 3, duration: "17s", delay: "-11s", color: "bg-fuchsia-400/60" },
  { left: "64%", size: 2, duration: "23s", delay: "-6s", color: "bg-cyan-400/70" },
  { left: "75%", size: 3, duration: "15s", delay: "-13s", color: "bg-indigo-300/70" },
  { left: "86%", size: 4, duration: "20s", delay: "-5s", color: "bg-violet-300/60" },
  { left: "93%", size: 2, duration: "18s", delay: "-8s", color: "bg-sky-400/70" },
];

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [threadId, setThreadId] = useState(() => crypto.randomUUID());
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e, overrideText) => {
    if (e) e.preventDefault();
    const userText = (overrideText ?? input).trim();
    if (!userText || loading) return;

    setInput("");
    setLoading(true);

    setMessages((prev) => [
      ...prev,
      { role: "user", content: userText },
      { role: "assistant", content: "" },
    ]);

    try {
      const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

      const response = await fetch(`${API_URL}/chat/stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText, thread_id: threadId }),
      });

      if (!response.ok || !response.body) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop();

        for (const event of events) {
          if (event.startsWith("data: ")) {
            const payload = event.slice(6);
            let token = payload;
            try {
              const parsed = JSON.parse(payload);
              if (typeof parsed.token === "string") {
                token = parsed.token;
              }
            } catch {
              // fallback for plain text chunks
            }
            setMessages((prev) => {
              const updated = [...prev];
              const last = updated[updated.length - 1];
              updated[updated.length - 1] = {
                ...last,
                content: last.content + token,
              };
              return updated;
            });
          }
        }
      }
    } catch (err) {
      console.error("Stream error:", err);
      setMessages((prev) => {
        const updated = [...prev];
        const last = updated[updated.length - 1];
        if (last && last.role === "assistant" && !last.content) {
          updated[updated.length - 1] = {
            ...last,
            content: "Sorry, something went wrong while connecting to the server.",
            isError: true,
          };
        }
        return updated;
      });
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const startNewChat = () => {
    if (loading) return;
    setMessages([]);
    setThreadId(crypto.randomUUID());
    inputRef.current?.focus();
  };

  return (
    <div className="relative flex items-center justify-center h-screen w-screen overflow-hidden p-3 sm:p-6">
      {/* Animated Background Layer */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#05060c]">
        {/* Drifting Aurora Orbs */}
        <div
          className="aurora-orb-1 absolute -top-[18%] -left-[10%] h-[52vw] w-[52vw] min-h-[380px] min-w-[380px] rounded-full blur-[110px] opacity-45"
          style={{
            background:
              "radial-gradient(circle, rgba(99,102,241,0.85) 0%, rgba(79,70,229,0.28) 45%, transparent 72%)",
          }}
        />
        <div
          className="aurora-orb-2 absolute -bottom-[20%] -right-[10%] h-[56vw] w-[56vw] min-h-[420px] min-w-[420px] rounded-full blur-[120px] opacity-40"
          style={{
            background:
              "radial-gradient(circle, rgba(6,182,212,0.8) 0%, rgba(14,165,233,0.24) 45%, transparent 72%)",
          }}
        />
        <div
          className="aurora-orb-3 absolute top-[22%] right-[18%] h-[38vw] w-[38vw] min-h-[300px] min-w-[300px] rounded-full blur-[120px] opacity-30"
          style={{
            background:
              "radial-gradient(circle, rgba(168,85,247,0.85) 0%, rgba(236,72,153,0.2) 50%, transparent 75%)",
          }}
        />

        {/* Animated Grid Overlay */}
        <div className="bg-grid-animated absolute inset-0" />

        {/* Subtle Rising Particles */}
        {PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className={`floating-particle ${p.color}`}
            style={{
              left: p.left,
              width: `${p.size}px`,
              height: `${p.size}px`,
              animationDuration: p.duration,
              animationDelay: p.delay,
              boxShadow: "0 0 10px currentColor",
            }}
          />
        ))}
      </div>

      {/* Floating Chat Window Wrapper (with soft ambient glow ring) */}
      <div className="animate-window-enter relative z-10 w-full max-w-3xl h-[88vh] max-h-[820px]">
        <div className="animate-border-glow pointer-events-none absolute -inset-[1px] rounded-[26px] bg-gradient-to-br from-indigo-500/45 via-cyan-400/20 to-fuchsia-500/40 blur-[10px]" />

        <div className="relative flex flex-col h-full w-full rounded-3xl border border-white/12 bg-zinc-950/70 backdrop-blur-2xl shadow-[0_24px_80px_-12px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.08)] overflow-hidden">
          {/* Header */}
          <header className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-white/[0.08] bg-white/[0.02]">
            <div className="flex items-center gap-3">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 shadow-[0_0_20px_rgba(99,102,241,0.45)]">
                <svg
                  className="h-4.5 w-4.5 text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z" />
                </svg>
              </div>
              <div>
                <h1 className="text-[15px] sm:text-base font-semibold tracking-tight text-white">
                  us.ai
                </h1>
                <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                  </span>
                  <span>{loading ? "Streaming response..." : "Ready to chat"}</span>
                </div>
              </div>
            </div>

            <button
              onClick={startNewChat}
              disabled={loading}
              className="group flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 hover:border-white/20 text-zinc-200 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
            >
              <svg
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-90"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
              New Chat
            </button>
          </header>

          {/* Messages */}
          <main className="custom-scrollbar flex-1 overflow-y-auto px-4 sm:px-6 py-6">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center px-4">
                <div className="animate-float-slow mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/25 via-violet-500/20 to-cyan-400/25 border border-white/15 shadow-[0_0_40px_rgba(99,102,241,0.3)]">
                  <svg
                    className="h-8 w-8 text-indigo-300"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                </div>

                <h2 className="text-xl sm:text-2xl font-semibold tracking-tight bg-gradient-to-r from-white via-zinc-100 to-indigo-200 bg-clip-text text-transparent">
                  How can I help you today?
                </h2>

                <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-lg">
                  {SUGGESTIONS.map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => sendMessage(null, prompt)}
                      className="text-left px-4 py-3 rounded-2xl text-xs sm:text-sm text-zinc-300 bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] hover:border-indigo-400/40 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_-8px_rgba(99,102,241,0.35)] cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((msg, i) => {
                  const isUser = msg.role === "user";
                  const isStreamingLast =
                    loading && !isUser && i === messages.length - 1;

                  return (
                    <div
                      key={i}
                      className={`animate-msg-enter flex items-end gap-2.5 ${
                        isUser ? "justify-end" : "justify-start"
                      }`}
                    >
                      {!isUser && (
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500/80 to-cyan-500/80 border border-white/15 shadow-sm mb-0.5">
                          <svg
                            className="h-3.5 w-3.5 text-white"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z" />
                          </svg>
                        </div>
                      )}

                      <div
                        className={`max-w-[82%] px-4 py-2.5 text-sm sm:text-[15px] leading-relaxed shadow-md ${
                          isUser
                            ? "whitespace-pre-wrap rounded-2xl rounded-br-sm bg-gradient-to-br from-indigo-500 via-blue-600 to-cyan-600 text-white shadow-indigo-950/50 border border-white/15"
                            : msg.isError
                              ? "rounded-2xl rounded-bl-sm bg-red-500/10 text-red-200 border border-red-400/30"
                              : "rounded-2xl rounded-bl-sm bg-white/[0.06] text-zinc-100 border border-white/10 backdrop-blur-md"
                        }`}
                      >
                        {msg.content ? (
                          isUser || msg.isError ? (
                            msg.content
                          ) : (
                            <MarkdownMessage
                              content={msg.content}
                              isStreaming={isStreamingLast}
                            />
                          )
                        ) : (
                          <div className="flex items-center gap-1.5 py-1 px-0.5">
                            <span className="typing-dot h-1.5 w-1.5 rounded-full bg-indigo-400" />
                            <span className="typing-dot h-1.5 w-1.5 rounded-full bg-violet-400" />
                            <span className="typing-dot h-1.5 w-1.5 rounded-full bg-cyan-400" />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>
            )}
          </main>

          {/* Input Bar */}
          <footer className="border-t border-white/[0.08] bg-white/[0.02] p-3.5 sm:p-4">
            <form
              onSubmit={sendMessage}
              className="flex items-center gap-2 rounded-2xl border border-white/12 bg-zinc-900/75 p-1.5 pl-4 backdrop-blur-xl transition-all duration-200 focus-within:border-indigo-400/60 focus-within:shadow-[0_0_28px_-4px_rgba(99,102,241,0.45)]"
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
                autoFocus
                className="flex-1 bg-transparent py-2 text-sm sm:text-[15px] text-zinc-100 placeholder-zinc-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-500 text-white shadow-[0_4px_16px_rgba(99,102,241,0.4)] transition-all duration-200 hover:scale-105 hover:brightness-110 active:scale-95 disabled:opacity-40 disabled:hover:scale-100 disabled:cursor-not-allowed cursor-pointer"
              >
                {loading ? (
                  <svg
                    className="h-4 w-4 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="3"
                    />
                    <path
                      className="opacity-90"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    />
                  </svg>
                ) : (
                  <svg
                    className="h-4 w-4 translate-x-[0.5px]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M22 2L11 13" />
                    <path d="M22 2l-7 20-4-9-9-4 20-7z" />
                  </svg>
                )}
              </button>
            </form>
          </footer>
        </div>
      </div>
    </div>
  );
}
