
import React, { useEffect } from "react";

export type ToastType =
  | "success"
  | "error"
  | "warning"
  | "info";

interface ToastProps {
  open: boolean;
  message: string;
  title?: string;
  type?: ToastType;
  duration?: number;
  onClose: () => void;
}

const TOAST_ICONS: Record<ToastType, string> = {
  success: "✓",
  error: "×",
  warning: "!",
  info: "i",
};

export default function Toast({
  open,
  message,
  title,
  type = "info",
  duration = 4000,
  onClose,
}: ToastProps) {
  useEffect(() => {
    if (!open || duration <= 0) return;

    const timer = window.setTimeout(() => {
      onClose();
    }, duration);

    return () => {
      window.clearTimeout(timer);
    };
  }, [open, duration, onClose]);

  if (!open) return null;

  return (
    <div
      className={`toast toast--${type}`}
      role={type === "error" ? "alert" : "status"}
      aria-live={type === "error" ? "assertive" : "polite"}
    >
      <span
        className="toast__icon"
        aria-hidden="true"
      >
        {TOAST_ICONS[type]}
      </span>

      <div className="toast__content">
        {title && <strong>{title}</strong>}
        <p>{message}</p>
      </div>

      <button
        type="button"
        className="toast__close"
        onClick={onClose}
        aria-label="Dismiss notification"
      >
        ×
      </button>
    </div>
  );
}
