"use client";

import React from "react";
import Link from "next/link";
import { ShieldX, ArrowLeft, Home } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-page flex items-center justify-center p-6 font-sans">
      <div className="max-w-md w-full text-center">
        {/* Icon */}
        <div className="w-16 h-16 rounded-[10px] bg-danger-bg border border-danger-border flex items-center justify-center mx-auto mb-5 shadow-none">
          <ShieldX strokeWidth={1.5} className="w-8 h-8 text-danger" />
        </div>

        {/* Status */}
        <div className="mb-3">
          <Badge variant="danger" size="md">
            403 — Access Denied
          </Badge>
        </div>

        {/* Title */}
        <h1 className="text-2xl font-semibold text-neutral-900 tracking-tight mb-2">
          Access Restricted
        </h1>

        {/* Message */}
        <p className="text-xs text-neutral-500 font-normal leading-relaxed mb-6 max-w-sm mx-auto">
          Your current portal role does not have authorization to view this resource.
          Please return or switch to an authorized workspace.
        </p>

        {/* Actions */}
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="secondary"
            size="md"
            icon={ArrowLeft}
            onClick={() => window.history.back()}
          >
            Go Back
          </Button>

          <Link href="/">
            <Button
              variant="primary"
              size="md"
              icon={Home}
            >
              Portal Selector
            </Button>
          </Link>
        </div>

        {/* Footer note */}
        <p className="text-[11px] text-neutral-400 mt-6 font-normal">
          Navodaya Institute of Technology • CSE Nexus Role-Based Access Control
        </p>
      </div>
    </div>
  );
}
