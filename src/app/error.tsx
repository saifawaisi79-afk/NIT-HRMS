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
    console.error("Unhandled client route error:", error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6 font-sans">
      <div className="w-full max-w-md bg-surface border border-neutral-200 rounded-[10px] p-6 text-center">
        <div className="w-11 h-11 rounded-[6px] bg-danger-bg border border-danger-border flex items-center justify-center text-danger mx-auto mb-4">
          <AlertCircle className="w-5 h-5" strokeWidth={1.5} />
        </div>
        <h2 className="text-base font-semibold text-neutral-900">
          Couldn&apos;t load this section
        </h2>
        <p className="text-xs text-neutral-600 mt-1.5 max-w-sm mx-auto leading-relaxed">
          An unexpected network or state synchronization error occurred. Check your connection or refresh the page.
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
