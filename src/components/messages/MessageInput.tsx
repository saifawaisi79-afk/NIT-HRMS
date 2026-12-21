"use client";

import React, { useState, useRef, useEffect } from "react";
import { Send, X, Reply, Loader2, Megaphone } from "lucide-react";

interface ReplyTarget {
  id: string;
  senderName: string;
  content: string;
}

interface MessageInputProps {
  conversationId: string;
  currentUserId: string;
  currentUserName: string;
  currentUserAvatar?: string;
  activePortal: string;
  isAnnouncement?: boolean;
  isAdmin?: boolean;
  replyTarget?: ReplyTarget | null;
  onClearReply: () => void;
  onSent: () => void;
  disabled?: boolean;
}

export default function MessageInput({
  conversationId,
  currentUserId,
  currentUserName,
  currentUserAvatar,
  activePortal,
  isAnnouncement = false,
  isAdmin = false,
  replyTarget,
  onClearReply,
  onSent,
  disabled = false,
}: MessageInputProps) {
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [content]);

  // Focus input on reply
  useEffect(() => {
    if (replyTarget) textareaRef.current?.focus();
  }, [replyTarget]);

  const handleSend = async () => {
    const trimmed = content.trim();
    if (!trimmed || sending) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch(`/api/messages/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-portal-role": activePortal,
          "x-user-id": currentUserId,
          "x-user-name": currentUserName,
          "x-user-avatar": currentUserAvatar || "",
        },
        body: JSON.stringify({
          content: trimmed,
          replyToId: replyTarget?.id || null,
          messageType: isAnnouncement ? "announcement" : "text",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to send.");
      } else {
        setContent("");
        onClearReply();
        onSent();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Announcements: only admins can send
  const isBlocked = isAnnouncement && !isAdmin;
  const isDisabled = disabled || isBlocked || sending;

  return (
    <div className="border-t border-neutral-200 bg-surface px-4 py-3">
      {/* Reply Preview */}
      {replyTarget && (
        <div className="flex items-center gap-2 mb-2 px-3 py-2 bg-surface-subtle rounded-[6px] border-l-[3px] border-brand-600">
          <Reply className="w-3.5 h-3.5 text-brand-600 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-semibold text-brand-700">{replyTarget.senderName}</p>
            <p className="text-[11px] text-neutral-500 truncate">{replyTarget.content}</p>
          </div>
          <button
            onClick={onClearReply}
            className="p-1 text-neutral-400 hover:text-neutral-700 rounded-[6px] shrink-0 transition-colors"
            aria-label="Clear reply"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Error */}
      {error && (
        <div role="alert" className="mb-2 text-xs text-danger bg-danger-bg border border-danger-border px-3 py-1.5 rounded-[6px] motion-shake">
          {error}
        </div>
      )}

      {/* Announcement block message */}
      {isBlocked ? (
        <div className="flex items-center gap-2 px-4 py-3 bg-warning-bg border border-warning-border rounded-[6px] text-xs text-warning font-medium">
          <Megaphone className="w-4 h-4 shrink-0" />
          <span>Only administrators can post in announcement channels.</span>
        </div>
      ) : (
        <div className={`flex items-end gap-2 bg-surface-subtle rounded-[10px] border transition-colors duration-150 ${
          disabled ? "border-neutral-100 opacity-60" : "border-neutral-200 focus-within:border-brand-600 focus-within:shadow-[var(--focus-ring)] focus-within:bg-surface"
        }`}>
          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isAnnouncement
                ? "Write an announcement..."
                : "Type a message... (Enter to send, Shift+Enter for newline)"
            }
            disabled={isDisabled}
            rows={1}
            className="flex-1 px-4 py-3 text-sm text-neutral-900 bg-transparent resize-none focus:outline-none placeholder:text-neutral-400 min-h-[44px] max-h-[120px] leading-relaxed disabled:cursor-not-allowed"
          />

          {/* Send Button */}
          <button
            onClick={handleSend}
            disabled={isDisabled || !content.trim()}
            className={`m-1.5 p-2 rounded-[6px] transition-all duration-150 active:scale-95 ${
              content.trim() && !isDisabled
                ? "bg-brand-600 text-white hover:bg-brand-700"
                : "bg-neutral-200 text-neutral-400 cursor-not-allowed"
            }`}
            title="Send (Enter)"
            aria-label="Send message"
          >
            {sending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>
      )}

      {!isBlocked && (
        <p className="text-[11px] text-neutral-400 mt-1.5 px-1">
          Press Enter to send · Shift+Enter for new line
        </p>
      )}
    </div>
  );
}
