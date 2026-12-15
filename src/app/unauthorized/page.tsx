"use client";

import React from "react";
import Link from "next/link";
import { ShieldX, ArrowLeft, Home } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/StatusDot";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-page flex items-center justify-center p-6 hero-mesh hero-grain">
      <div className="max-w-md w-full rounded-[18px] bg-surface shadow-bento p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-[12px] bg-danger-bg border border-danger-border flex items-center justify-center mx-auto text-danger">
          <ShieldX strokeWidth={1.6} className="w-6 h-6" />
        </div>

        <StatusDot label="403 — Role Access Restricted" variant="danger" />

        <h1 className="page-title">Workspace Permission Required</h1>

        <p className="text-xs text-neutral-600 leading-relaxed max-w-sm mx-auto">
          Your active portal role does not include access to this module. Return to the previous
          screen or switch portals from the workspace launcher.
        </p>

        <div className="flex items-center justify-center gap-2.5 pt-2">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
            onClick={() => window.history.back()}
          >
            Go Back
          </Button>

          <Link href="/">
            <Button variant="primary" size="sm" leftIcon={<Home className="w-3.5 h-3.5" />}>
              Portal Launcher
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
