
import React from "react";

interface EmptyStateProps {
  title?: string;
  message?: string;
  icon?: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondaryAction?: () => void;
}

export default function EmptyState({
  title = "No records found",
  message = "There is currently no information available in this section.",
  icon = "◇",
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondaryAction,
}: EmptyStateProps) {
  return (
    <section
      className="empty-state"
      aria-labelledby="empty-state-title"
    >
      <div
        className="empty-state__icon"
        aria-hidden="true"
      >
        {icon}
      </div>

      <div className="empty-state__content">
        <h2 id="empty-state-title">{title}</h2>
        <p>{message}</p>
      </div>

      <div className="empty-state__actions">
        {actionLabel && onAction && (
          <button
            type="button"
            className="empty-state__primary"
            onClick={onAction}
          >
            {actionLabel}
          </button>
        )}

        {secondaryLabel && onSecondaryAction && (
          <button
            type="button"
            className="empty-state__secondary"
            onClick={onSecondaryAction}
          >
            {secondaryLabel}
          </button>
        )}
      </div>
    </section>
  );
}
