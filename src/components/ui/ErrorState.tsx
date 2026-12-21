"use client";

import React, { useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "./Button";

export interface ErrorStateProps {
  title?: string;
  message?: string;
  error?: string | Error | null;
  onRetry?: () => void;
  actionLabel?: string;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = "Unable to load data",
  message,
  error,
  onRetry,
  actionLabel = "Retry",
  className = "",
}) => {
  const [retrying, setRetrying] = useState(false);

  let displayMessage = message;
  if (!displayMessage && error) {
    if (typeof error === "string") {
      displayMessage = error;
    } else if (error instanceof Error) {
      displayMessage = error.message;
    }
  }

  if (!displayMessage || displayMessage.includes("Error:") || displayMessage.includes("at ")) {
    displayMessage = "Couldn't complete request. Check your connection and retry.";
  }

  const handleRetry = () => {
    if (!onRetry) return;
    setRetrying(true);
    const res = onRetry() as unknown;
    if (
      res &&
      typeof res === "object" &&
      "finally" in res &&
      typeof (res as Promise<unknown>).finally === "function"
    ) {
      (res as Promise<unknown>).finally(() => setRetrying(false));
    } else {
      setTimeout(() => setRetrying(false), 450);
    }
  };

  return (
    <div
      role="alert"
      className={`animate-fade-in flex flex-col items-center justify-center p-8 text-center border border-danger-border rounded-[10px] bg-danger-bg text-neutral-800 ${className}`}
    >
      <div className="w-9 h-9 rounded-[6px] bg-surface border border-danger-border flex items-center justify-center text-danger mb-3">
        <AlertCircle className="w-4 h-4" strokeWidth={1.5} />
      </div>
      <h3 className="text-xs font-semibold text-neutral-900">{title}</h3>
      <p className="text-[11px] text-danger mt-1 max-w-sm leading-relaxed">
        {displayMessage}
      </p>
      {onRetry && (
        <div className="mt-3.5">
          <Button
            size="xs"
            variant="secondary"
            onClick={handleRetry}
            leftIcon={
              <RefreshCw
                className={`w-3.5 h-3.5 transition-transform duration-300 ${
                  retrying ? "animate-spin" : ""
                }`}
              />
            }
            className="border-danger-border text-danger"
          >
            {retrying ? "Retrying..." : actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
};
