"use client";

import React, { useEffect } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function GlobalErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log exception safely to console in development
    console.error("Unhandled client route error:", error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6 font-sans">
      <div className="w-full max-w-md bg-surface border border-neutral-200 rounded-[12px] p-6 text-center shadow-card">
        <div className="w-12 h-12 rounded-[8px] bg-danger-50 border border-danger-200 flex items-center justify-center text-danger-600 mx-auto mb-4">
          <AlertCircle className="w-6 h-6" strokeWidth={1.5} />
        </div>
        <h2 className="text-base font-semibold text-neutral-900">
          Couldn&apos;t load this section
        </h2>
        <p className="text-xs text-neutral-600 mt-1.5 max-w-sm mx-auto leading-relaxed">
          An unexpected network or state synchronization error occurred. Please verify your connection or refresh the page.
        </p>
        <div className="mt-5 flex items-center justify-center gap-2.5">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => window.location.reload()}
          >
            Refresh Page
          </Button>
          <Button
            size="sm"
            variant="primary"
            onClick={() => reset()}
            icon={RefreshCw}
          >
            Retry View
          </Button>
        </div>
      </div>
    </div>
  );
}
