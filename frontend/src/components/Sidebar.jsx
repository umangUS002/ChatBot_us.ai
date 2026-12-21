import { useState, useRef, useEffect } from "react";

function formatRelativeTime(timestamp) {
  const diffSec = Math.floor((Date.now() - timestamp) / 1000);
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay === 1) return "Yesterday";
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function ChatRow({
  chat,
  isActive,
  onSelect,
  onTogglePin,
  onRename,
  onDelete,
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(chat.title);
  const inputRef = useRef(null);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const startEditing = (e) => {
    e.stopPropagation();
    setDraft(chat.title);
    setEditing(true);
  };

  const commitRename = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== chat.title) {
      onRename(chat.id, trimmed);
    }
    setEditing(false);
  };

  const cancelRename = () => {
    setDraft(chat.title);
    setEditing(false);
  };

  return (
    <div
      className={`group relative flex items-center gap-2 px-2.5 py-2 rounded-xl transition-all duration-150 ${
        editing ? "" : "cursor-pointer"
      } ${
        isActive
          ? "bg-white/[0.1] text-white border border-white/12 shadow-sm"
          : "text-zinc-300 hover:bg-white/[0.06] border border-transparent"
      }`}
      onClick={() => {
        if (!editing) onSelect(chat.id);
      }}
    >
      {isActive && (
        <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-gradient-to-b from-indigo-400 to-cyan-400" />
      )}

      {/* Chat / Pin Indicator Icon */}
      {chat.pinned ? (
        <svg
          className="h-3.5 w-3.5 shrink-0 text-cyan-300"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-label="Pinned"
        >
          <path d="M16 3a1 1 0 0 1 .7.3l4 4a1 1 0 0 1-.3 1.6l-3.4 1.4-3.7 3.7.7 3.8a1 1 0 0 1-1.7.9L9 15.4l-5.3 5.3a1 1 0 0 1-1.4-1.4L7.6 14l-3.3-3.3a1 1 0 0 1 .9-1.7l3.8.7 3.7-3.7 1.4-3.4A1 1 0 0 1 16 3z" />
        </svg>
      ) : (
        <svg
          className={`h-4 w-4 shrink-0 ${
            isActive ? "text-indigo-300" : "text-zinc-500 group-hover:text-zinc-300"
          }`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      )}

      {/* Title or Inline Rename Input */}
      <div className="min-w-0 flex-1">
        {editing ? (
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commitRename();
              } else if (e.key === "Escape") {
                e.preventDefault();
                cancelRename();
              }
            }}
            maxLength={80}
            className="w-full rounded-md bg-zinc-900/90 border border-indigo-400/60 px-1.5 py-0.5 text-[13px] font-medium text-white focus:outline-none"
          />
        ) : (
          <>
            <p className="truncate text-[13px] font-medium leading-snug">
              {chat.title}
            </p>
            <p className="text-[10px] text-zinc-500 leading-tight mt-0.5">
              {formatRelativeTime(chat.updatedAt)}
            </p>
          </>
        )}
      </div>

      {/* Action Buttons: Pin, Rename, Delete */}
      {!editing && (
        <div
          className={`flex items-center gap-0.5 shrink-0 transition-opacity ${
            isActive
              ? "opacity-90"
              : "opacity-0 group-hover:opacity-100 focus-within:opacity-100"
          }`}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onTogglePin(chat.id);
            }}
            title={chat.pinned ? "Unpin chat" : "Pin to top"}
            aria-label={chat.pinned ? "Unpin chat" : "Pin to top"}
            className={`flex h-6 w-6 items-center justify-center rounded-md transition cursor-pointer ${
              chat.pinned
                ? "text-cyan-300 hover:bg-cyan-500/15"
                : "text-zinc-500 hover:text-cyan-300 hover:bg-white/[0.1]"
            }`}
          >
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill={chat.pinned ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 17v5" />
              <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6a1 1 0 0 1 1-1h.5a1 1 0 0 0 0-2h-9a1 1 0 0 0 0 2H8a1 1 0 0 1 1 1z" />
            </svg>
          </button>

          <button
            type="button"
            onClick={startEditing}
            title="Rename chat"
            aria-label="Rename chat"
            className="flex h-6 w-6 items-center justify-center rounded-md text-zinc-500 hover:text-indigo-300 hover:bg-white/[0.1] transition cursor-pointer"
          >
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(chat.id);
            }}
            title="Delete chat"
            aria-label="Delete chat"
            className="flex h-6 w-6 items-center justify-center rounded-md text-zinc-500 hover:text-red-300 hover:bg-red-500/15 transition cursor-pointer"
          >
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 6h18" />
              <path d="M8 6V4h8v2" />
              <path d="M19 6l-1 14H6L5 6" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}

function SidebarContent({
  chats,
  activeChatId,
  loading,
  onSelectChat,
  onNewChat,
  onTogglePin,
  onRenameChat,
  onDeleteChat,
  onClose,
}) {
  const pinnedChats = chats.filter((c) => c.pinned);
  const recentChats = chats.filter((c) => !c.pinned);

  return (
    <div className="flex flex-col h-full w-64 select-none">
      {/* Sidebar Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-white/[0.08]">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 shadow-[0_0_16px_rgba(99,102,241,0.4)]">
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
          <span className="text-sm font-semibold tracking-tight text-white">
            Chats
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          title="Collapse sidebar"
          aria-label="Collapse sidebar"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.08] transition cursor-pointer"
        >
          <svg
            className="h-4.5 w-4.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="3" width="18" height="18" rx="3" />
            <path d="M9 3v18" />
            <path d="M15 9l-3 3 3 3" />
          </svg>
        </button>
      </div>

      {/* New Chat Button */}
      <div className="px-3 pt-3 pb-2">
        <button
          type="button"
          onClick={onNewChat}
          disabled={loading}
          className="group flex w-full items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-indigo-500/20 via-violet-500/15 to-cyan-500/20 hover:from-indigo-500/35 hover:via-violet-500/25 hover:to-cyan-500/35 border border-white/12 hover:border-indigo-400/40 shadow-[0_4px_16px_-6px_rgba(99,102,241,0.35)] disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
        >
          <svg
            className="h-4 w-4 text-indigo-300 transition-transform duration-300 group-hover:rotate-90"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          <span>New Chat</span>
        </button>
      </div>

      {/* Chat List */}
      <div className="custom-scrollbar flex-1 overflow-y-auto px-2.5 py-1.5 space-y-3">
        {chats.length === 0 ? (
          <div className="px-3 py-8 text-center">
            <p className="text-xs text-zinc-500 leading-relaxed">
              No conversations yet. Start a message to save it here.
            </p>
          </div>
        ) : (
          <>
            {pinnedChats.length > 0 && (
              <div className="space-y-1">
                <p className="px-2.5 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300/80">
                  Pinned
                </p>
                {pinnedChats.map((chat) => (
                  <ChatRow
                    key={chat.id}
                    chat={chat}
                    isActive={chat.id === activeChatId}
                    onSelect={onSelectChat}
                    onTogglePin={onTogglePin}
                    onRename={onRenameChat}
                    onDelete={onDeleteChat}
                  />
                ))}
              </div>
            )}

            {recentChats.length > 0 && (
              <div className="space-y-1">
                {pinnedChats.length > 0 && (
                  <p className="px-2.5 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    Recent
                  </p>
                )}
                {recentChats.map((chat) => (
                  <ChatRow
                    key={chat.id}
                    chat={chat}
                    isActive={chat.id === activeChatId}
                    onSelect={onSelectChat}
                    onTogglePin={onTogglePin}
                    onRename={onRenameChat}
                    onDelete={onDeleteChat}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-zinc-500">
        <span>
          {chats.length} {chats.length === 1 ? "chat" : "chats"}
        </span>
        <span className="text-zinc-600">Saved locally</span>
      </div>
    </div>
  );
}

export default function Sidebar({
  chats,
  activeChatId,
  loading,
  desktopOpen,
  mobileOpen,
  onSelectChat,
  onNewChat,
  onTogglePin,
  onRenameChat,
  onDeleteChat,
  onCloseDesktop,
  onCloseMobile,
}) {
  return (
    <>
      {/* Desktop Collapsible Docked Sidebar */}
      <aside
        className={`hidden md:block shrink-0 h-full overflow-hidden border-r bg-black/25 backdrop-blur-xl transition-all duration-300 ease-out ${
          desktopOpen
            ? "w-64 opacity-100 border-white/[0.08]"
            : "w-0 opacity-0 border-transparent pointer-events-none"
        }`}
      >
        <SidebarContent
          chats={chats}
          activeChatId={activeChatId}
          loading={loading}
          onSelectChat={onSelectChat}
          onNewChat={onNewChat}
          onTogglePin={onTogglePin}
          onRenameChat={onRenameChat}
          onDeleteChat={onDeleteChat}
          onClose={onCloseDesktop}
        />
      </aside>

      {/* Mobile Slide-Over Drawer */}
      <div
        className={`md:hidden absolute inset-0 z-30 transition-opacity duration-300 ${
          mobileOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/55 backdrop-blur-sm"
          onClick={onCloseMobile}
        />

        {/* Drawer Panel */}
        <aside
          className={`relative h-full w-64 max-w-[82%] bg-zinc-950/92 backdrop-blur-2xl border-r border-white/12 shadow-2xl transition-transform duration-300 ease-out ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <SidebarContent
            chats={chats}
            activeChatId={activeChatId}
            loading={loading}
            onSelectChat={(id) => {
              onSelectChat(id);
              onCloseMobile();
            }}
            onNewChat={() => {
              onNewChat();
              onCloseMobile();
            }}
            onTogglePin={onTogglePin}
            onRenameChat={onRenameChat}
            onDeleteChat={onDeleteChat}
            onClose={onCloseMobile}
          />
        </aside>
      </div>
    </>
  );
}
