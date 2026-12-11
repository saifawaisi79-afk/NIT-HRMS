"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  MessageSquare,
  Users,
  Megaphone,
  ChevronDown,
  ArrowLeft,
  Info,
  MoreVertical,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import ConversationList from "@/components/messages/ConversationList";
import MessageThread from "@/components/messages/MessageThread";
import MessageInput from "@/components/messages/MessageInput";
import NewConversationModal from "@/components/messages/NewConversationModal";
import GroupCreateModal from "@/components/messages/GroupCreateModal";
import { Avatar } from "@/components/ui/Avatar";
import { getRoleBadgeClass, canCreateGroup, canCreateAnnouncement, MessagingRole } from "@/lib/messaging-permissions";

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
  createdAt: string;
  readBy: Array<{ userId: string; readAt: string }>;
}

// Build stable userId from portal context
function buildUserId(role: string): string {
  if (role === "Student") return "student-1NT23CS042";
  if (role === "Faculty") return "faculty-CSE-FAC-001";
  if (role === "HOD") return "hod-HOD-CSE-001";
  if (role === "Administration") return "administration-ADMIN-001";
  if (role === "IT") return "it-IT-001";
  return `unknown-${role}`;
}

export default function MessagingLayout() {
  const { activePortal, currentUser } = useDepartment();
  const currentUserId = buildUserId(activePortal || "Faculty");
  const roleType = (activePortal || "Faculty") as MessagingRole;

  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [conversation, setConversation] = useState<ConversationInfo | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [groupModalMode, setGroupModalMode] = useState<"group" | "announcement">("group");
  const [replyTarget, setReplyTarget] = useState<MessageData | null>(null);
  const [sendTrigger, setSendTrigger] = useState(0);
  const [convRefreshTrigger, setConvRefreshTrigger] = useState(0);
  const [showMobileThread, setShowMobileThread] = useState(false);
  const [showInfoPanel, setShowInfoPanel] = useState(false);
  const [newDropOpen, setNewDropOpen] = useState(false);

  // Load conversation details when selected
  useEffect(() => {
    if (!selectedConvId) {
      setConversation(null);
      return;
    }
    const load = async () => {
      try {
        const res = await fetch(`/api/messages/conversations/${selectedConvId}`, {
          headers: {
            "x-portal-role": activePortal || "Faculty",
            "x-user-id": currentUserId,
            "x-user-name": currentUser.name,
          },
        });
        const data = await res.json();
        if (data.success) setConversation(data.data);
      } catch {}
    };
    load();
  }, [selectedConvId, activePortal, currentUserId, currentUser.name]);

  const handleSelectConversation = (id: string) => {
    setSelectedConvId(id);
    setShowMobileThread(true);
    setReplyTarget(null);
  };

  const handleConvCreated = (id: string) => {
    setSelectedConvId(id);
    setShowMobileThread(true);
    setConvRefreshTrigger((p) => p + 1);
  };

  const handleMessageSent = useCallback(() => {
    setSendTrigger((p) => p + 1);
    setConvRefreshTrigger((p) => p + 1);
    setReplyTarget(null);
  }, []);

  function getConvDisplayName(): string {
    if (!conversation) return "";
    if (conversation.title) return conversation.title;
    if (conversation.type === "direct") {
      const other = conversation.members.find((m) => m.userId !== currentUserId);
      return other?.displayName || "Unknown";
    }
    return conversation.members.map((m) => m.displayName).join(", ");
  }

  function getConvSubtitle(): string {
    if (!conversation) return "";
    if (conversation.isAnnouncement) return "Announcement Channel";
    if (conversation.type === "direct") {
      const other = conversation.members.find((m) => m.userId !== currentUserId);
      return other?.role || "";
    }
    return `${conversation.members.length} members`;
  }

  function getConvAvatarData() {
    if (!conversation) return { url: undefined, name: "" };
    if (conversation.type === "direct") {
      const other = conversation.members.find((m) => m.userId !== currentUserId);
      return { url: other?.avatarUrl, name: other?.displayName || "" };
    }
    return { url: undefined, name: conversation.title || "Group" };
  }

  const { url: convAvatarUrl, name: convAvatarName } = getConvAvatarData();
  const isCurrentAdmin = conversation?.currentMember?.isAdmin ?? false;

  const canGroup = canCreateGroup(roleType);
  const canAnnounce = canCreateAnnouncement(roleType);

  return (
    <div className="h-[calc(100vh-80px)] flex bg-surface rounded-[10px] border border-neutral-200 overflow-hidden">

      {/* ─── LEFT: Conversation List ─────────────────── */}
      <div className={`w-full lg:w-80 xl:w-96 flex-shrink-0 border-r border-neutral-200 flex flex-col ${
        showMobileThread ? "hidden lg:flex" : "flex"
      }`}>
        {/* "New" dropdown for group/announcement */}
        {(canGroup || canAnnounce) && (
          <div className="relative">
            {newDropOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setNewDropOpen(false)}
                />
                <div className="absolute top-12 right-4 z-20 bg-surface border border-neutral-200 rounded-[10px] shadow-dropdown py-1 min-w-[176px] animate-fade-in">
                  <button
                    onClick={() => { setShowNewModal(true); setNewDropOpen(false); }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-neutral-700 hover:bg-neutral-50 text-left"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-neutral-500" />
                    Direct Message
                  </button>
                  {canGroup && (
                    <button
                      onClick={() => { setGroupModalMode("group"); setShowGroupModal(true); setNewDropOpen(false); }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-neutral-700 hover:bg-neutral-50 text-left"
                    >
                      <Users className="w-3.5 h-3.5 text-neutral-500" />
                      New Group
                    </button>
                  )}
                  {canAnnounce && (
                    <button
                      onClick={() => { setGroupModalMode("announcement"); setShowGroupModal(true); setNewDropOpen(false); }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-warning hover:bg-warning-bg text-left"
                    >
                      <Megaphone className="w-3.5 h-3.5" />
                      Announcement
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        <ConversationList
          selectedId={selectedConvId}
          onSelect={handleSelectConversation}
          onNewConversation={() => setShowNewModal(true)}
          refreshTrigger={convRefreshTrigger}
        />
      </div>

      {/* ─── CENTER + RIGHT: Message Area ─────────────── */}
      <div className={`flex-1 flex flex-col min-w-0 ${
        showMobileThread ? "flex" : "hidden lg:flex"
      }`}>
        {!selectedConvId ? (
          // Empty state
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-page">
            <div className="w-12 h-12 rounded-[10px] bg-brand-50 border border-brand-100 flex items-center justify-center mb-4">
              <MessageSquare className="w-6 h-6 text-brand-700" strokeWidth={1.5} />
            </div>
            <h3 className="text-base font-semibold text-neutral-900 mb-1.5">Select a conversation</h3>
            <p className="text-sm text-neutral-500 max-w-xs leading-relaxed">
              Choose a conversation from the list, or start a new one with an authorized user.
            </p>
            <button
              onClick={() => setShowNewModal(true)}
              className="mt-5 flex items-center gap-2 px-4 py-2 bg-brand-cta text-white text-sm font-medium rounded-[6px] hover:bg-brand-cta-hover transition-colors duration-150"
            >
              <MessageSquare className="w-4 h-4" />
              Start New Conversation
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 px-4 py-3 border-b border-neutral-200 bg-surface">
              {/* Mobile back button */}
              <button
                onClick={() => setShowMobileThread(false)}
                aria-label="Back to conversations"
                className="lg:hidden p-1.5 text-neutral-500 hover:bg-neutral-100 rounded-[6px] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              {/* Avatar */}
              {conversation?.isAnnouncement || conversation?.type === "group" ? (
                <div className={`w-9 h-9 rounded-[6px] border flex items-center justify-center shrink-0 ${
                  conversation?.isAnnouncement
                    ? "bg-warning-bg text-warning border-warning-border"
                    : "bg-brand-50 text-brand-700 border-brand-100"
                }`}>
                  {conversation?.isAnnouncement ? (
                    <Megaphone className="w-4 h-4" />
                  ) : (
                    <Users className="w-4 h-4" />
                  )}
                </div>
              ) : (
                <Avatar
                  src={convAvatarUrl}
                  name={convAvatarName}
                  size="md"
                  shape="control"
                  tone="brand"
                />
              )}

              {/* Name + subtitle */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-neutral-900 truncate">{getConvDisplayName()}</p>
                <p className="text-xs text-neutral-500 truncate">{getConvSubtitle()}</p>
              </div>

              {/* Right actions */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setShowInfoPanel((p) => !p)}
                  className={`p-1.5 rounded-[6px] border transition-colors ${
                    showInfoPanel ? "bg-brand-50 text-brand-700 border-brand-200" : "border-transparent text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
                  }`}
                  title="Conversation Info"
                  aria-label="Conversation Info"
                >
                  <Info className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 flex min-h-0">
              {/* ── Message Thread ── */}
              <div className="flex-1 flex flex-col min-w-0">
                <MessageThread
                  conversationId={selectedConvId}
                  conversation={conversation}
                  currentUserId={currentUserId}
                  onReply={(msg) => setReplyTarget(msg)}
                  sendTrigger={sendTrigger}
                  onMessageSent={handleMessageSent}
                />

                <MessageInput
                  conversationId={selectedConvId}
                  currentUserId={currentUserId}
                  currentUserName={currentUser.name}
                  currentUserAvatar={currentUser.avatar}
                  activePortal={activePortal || "Faculty"}
                  isAnnouncement={conversation?.isAnnouncement}
                  isAdmin={isCurrentAdmin}
                  replyTarget={replyTarget ? {
                    id: replyTarget.id,
                    senderName: replyTarget.senderName,
                    content: replyTarget.content,
                  } : null}
                  onClearReply={() => setReplyTarget(null)}
                  onSent={handleMessageSent}
                />
              </div>

              {/* ── Right Info Panel ── */}
              {showInfoPanel && conversation && (
                <div className="hidden xl:flex flex-col w-64 border-l border-neutral-200 bg-surface-subtle">
                  <div className="px-4 py-4 border-b border-neutral-200">
                    <p className="overline-label text-neutral-500">
                      {conversation.isAnnouncement ? "Announcement" : conversation.type === "group" ? "Group" : "Contact"} Info
                    </p>
                  </div>

                  {/* Members */}
                  <div className="flex-1 overflow-y-auto p-4">
                    <p className="overline-label text-neutral-400 mb-2.5 tabular-nums">
                      Members ({conversation.members.length})
                    </p>
                    <div className="space-y-2.5">
                      {conversation.members.map((m) => (
                        <div key={m.userId} className="flex items-center gap-2.5">
                          <Avatar
                            src={m.avatarUrl}
                            name={m.displayName}
                            size="xs"
                            shape="control"
                            tone="neutral"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-neutral-800 truncate">{m.displayName}</p>
                            <p className="text-[11px] text-neutral-500 truncate">{m.role}</p>
                          </div>
                          {m.isAdmin && (
                            <span className="text-[10px] font-medium px-1.5 py-0.5 bg-brand-50 text-brand-700 border border-brand-200 rounded-[6px]">
                              Admin
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* ─── Modals ─────────────────────────────────── */}
      <NewConversationModal
        isOpen={showNewModal}
        onClose={() => setShowNewModal(false)}
        onCreated={handleConvCreated}
        currentUserId={currentUserId}
      />

      <GroupCreateModal
        isOpen={showGroupModal}
        onClose={() => setShowGroupModal(false)}
        onCreated={handleConvCreated}
        currentUserId={currentUserId}
        mode={groupModalMode}
      />
    </div>
  );
}
