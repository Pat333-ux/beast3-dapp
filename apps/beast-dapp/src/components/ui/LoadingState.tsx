
import React from "react";

interface LoadingStateProps {
  title?: string;
  message?: string;
  size?: "small" | "medium" | "large";
  fullScreen?: boolean;
  showSpinner?: boolean;
}

export default function LoadingState({
  title = "Loading",
  message = "Please wait while BEAST 3.0 retrieves your information.",
  size = "medium",
  fullScreen = false,
  showSpinner = true,
}: LoadingStateProps) {
  return (
    <section
      className={[
        "loading-state",
        `loading-state--${size}`,
        fullScreen ? "loading-state--fullscreen" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      {showSpinner && (
        <div
          className="loading-state__spinner"
          aria-hidden="true"
        />
      )}

      <div className="loading-state__content">
        <h2>{title}</h2>
        <p>{message}</p>
      </div>
    </section>
  );
}
