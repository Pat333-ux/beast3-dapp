
import React from "react";

interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  showPercentage?: boolean;
  showValues?: boolean;
  size?: "small" | "medium" | "large";
  variant?: "default" | "success" | "warning" | "danger";
}

export default function ProgressBar({
  value,
  max = 100,
  label,
  showPercentage = true,
  showValues = false,
  size = "medium",
  variant = "default",
}: ProgressBarProps) {
  const safeMax = Number.isFinite(max) && max > 0 ? max : 100;
  const safeValue = Number.isFinite(value) ? value : 0;
  const percentage = Math.min(
    100,
    Math.max(0, (safeValue / safeMax) * 100)
  );

  const displayValue = Math.max(0, safeValue);

  return (
    <div className={`progress-bar progress-bar--${size}`}>
      {(label || showPercentage) && (
        <div className="progress-bar__header">
          {label && (
            <span className="progress-bar__label">
              {label}
            </span>
          )}

          {showPercentage && (
            <span className="progress-bar__percentage">
              {Math.round(percentage)}%
            </span>
          )}
        </div>
      )}

      <div
        className="progress-bar__track"
        role="progressbar"
        aria-label={label || "Progress"}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={Math.min(displayValue, safeMax)}
      >
        <div
          className={[
            "progress-bar__fill",
            `progress-bar__fill--${variant}`,
          ].join(" ")}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {showValues && (
        <div className="progress-bar__values">
          {displayValue} / {safeMax}
        </div>
      )}
    </div>
  );
}
