
import React from "react";

interface MetricCardProps {
  title: string;
  value: string | number;
  description?: string;
  trend?: {
    value: string;
    direction: "up" | "down" | "neutral";
    label?: string;
  };
  icon?: string;
  loading?: boolean;
}

export default function MetricCard({
  title,
  value,
  description,
  trend,
  icon,
  loading = false,
}: MetricCardProps) {
  return (
    <article className="metric-card">
      <div className="metric-card__header">
        <div>
          <h3>{title}</h3>
        </div>

        {icon && (
          <span
            className="metric-card__icon"
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
      </div>

      <div className="metric-card__value" aria-live="polite">
        {loading ? (
          <span className="metric-card__loading">
            Loading...
          </span>
        ) : (
          value
        )}
      </div>

      {description && !loading && (
        <p className="metric-card__description">
          {description}
        </p>
      )}

      {trend && !loading && (
        <div
          className={`metric-card__trend metric-card__trend--${trend.direction}`}
        >
          <span aria-hidden="true">
            {trend.direction === "up"
              ? "↑"
              : trend.direction === "down"
                ? "↓"
                : "—"}
          </span>

          <span>{trend.value}</span>

          {trend.label && (
            <span className="metric-card__trend-label">
              {trend.label}
            </span>
          )}
        </div>
      )}
    </article>
  );
}
