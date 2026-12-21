"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  MoreVertical,
  Reply,
  Pencil,
  Trash2,
  Check,
  CheckCheck,
  Loader2,
  ChevronUp,
  Megaphone,
  Users,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { Avatar } from "@/components/ui/Avatar";
import { formatMessageTime } from "@/lib/messaging-permissions";

interface MessageData {
  id: string;
  senderId: string;
  senderRole: string;
  senderName: string;
  senderAvatar?: string;
  content: string;
  messageType: string;
  replyToId?: string;
  replyToPreview?: string;
  isEdited: boolean;
  editedAt?: string;
  deletedAt?: string;
  createdAt: string;
  readBy: Array<{ userId: string; readAt: string }>;
}

interface ConversationInfo {
  id: string;
  type: string;
  title?: string;
  isAnnouncement: boolean;
  members: Array<{
    userId: string;
    displayName: string;
    role: string;
    avatarUrl?: string;
    isAdmin: boolean;
    lastReadAt?: string;
  }>;
  currentMember?: {
    userId: string;
    isAdmin: boolean;
  };
}

interface MessageThreadProps {
  conversationId: string;
  conversation: ConversationInfo | null;
  currentUserId: string;
  onReply: (msg: MessageData) => void;
  sendTrigger: number;
  onMessageSent: () => void;
}

export default function MessageThread({
  conversationId,
  conversation,
  currentUserId,
  onReply,
  sendTrigger,
  onMessageSent,
}: MessageThreadProps) {
  const { activePortal, currentUser } = useDepartment();
  const [messages, setMessages] = useState<MessageData[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const prevScrollHeight = useRef(0);

  const fetchMessages = useCallback(async (cursor?: string, append = false) => {
    try {
      const url = `/api/messages/conversations/${conversationId}/messages${cursor ? `?before=${encodeURIComponent(cursor)}` : ""}`;
      const res = await fetch(url, {
        headers: {
          "x-portal-role": activePortal || "Faculty",
          "x-user-id": currentUserId,
          "x-user-name": currentUser.name,
        },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.success) {
        if (append) {
          setMessages((prev) => [...data.data, ...prev]);
        } else {
          setMessages(data.data);
        }
        setHasMore(data.hasMore);
        setNextCursor(data.nextCursor);
      }
    } catch {
      // Silently fail
    } finally {
      setLoading(false);
      setLoadingOlder(false);
    }
  }, [conversationId, activePortal, currentUserId, currentUser.name]);

  useEffect(() => {
    setLoading(true);
    setMessages([]);
    setNextCursor(null);
    fetchMessages();
  }, [conversationId, fetchMessages]);

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  // Re-fetch on send
  useEffect(() => {
    if (sendTrigger > 0) fetchMessages();
  }, [sendTrigger, fetchMessages]);

  // Poll for new messages every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => fetchMessages(), 5000);
    return () => clearInterval(interval);
  }, [fetchMessages]);

  // Mark as read when thread is visible
  useEffect(() => {
    const markRead = async () => {
      try {
        await fetch(`/api/messages/conversations/${conversationId}/read`, {
          method: "PATCH",
          headers: {
            "x-portal-role": activePortal || "Faculty",
            "x-user-id": currentUserId,
            "x-user-name": currentUser.name,
          },
        });
        onMessageSent(); // Trigger unread count refresh in parent
      } catch {}
    };
    markRead();
  }, [conversationId, messages.length]);

  const loadOlder = async () => {
    if (!nextCursor || loadingOlder) return;
    if (containerRef.current) {
      prevScrollHeight.current = containerRef.current.scrollHeight;
    }
    setLoadingOlder(true);
    await fetchMessages(nextCursor, true);
    // Restore scroll position after loading older
    setTimeout(() => {
      if (containerRef.current) {
        const newScrollHeight = containerRef.current.scrollHeight;
        containerRef.current.scrollTop = newScrollHeight - prevScrollHeight.current;
      }
    }, 50);
  };

  const handleEdit = async (msgId: string) => {
    if (!editContent.trim()) return;
    try {
      const res = await fetch(`/api/messages/${msgId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-portal-role": activePortal || "Faculty",
          "x-user-id": currentUserId,
          "x-user-name": currentUser.name,
        },
        body: JSON.stringify({ content: editContent }),
      });
      const data = await res.json();
      if (data.success) {
        setMessages((prev) =>
          prev.map((m) => (m.id === msgId ? { ...m, content: data.data.content, isEdited: true } : m))
        );
        setEditingId(null);
        setEditContent("");
      }
    } catch {}
  };

  const handleDelete = async (msgId: string) => {
    if (!confirm("Delete this message?")) return;
    try {
      const res = await fetch(`/api/messages/${msgId}`, {
        method: "DELETE",
        headers: {
          "x-portal-role": activePortal || "Faculty",
          "x-user-id": currentUserId,
          "x-user-name": currentUser.name,
        },
      });
      const data = await res.json();
      if (data.success) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === msgId
              ? { ...m, content: "[Message deleted]", deletedAt: new Date().toISOString() }
              : m
          )
        );
      }
    } catch {}
    setMenuOpenId(null);
  };

  const getReadStatus = (msg: MessageData) => {
    const memberCount = conversation?.members.length || 1;
    if (msg.readBy.length === 0) return "sent";
    if (msg.readBy.length >= memberCount - 1) return "read";
    return "delivered";
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex items-center gap-2 text-neutral-400">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-sm">Loading messages...</span>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-1 bg-page" onClick={() => setMenuOpenId(null)}>
      {/* Load Older Button */}
      {hasMore && (
        <div className="flex justify-center mb-4">
          <button
            onClick={loadOlder}
            disabled={loadingOlder}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-neutral-600 bg-surface border border-neutral-200 rounded-[6px] hover:bg-neutral-50 transition-colors disabled:opacity-50"
          >
            {loadingOlder ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <ChevronUp className="w-3 h-3" />
            )}
            Load older messages
          </button>
        </div>
      )}

      {messages.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full py-16 text-center">
          <div className="w-12 h-12 rounded-[10px] bg-neutral-100 border border-neutral-200 flex items-center justify-center mb-3">
            {conversation?.isAnnouncement ? (
              <Megaphone className="w-5 h-5 text-warning" />
            ) : (
              <Users className="w-5 h-5 text-neutral-400" />
            )}
          </div>
          <p className="text-sm font-semibold text-neutral-800 mb-1">No messages yet</p>
          <p className="text-xs text-neutral-500">
            {conversation?.isAnnouncement
              ? "Announcements from administrators will appear here."
              : "Send the first message to start the conversation."}
          </p>
        </div>
      ) : (
        <>
          {messages.map((msg, idx) => {
            const isMine = msg.senderId === currentUserId;
            const isSystem = msg.messageType === "system";
            const isDeleted = !!msg.deletedAt;
            const showAvatar = !isMine && (idx === 0 || messages[idx - 1]?.senderId !== msg.senderId);
            const readStatus = isMine ? getReadStatus(msg) : null;
            const isEditing = editingId === msg.id;
            const menuOpen = menuOpenId === msg.id;
            const canEdit = isMine && !isDeleted && msg.messageType === "text";
            const canDelete = isMine || conversation?.currentMember?.isAdmin;

            // System messages — centered
            if (isSystem) {
              return (
                <div key={msg.id} className="flex justify-center my-3">
                  <span className="text-[11px] text-neutral-500 bg-surface-subtle border border-neutral-200 px-3 py-1 rounded-full">
                    {msg.content}
                  </span>
                </div>
              );
            }

            const isLatestMessage = idx === messages.length - 1;
            return (
              <div
                key={msg.id}
                className={`flex gap-2 group ${isMine ? "flex-row-reverse" : "flex-row"} ${
                  idx > 0 && messages[idx - 1]?.senderId === msg.senderId ? "mt-0.5" : "mt-3"
                } ${isLatestMessage ? "animate-fade-in" : ""}`}
              >
                {/* Avatar (only for others, only on first message in group) */}
                {!isMine && (
                  <div className="w-8 shrink-0">
                    {showAvatar ? (
                      <Avatar
                        src={msg.senderAvatar}
                        name={msg.senderName}
                        size="sm"
                        shape="control"
                        tone="brand"
                      />
                    ) : null}
                  </div>
                )}

                {/* Bubble */}
                <div className={`relative max-w-[70%] ${isMine ? "items-end" : "items-start"} flex flex-col`}>
                  {/* Sender name (only for others, only on first bubble in group) */}
                  {!isMine && showAvatar && (
                    <p className="text-[11px] font-medium text-neutral-500 mb-1 px-1">
                      {msg.senderName}
                    </p>
                  )}

                  {/* Reply preview */}
                  {msg.replyToPreview && (
                    <div className={`text-[11px] px-3 py-1.5 rounded-t-[10px] border-l-2 mb-0.5 ${
                      isMine
                        ? "bg-brand-800 text-white border-brand-500 self-end"
                        : "bg-surface-subtle text-neutral-600 border-neutral-300 self-start"
                    }`}>
                      <Reply className="inline w-3 h-3 mr-1" />
                      {msg.replyToPreview}
                    </div>
                  )}

                  {/* Message bubble */}
                  <div className={`relative px-3.5 py-2 rounded-[10px] text-sm leading-relaxed ${
                    isMine
                      ? "bg-brand-cta text-white rounded-tr-[2px]"
                      : isDeleted
                      ? "bg-surface-subtle border border-neutral-200 text-neutral-400 italic rounded-tl-[2px]"
                      : conversation?.isAnnouncement
                      ? "bg-warning-bg border border-warning-border text-neutral-800 rounded-tl-[2px]"
                      : "bg-surface border border-neutral-200 text-neutral-800 rounded-tl-[2px]"
                  }`}>
                    {isEditing ? (
                      <div className="flex flex-col gap-2">
                        <textarea
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          className="text-sm bg-transparent resize-none outline-none w-full min-w-[200px]"
                          rows={2}
                          autoFocus
                        />
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => { setEditingId(null); setEditContent(""); }}
                            className="text-xs text-brand-100 hover:text-white"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleEdit(msg.id)}
                            className="text-xs bg-surface text-neutral-900 px-2.5 py-0.5 rounded-[6px] font-medium"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p>{msg.content}</p>
                    )}

                    {/* Edited indicator */}
                    {msg.isEdited && !isEditing && (
                      <span className="text-[10px] opacity-65 ml-1">(edited)</span>
                    )}
                  </div>

                  {/* Timestamp + Read status */}
                  <div className={`flex items-center gap-1 mt-0.5 px-1 ${isMine ? "flex-row-reverse" : ""}`}>
                    <span className="text-[11px] text-neutral-400 tabular-nums">
                      {formatMessageTime(msg.createdAt)}
                    </span>
                    {isMine && readStatus && (
                      <span className="text-[10px]">
                        {readStatus === "read" ? (
                          <CheckCheck strokeWidth={1.5} className="w-3.5 h-3.5 text-brand-600" />
                        ) : readStatus === "delivered" ? (
                          <CheckCheck className="w-3.5 h-3.5 text-neutral-400" />
                        ) : (
                          <Check className="w-3.5 h-3.5 text-neutral-300" />
                        )}
                      </span>
                    )}
                  </div>
                </div>

                {/* Action Buttons — always visible on touch, fade in on hover/focus on desktop */}
                {!isDeleted && !isEditing && (
                  <div className={`flex items-center gap-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity duration-150 self-center ${
                    isMine ? "order-first" : "order-last"
                  }`}>
                    <button
                      onClick={(e) => { e.stopPropagation(); onReply(msg); }}
                      className="p-1.5 rounded-[6px] hover:bg-neutral-100 text-neutral-400 hover:text-neutral-700 transition-colors"
                      title="Reply"
                      aria-label="Reply to message"
                    >
                      <Reply className="w-3.5 h-3.5" />
                    </button>
                    {(canEdit || canDelete) && (
                      <div className="relative">
                        <button
                          onClick={(e) => { e.stopPropagation(); setMenuOpenId(menuOpen ? null : msg.id); }}
                          className="p-1.5 rounded-[6px] hover:bg-neutral-100 text-neutral-400 hover:text-neutral-700 transition-colors"
                          title="More"
                          aria-label="Message options"
                        >
                          <MoreVertical className="w-3.5 h-3.5" />
                        </button>
                        {menuOpen && (
                          <div className={`animate-fade-in absolute z-20 top-full mt-1 bg-surface border border-neutral-200 rounded-[10px] shadow-popover py-1 min-w-[128px] ${
                            isMine ? "right-0" : "left-0"
                          }`}>
                            {canEdit && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingId(msg.id);
                                  setEditContent(msg.content);
                                  setMenuOpenId(null);
                                }}
                                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-neutral-700 hover:bg-neutral-50 text-left"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                Edit
                              </button>
                            )}
                            {canDelete && (
                              <button
                                onClick={(e) => { e.stopPropagation(); handleDelete(msg.id); }}
                                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-danger hover:bg-danger-bg text-left"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Delete
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </>
      )}
      <div ref={bottomRef} />
    </div>
  );
}
