"use client";

import React, { useState, useEffect, useCallback } from "react";
import { X, Search, Loader2, UserPlus, Check, Users } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { useDepartment } from "@/context/DepartmentContext";
import { getInitials, getRoleBadgeClass } from "@/lib/messaging-permissions";

interface Contact {
  userId: string;
  role: string;
  displayName: string;
  designation: string;
  avatarUrl?: string;
  email: string;
  identifier: string;
}

interface NewConversationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (convId: string) => void;
  currentUserId: string;
}

export default function NewConversationModal({
  isOpen,
  onClose,
  onCreated,
  currentUserId,
}: NewConversationModalProps) {
  const { activePortal, currentUser } = useDepartment();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Contact[]>([]);
  const [searching, setSearching] = useState(false);
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState<Contact | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  // Load all permitted contacts on open
  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setSelected(null);
      setError(null);
      search("");
    }
  }, [isOpen, search]);

  const handleSelect = (contact: Contact) => {
    setSelected(selected?.userId === contact.userId ? null : contact);
    setError(null);
  };

  const handleStart = async () => {
    if (!selected) return;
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
          type: "direct",
          recipientId: selected.userId,
          recipientRole: selected.role,
          recipientName: selected.displayName,
          recipientAvatar: selected.avatarUrl,
        }),
      });
      const data = await res.json();
      if (data.success) {
        onCreated(data.data.id);
        onClose();
      } else {
        setError(data.error || "Failed to start conversation.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/40 backdrop-blur-[2px]"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-surface rounded-[14px] shadow-modal w-full max-w-md mx-4 overflow-hidden animate-fade-in border border-neutral-200">
        {/* Header */}
        <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[6px] bg-brand-50 border border-brand-200 flex items-center justify-center">
              <UserPlus className="w-4 h-4 text-brand-700" />
            </div>
            <div>
              <h2 className="font-semibold text-neutral-900 text-sm">New Conversation</h2>
              <p className="text-[11px] text-neutral-500">Select an authorized contact</p>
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

        {/* Search */}
        <div className="px-4 pt-4 pb-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-400" />
            <input
              autoFocus
              type="text"
              placeholder="Search by name, email, ID, or role..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm text-neutral-900 bg-surface-subtle border border-neutral-200 rounded-[6px] focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 focus:bg-surface placeholder:text-neutral-400 transition-colors"
            />
          </div>
        </div>

        {/* Results */}
        <div className="overflow-y-auto max-h-72 px-2 pb-2">
          {searching && results.length === 0 ? (
            <div className="flex items-center justify-center py-8 text-neutral-400 gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm">Searching...</span>
            </div>
          ) : results.length === 0 ? (
            <div className="text-center py-8">
              <Users className="w-7 h-7 text-neutral-300 mx-auto mb-2" />
              <p className="text-sm text-neutral-500">No users found</p>
              <p className="text-xs text-neutral-400 mt-1">
                Only authorized contacts are shown
              </p>
            </div>
          ) : (
            results.map((contact) => {
              const isSelected = selected?.userId === contact.userId;
              return (
                <button
                  key={contact.userId}
                  onClick={() => handleSelect(contact)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-[6px] text-left transition-colors mb-0.5 border ${
                    isSelected
                      ? "bg-brand-50 border-brand-200"
                      : "border-transparent hover:bg-neutral-50"
                  }`}
                >
                  <Avatar
                    src={contact.avatarUrl}
                    name={contact.displayName}
                    size="md"
                    shape="control"
                    tone="brand"
                  />
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${isSelected ? "text-brand-800" : "text-neutral-900"}`}>
                      {contact.displayName}
                    </p>
                    <p className={`text-[11px] truncate ${isSelected ? "text-brand-700/80" : "text-neutral-500"}`}>
                      {contact.designation}
                    </p>
                  </div>
                  <span className={`text-[11px] px-2 py-0.5 rounded-[6px] border font-medium shrink-0 ${
                    getRoleBadgeClass(contact.role)
                  }`}>
                    {contact.role}
                  </span>
                  {isSelected && <Check className="w-4 h-4 text-brand-600 shrink-0" />}
                </button>
              );
            })
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="mx-4 mb-2 text-xs text-danger bg-danger-bg border border-danger-border px-3 py-2 rounded-[6px]">
            {error}
          </div>
        )}

        {/* Footer */}
        <div className="px-4 py-3 border-t border-neutral-200 bg-surface-subtle flex items-center justify-between">
          <p className="text-[11px] text-neutral-500">
            {selected ? `Selected: ${selected.displayName}` : "Showing authorized contacts only"}
          </p>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-medium text-neutral-600 hover:bg-neutral-200/60 rounded-[6px] transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleStart}
              disabled={!selected || creating}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-brand-600 text-white rounded-[6px] hover:bg-brand-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {creating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UserPlus className="w-3.5 h-3.5" />}
              Start Chat
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
