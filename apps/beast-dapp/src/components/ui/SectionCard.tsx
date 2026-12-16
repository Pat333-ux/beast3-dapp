
import React from "react";

interface SectionCardProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  footer?: React.ReactNode;
  className?: string;
  highlighted?: boolean;
}

export default function SectionCard({
  title,
  description,
  children,
  actionLabel,
  onAction,
  footer,
  className = "",
  highlighted = false,
}: SectionCardProps) {
  const classes = [
    "section-card",
    highlighted ? "section-card--highlighted" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section className={classes}>
      <header className="section-card__header">
        <div className="section-card__heading">
          <h2>{title}</h2>

          {description && (
            <p>{description}</p>
          )}
        </div>

        {actionLabel && onAction && (
          <button
            type="button"
            className="section-card__action"
            onClick={onAction}
          >
            {actionLabel}
          </button>
        )}
      </header>

      <div className="section-card__content">
        {children}
      </div>

      {footer && (
        <footer className="section-card__footer">
          {footer}
        </footer>
      )}
    </section>
  );
}
