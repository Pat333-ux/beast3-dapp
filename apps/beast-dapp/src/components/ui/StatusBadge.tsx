
import React from "react";

export type StatusType =
  | "active"
  | "pending"
  | "approved"
  | "rejected"
  | "completed"
  | "failed"
  | "inactive"
  | "processing"
  | "under-review"
  | "suspended";

interface StatusBadgeProps {
  status: StatusType;
  label?: string;
  size?: "small" | "medium" | "large";
  showDot?: boolean;
}

const STATUS_LABELS: Record<StatusType, string> = {
  active: "Active",
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  completed: "Completed",
  failed: "Failed",
  inactive: "Inactive",
  processing: "Processing",
  "under-review": "Under Review",
  suspended: "Suspended",
};

export default function StatusBadge({
  status,
  label,
  size = "medium",
  showDot = true,
}: StatusBadgeProps) {
  return (
    <span
      className={[
        "status-badge",
        `status-badge--${status}`,
        `status-badge--${size}`,
      ].join(" ")}
      role="status"
    >
      {showDot && (
        <span
          className="status-badge__dot"
          aria-hidden="true"
        />
      )}

      <span className="status-badge__label">
        {label || STATUS_LABELS[status]}
      </span>
    </span>
  );
}
