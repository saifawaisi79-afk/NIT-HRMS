import React from "react";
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
  // Format user-friendly error message, avoiding raw stack traces
  let displayMessage = message;
  if (!displayMessage && error) {
    if (typeof error === "string") {
      displayMessage = error;
    } else if (error instanceof Error) {
      displayMessage = error.message;
    }
  }

  if (!displayMessage || displayMessage.includes("Error:") || displayMessage.includes("at ")) {
    displayMessage = "Couldn't complete request. Please check your network connection and retry.";
  }

  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center p-8 text-center border border-danger-200/60 rounded-[12px] bg-danger-50/40 text-neutral-800 ${className}`}
    >
      <div className="w-10 h-10 rounded-[8px] bg-surface border border-danger-200 flex items-center justify-center text-danger-600 mb-3 shadow-none">
        <AlertCircle className="w-5 h-5 text-danger-600" strokeWidth={1.5} />
      </div>
      <h3 className="text-xs font-semibold text-danger-900">{title}</h3>
      <p className="text-[11px] text-danger-700/80 mt-1 max-w-sm leading-relaxed">
        {displayMessage}
      </p>
      {onRetry && (
        <div className="mt-3.5">
          <Button
            size="xs"
            variant="secondary"
            onClick={onRetry}
            icon={RefreshCw}
            className="border-danger-300 text-danger-800 hover:bg-danger-100/60"
          >
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
};
