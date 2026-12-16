
import React, { useId, useState } from "react";

interface TooltipProps {
  content: string;
  children: React.ReactNode;
  position?: "top" | "bottom" | "left" | "right";
}

export default function Tooltip({
  content,
  children,
  position = "top",
}: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const tooltipId = useId();

  return (
    <span
      className={`tooltip tooltip--${position}`}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      <span
        className="tooltip__trigger"
        tabIndex={0}
        aria-describedby={visible ? tooltipId : undefined}
      >
        {children}
      </span>

      {visible && (
        <span
          id={tooltipId}
          className="tooltip__content"
          role="tooltip"
        >
          {content}
        </span>
      )}
    </span>
  );
}
