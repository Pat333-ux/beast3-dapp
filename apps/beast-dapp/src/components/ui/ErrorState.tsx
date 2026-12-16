
import React from "react";

interface ErrorStateProps {
  title?: string;
  message?: string;
  errorCode?: string;
  onRetry?: () => void;
  onDismiss?: () => void;
  retryLabel?: string;
  severity?: "warning" | "error" | "critical";
}

export default function ErrorState({
  title = "Unable to complete request",
  message = "Something went wrong while processing your request. Please try again.",
  errorCode,
  onRetry,
  onDismiss,
  retryLabel = "Try Again",
  severity = "error",
}: ErrorStateProps) {
  return (
    <section
      className={`error-state error-state--${severity}`}
      role="alert"
      aria-live="assertive"
    >
      <div className="error-state__icon" aria-hidden="true">
        {severity === "warning" ? "!" : "×"}
      </div>

      <div className="error-state__content">
        <h2>{title}</h2>
        <p>{message}</p>

        {errorCode && (
          <p className="error-state__code">
            Reference: {errorCode}
          </p>
        )}

        <div className="error-state__actions">
          {onRetry && (
            <button
              type="button"
              className="error-state__retry"
              onClick={onRetry}
            >
              {retryLabel}
            </button>
          )}

          {onDismiss && (
            <button
              type="button"
              className="error-state__dismiss"
              onClick={onDismiss}
            >
              Dismiss
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
