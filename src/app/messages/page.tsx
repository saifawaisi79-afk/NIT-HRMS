"use client";

import React from "react";
import { MessageSquare } from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import MessagingLayout from "@/components/messages/MessagingLayout";

export default function MessagesPage() {
  const { activePortal } = useDepartment();

  if (!activePortal) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="w-12 h-12 rounded-[12px] bg-surface-subtle border border-border-subtle flex items-center justify-center mb-3">
          <MessageSquare className="w-5 h-5 text-neutral-400" strokeWidth={1.6} />
        </div>
        <p className="text-neutral-700 font-semibold text-sm">Select a portal to access Messages</p>
      </div>
    );
  }

  return (
    <div className="space-y-5 font-sans">
      <PageHeader
        breadcrumbs={[{ label: "Communication" }, { label: "Messages" }]}
        title="Messages"
        subtitle={`${activePortal} Portal · Secure departmental messaging, channels & direct threads`}
        meta={<Badge variant="brand">Live Sync</Badge>}
      />

      <MessagingLayout />
    </div>
  );
}
