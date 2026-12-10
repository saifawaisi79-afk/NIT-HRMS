"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Search, Plus, MessageSquare, Users, Megaphone, Filter, Check } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { useDepartment } from "@/context/DepartmentContext";
import { formatMessageTime, getInitials, getRoleBadgeClass } from "@/lib/messaging-permissions";

interface ConversationPreview {
  id: string;
  type: string;
  title?: string;
  isAnnouncement: boolean;
  lastMessageAt?: string;
  lastMessagePreview?: string;
  unreadCount: number;
  otherMembers: Array<{
    userId: string;
    displayName: string;
    avatarUrl?: string;
    role: string;
  }>;
  allMembers: Array<{
    userId: string;
    displayName: string;
    role: string;
  }>;
  lastMessage?: {
    content: string;
    senderName: string;
    createdAt: string;
    messageType: string;
  };
}

interface ConversationListProps {
  selectedId: string | null;
  onSelect: (id: string) => void;
  onNewConversation: () => void;
  refreshTrigger: number;
}

export default function ConversationList({
  selectedId,
  onSelect,
  onNewConversation,
  refreshTrigger,
}: ConversationListProps) {
  const { activePortal, currentUser } = useDepartment();
  const [conversations, setConversations] = useState<ConversationPreview[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "unread" | "direct" | "group">("all");

  const userId = buildUserId(activePortal || "Faculty", currentUser.name);

  function buildUserId(role: string, name: string): string {
    const roleKey = role.toLowerCase();
    const nameKey = name.toLowerCase().replace(/\s+/g, "-");
    // Use consistent IDs matching the demo data
    if (role === "Student") return "student-1NT23CS042";
    if (role === "Faculty") return "faculty-CSE-FAC-001";
    if (role === "HOD") return "hod-HOD-CSE-001";
    if (role === "Administration") return "administration-ADMIN-001";
    if (role === "IT") return "it-IT-001";
    return `${roleKey}-${nameKey}`;
  }

  const fetchConversations = useCallback(async () => {
    try {
      const res = await fetch("/api/messages/conversations", {
        headers: {
          "x-portal-role": activePortal || "Faculty",
          "x-user-id": userId,
          "x-user-name": currentUser.name,
        },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.success) setConversations(data.data);
    } catch {
      // Silently fail on poll
    } finally {
      setLoading(false);
    }
  }, [activePortal, userId, currentUser.name]);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations, refreshTrigger]);

  // Poll every 5 seconds
  useEffect(() => {
    const interval = setInterval(fetchConversations, 5000);
    return () => clearInterval(interval);
  }, [fetchConversations]);

  const filtered = conversations.filter((c) => {
    const name = getConvName(c);
    const matchesSearch =
      !search ||
      name.toLowerCase().includes(search.toLowerCase()) ||
      c.lastMessagePreview?.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" ||
      (filter === "unread" && c.unreadCount > 0) ||
      (filter === "direct" && c.type === "direct") ||
      (filter === "group" && (c.type === "group" || c.type === "announcement"));

    return matchesSearch && matchesFilter;
  });

  function getConvName(conv: ConversationPreview): string {
    if (conv.title) return conv.title;
    if (conv.type === "direct") {
      const other = conv.otherMembers[0];
      return other?.displayName || "Unknown";
    }
    return conv.allMembers.map((m) => m.displayName).join(", ");
  }

  function getConvAvatar(conv: ConversationPreview) {
    if (conv.type === "direct") {
      const other = conv.otherMembers[0];
      return { url: other?.avatarUrl, name: other?.displayName || "?" };
    }
    return { url: null, name: conv.title || "Group" };
  }

  function getConvRole(conv: ConversationPreview): string {
    if (conv.type === "direct") return conv.otherMembers[0]?.role || "";
    return "";
  }

  return (
    <div className="flex flex-col h-full bg-surface border-r border-neutral-200">
      {/* Header */}
      <div className="p-4 border-b border-neutral-100">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-neutral-900 text-sm tracking-[-0.01em]">Messages</h2>
          <button
            onClick={onNewConversation}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-brand-600 text-white rounded-[6px] text-xs font-medium hover:bg-brand-700 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/30"
            title="New Conversation"
          >
            <Plus className="w-3.5 h-3.5" />
            New
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-400" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-surface-subtle border border-neutral-200 rounded-[6px] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 placeholder:text-neutral-400 transition-colors duration-150"
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1">
          {(["all", "unread", "direct", "group"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-1 py-1 text-[11px] font-medium rounded-[6px] capitalize transition-colors duration-150 border ${
                filter === f
                  ? "bg-brand-50 text-brand-700 border-brand-200"
                  : "border-transparent text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-[6px] skeleton-shimmer shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 skeleton-shimmer rounded-[6px] w-3/4" />
                  <div className="h-2.5 skeleton-shimmer rounded-[6px] w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-12 px-4 text-center">
            <div className="w-12 h-12 rounded-[10px] bg-neutral-100 border border-neutral-200 flex items-center justify-center mb-3">
              <MessageSquare className="w-5 h-5 text-neutral-400" />
            </div>
            <p className="text-sm font-semibold text-neutral-800 mb-1">
              {search ? "No results found" : "No conversations yet"}
            </p>
            <p className="text-xs text-neutral-500 leading-relaxed">
              {search
                ? "Try a different search term."
                : "Click \"New\" to start a conversation with an authorized user."}
            </p>
          </div>
        ) : (
          <div className="py-1 divide-y divide-neutral-100">
            {filtered.map((conv) => {
              const { url, name } = getConvAvatar(conv);
              const convRole = getConvRole(conv);
              const isSelected = conv.id === selectedId;
              const isGroup = conv.type === "group" || conv.type === "announcement";
              const memberCount = conv.allMembers.length;

              return (
                <button
                  key={conv.id}
                  onClick={() => onSelect(conv.id)}
                  className={`w-full flex items-start gap-3 px-4 py-3 text-left transition-colors duration-150 group border-l-2 ${
                    isSelected
                      ? "bg-brand-50/70 border-l-brand-600 text-neutral-900"
                      : "border-l-transparent hover:bg-neutral-50"
                  }`}
                >
                  {/* Avatar */}
                  <div className="relative shrink-0">
                    {conv.isAnnouncement || isGroup ? (
                      <div className={`w-10 h-10 rounded-[6px] flex items-center justify-center border ${
                        conv.isAnnouncement
                          ? "bg-warning-bg text-warning border-warning-border"
                          : "bg-brand-50 text-brand-700 border-brand-200"
                      }`}>
                        {conv.isAnnouncement ? (
                          <Megaphone className="w-4 h-4" />
                        ) : (
                          <Users className="w-4 h-4" />
                        )}
                      </div>
                    ) : (
                      <Avatar
                        src={url}
                        name={name}
                        size="md"
                        shape="control"
                        tone="brand"
                      />
                    )}
                    {conv.unreadCount > 0 && !isSelected && (
                      <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center bg-brand-600 text-white text-[10px] font-semibold tabular-nums rounded-full px-1">
                        {conv.unreadCount > 9 ? "9+" : conv.unreadCount}
                      </span>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <p className={`text-xs font-semibold truncate ${isSelected ? "text-brand-800" : "text-neutral-900"}`}>
                        {getConvName(conv)}
                      </p>
                      <span className={`text-[11px] tabular-nums shrink-0 ${isSelected ? "text-brand-700" : "text-neutral-400"}`}>
                        {conv.lastMessageAt ? formatMessageTime(conv.lastMessageAt) : ""}
                      </span>
                    </div>

                    {/* Role / Member count */}
                    {(convRole || isGroup) && (
                      <p className={`text-[11px] mb-0.5 truncate ${isSelected ? "text-brand-700/80" : "text-neutral-500"}`}>
                        {isGroup ? `${memberCount} members` : convRole}
                      </p>
                    )}

                    {/* Last message preview */}
                    <p className={`text-[11px] truncate leading-relaxed ${
                      isSelected
                        ? "text-neutral-700"
                        : conv.unreadCount > 0 ? "text-neutral-800 font-medium" : "text-neutral-500"
                    }`}>
                      {conv.lastMessage
                        ? conv.lastMessage.messageType === "system"
                          ? conv.lastMessage.content
                          : conv.lastMessagePreview || "No messages yet"
                        : "No messages yet"}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
