import type { ReactNode } from "react";

export type StatusTone = "success" | "warning" | "danger" | "info" | "neutral";

interface StatusBadgeProps {
  tone?: StatusTone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<StatusTone, string> = {
  success: "kk-badge-success",
  warning: "kk-badge-warning",
  danger: "kk-badge-danger",
  info: "kk-badge-info",
  neutral: "kk-badge-neutral",
};

/**
 * Penanda status aksesibel (berbentuk persegi panjang radius 6px, tanpa kapsul/pill
 * dan tanpa titik dekoratif, selalu menyandingkan label teks yang jelas).
 */
export function StatusBadge({
  tone = "neutral",
  icon,
  children,
  className = "",
}: StatusBadgeProps) {
  return (
    <span className={`kk-badge ${TONE_CLASSES[tone]} ${className}`.trim()}>
      {icon}
      <span>{children}</span>
    </span>
  );
}
