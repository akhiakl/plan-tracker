import * as React from "react";
import { cn } from "@/lib/utils";

interface ProgressRingProps extends React.ComponentProps<"svg"> {
  /** 0–100 */
  value: number;
  size?: number;
  strokeWidth?: number;
}

/** Circular progress indicator used in day details. */
export function ProgressRing({
  value,
  size = 56,
  strokeWidth = 5,
  className,
  ...props
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, value));
  const offset = circumference * (1 - clamped / 100);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={cn("-rotate-90", className)}
      role="img"
      aria-label={`${clamped}% complete`}
      {...props}
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="var(--muted)"
        strokeWidth={strokeWidth}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={clamped === 100 ? "var(--success)" : "var(--warning)"}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        className="transition-[stroke-dashoffset,stroke] duration-500 ease-out"
      />
    </svg>
  );
}
