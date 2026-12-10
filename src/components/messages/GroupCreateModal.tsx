"use client";

import React, { useState, useEffect, useCallback } from "react";
import { X, Search, Loader2, Users, Check, Plus, Megaphone } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { useDepartment } from "@/context/DepartmentContext";
import { canCreateGroup, canCreateAnnouncement, getInitials, getRoleBadgeClass, MessagingRole } from "@/lib/messaging-permissions";

interface Contact {
  userId: string;
  role: string;
  displayName: string;
  designation: string;
  avatarUrl?: string;
  email: string;
}

interface GroupCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (convId: string) => void;
  currentUserId: string;
  mode: "group" | "announcement";
}

export default function GroupCreateModal({
  isOpen,
  onClose,
  onCreated,
  currentUserId,
  mode,
}: GroupCreateModalProps) {
  const { activePortal, currentUser } = useDepartment();
  const [title, setTitle] = useState("");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Contact[]>([]);
  const [selected, setSelected] = useState<Contact[]>([]);
  const [searching, setSearching] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const role = activePortal as MessagingRole;
  const canCreate = mode === "group" ? canCreateGroup(role) : canCreateAnnouncement(role);

  const search = useCallback(async (q: string) => {
    setSearching(true);
    try {
      const res = await fetch(
        `/api/messages/users/search?q=${encodeURIComponent(q)}`,
        {
          headers: {
            "x-portal-role": activePortal || "Faculty",
            "x-user-id": currentUserId,
            "x-user-name": currentUser.name,
          },
        }
      );
      const data = await res.json();
      if (data.success) setResults(data.data);
    } catch {}
    finally { setSearching(false); }
  }, [activePortal, currentUserId, currentUser.name]);

  useEffect(() => {
    const t = setTimeout(() => search(query), 250);
    return () => clearTimeout(t);
  }, [query, search]);

  useEffect(() => {
    if (isOpen) {
      setTitle("");
      setQuery("");
      setSelected([]);
      setError(null);
      search("");
    }
  }, [isOpen, search]);

  const toggleContact = (contact: Contact) => {
    setSelected((prev) =>
      prev.some((c) => c.userId === contact.userId)
        ? prev.filter((c) => c.userId !== contact.userId)
        : [...prev, contact]
    );
  };

  const handleCreate = async () => {
    if (!title.trim()) { setError("Please enter a group name."); return; }
    if (selected.length === 0) { setError("Please select at least one member."); return; }
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/messages/conversations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-portal-role": activePortal || "Faculty",
          "x-user-id": currentUserId,
          "x-user-name": currentUser.name,
          "x-user-avatar": currentUser.avatar || "",
        },
        body: JSON.stringify({
          type: mode,
          title: title.trim(),
          members: selected.map((c) => ({
            userId: c.userId,
            role: c.role,
            displayName: c.displayName,
            avatarUrl: c.avatarUrl,
          })),
          isAnnouncement: mode === "announcement",
        }),
      });
      const data = await res.json();
      if (data.success) {
        onCreated(data.data.id);
        onClose();
      } else {
        setError(data.error || "Failed to create group.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  if (!isOpen) return null;

  if (!canCreate) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/40 backdrop-blur-[2px]">
        <div className="bg-surface border border-neutral-200 rounded-[14px] shadow-modal w-full max-w-sm mx-4 p-6 text-center">
          <div className="w-11 h-11 rounded-[10px] bg-danger-bg border border-danger-border flex items-center justify-center mx-auto mb-3">
            <X className="w-5 h-5 text-danger" />
          </div>
          <p className="font-semibold text-neutral-900 mb-1">Permission Denied</p>
          <p className="text-sm text-neutral-500 mb-4">
            Your role is not permitted to create {mode === "announcement" ? "announcements" : "groups"}.
          </p>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium rounded-[6px] transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  const isAnnouncement = mode === "announcement";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/40 backdrop-blur-[2px]"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-surface border border-neutral-200 rounded-[14px] shadow-modal w-full max-w-md mx-4 overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-[6px] border flex items-center justify-center ${
              isAnnouncement ? "bg-warning-bg text-warning border-warning-border" : "bg-brand-50 text-brand-700 border-brand-200"
            }`}>
              {isAnnouncement ? (
                <Megaphone className="w-4 h-4" />
              ) : (
                <Users className="w-4 h-4" />
              )}
            </div>
            <div>
              <h2 className="font-semibold text-neutral-900 text-sm">
                {isAnnouncement ? "New Announcement Channel" : "New Group"}
              </h2>
              <p className="text-[11px] text-neutral-500">
                {isAnnouncement ? "Only you can post; others can read" : "Add members from permitted contacts"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-[6px] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Group Name */}
        <div className="px-4 pt-4">
          <label className="block text-xs font-medium text-neutral-700 mb-1.5">
            {isAnnouncement ? "Announcement Channel Name" : "Group Name"} <span className="text-danger">*</span>
          </label>
          <input
            autoFocus
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={isAnnouncement ? "e.g. HOD → CSE Faculty" : "e.g. CSE 3rd Year — Section A"}
            className="w-full px-3 py-2 text-sm text-neutral-900 border border-neutral-200 rounded-[6px] bg-surface-subtle focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 focus:bg-surface placeholder:text-neutral-400 transition-colors"
          />
        </div>

        {/* Selected chips */}
        {selected.length > 0 && (
          <div className="px-4 pt-3 flex flex-wrap gap-1.5">
            {selected.map((c) => (
              <button
                key={c.userId}
                onClick={() => toggleContact(c)}
                className="flex items-center gap-1.5 px-2.5 py-1 bg-brand-50 text-brand-700 border border-brand-200 text-xs font-medium rounded-full hover:bg-brand-100 transition-colors"
              >
                {getInitials(c.displayName)}
                <X className="w-3 h-3 opacity-70" />
              </button>
            ))}
          </div>
        )}

        {/* Search */}
        <div className="px-4 pt-3 pb-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-400" />
            <input
              type="text"
              placeholder="Search contacts to add..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm text-neutral-900 bg-surface-subtle border border-neutral-200 rounded-[6px] focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 focus:bg-surface placeholder:text-neutral-400 transition-colors"
            />
          </div>
        </div>

        {/* Results */}
        <div className="overflow-y-auto max-h-52 px-2 pb-2">
          {searching && results.length === 0 ? (
            <div className="flex items-center justify-center py-6 text-neutral-400 gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
            </div>
          ) : results.length === 0 ? (
            <div className="text-center py-6">
              <p className="text-sm text-neutral-500">No contacts found</p>
            </div>
          ) : (
            results.map((contact) => {
              const isChosen = selected.some((c) => c.userId === contact.userId);
              return (
                <button
                  key={contact.userId}
                  onClick={() => toggleContact(contact)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-[6px] text-left transition-colors mb-0.5 border ${
                    isChosen ? "bg-brand-50 text-brand-700 border-brand-200" : "border-transparent hover:bg-neutral-50"
                  }`}
                >
                  <Avatar
                    src={contact.avatarUrl}
                    name={contact.displayName}
                    size="sm"
                    shape="control"
                    tone="brand"
                  />
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${isChosen ? "text-brand-800" : "text-neutral-900"}`}>
                      {contact.displayName}
                    </p>
                    <p className={`text-[11px] truncate ${isChosen ? "text-brand-700/80" : "text-neutral-500"}`}>
                      {contact.designation}
                    </p>
                  </div>
                  <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                    isChosen ? "bg-brand-600 border-brand-600" : "border-neutral-300 bg-surface"
                  }`}>
                    {isChosen && <Check className="w-3 h-3 text-white" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {error && (
          <div className="mx-4 mb-2 text-xs text-danger bg-danger-bg border border-danger-border px-3 py-2 rounded-[6px]">{error}</div>
        )}

        {/* Footer */}
        <div className="px-4 py-3 border-t border-neutral-200 bg-surface-subtle flex items-center justify-between">
          <p className="text-[11px] text-neutral-500 tabular-nums">{selected.length} selected</p>
          <div className="flex gap-2">
            <button onClick={onClose} className="px-3 py-1.5 text-xs font-medium text-neutral-600 hover:bg-neutral-200/60 rounded-[6px] transition-colors">
              Cancel
            </button>
            <button
              onClick={handleCreate}
              disabled={creating || !title.trim() || selected.length === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-brand-600 text-white rounded-[6px] hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {creating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              {isAnnouncement ? "Create Channel" : "Create Group"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
