"use client";

import React from "react";
import { useDepartment } from "@/context/DepartmentContext";
import MessagingLayout from "@/components/messages/MessagingLayout";
import { MessageSquare } from "lucide-react";

export default function MessagesPage() {
  const { activePortal } = useDepartment();

  if (!activePortal) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="w-14 h-14 rounded-[10px] bg-neutral-100 border border-neutral-200 flex items-center justify-center mb-4">
          <MessageSquare className="w-6 h-6 text-neutral-400" strokeWidth={1.5} />
        </div>
        <p className="text-neutral-700 font-semibold">Select a portal to access Messages</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title text-neutral-900 flex items-center gap-2">
            <MessageSquare strokeWidth={1.5} className="w-5 h-5 text-brand-700" />
            Messages
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            {activePortal} Portal — Secure departmental communications
          </p>
        </div>
      </div>

      {/* Messaging Interface */}
      <MessagingLayout />
    </div>
  );
}
