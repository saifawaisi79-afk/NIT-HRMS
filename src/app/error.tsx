"use client";

import React, { useEffect } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/StatusDot";

export default function GlobalErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled client route error:", error);
  }, [error]);

  return (
    <div className="min-h-[75vh] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-surface rounded-[18px] shadow-bento p-7 text-center space-y-4">
        <div className="w-11 h-11 rounded-[10px] bg-danger-bg border border-danger-border flex items-center justify-center text-danger mx-auto">
          <AlertCircle className="w-5 h-5" strokeWidth={1.6} />
        </div>
        <StatusDot label="Synchronization Interrupted" variant="danger" />
        <h2 className="page-title">Couldn&apos;t load this view</h2>
        <p className="text-xs text-neutral-600 max-w-sm mx-auto leading-relaxed">
          An unexpected network or rendering error occurred. Check your connection or retry loading
          this view.
        </p>
        <div className="pt-2 flex items-center justify-center gap-2.5">
          <Button size="sm" variant="secondary" onClick={() => window.location.reload()}>
            Reload Page
          </Button>
          <Button
            size="sm"
            variant="primary"
            onClick={() => reset()}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Try Again
          </Button>
        </div>
      </div>
    </div>
  );
}
