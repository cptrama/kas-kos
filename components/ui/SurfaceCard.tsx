import type { ReactNode } from "react";

export type SurfaceElevation = "flat" | "subtle" | "elevated" | "interactive";
export type SurfacePadding = "none" | "sm" | "md" | "lg";

interface SurfaceCardProps {
  children: ReactNode;
  elevation?: SurfaceElevation;
  padding?: SurfacePadding;
  accentTop?: "brand" | "success" | "warning" | "danger" | "info";
  className?: string;
}

const ELEVATION_CLASSES: Record<SurfaceElevation, string> = {
  flat: "kk-surface",
  subtle: "kk-surface-subtle",
  elevated: "kk-surface-elevated",
  interactive: "kk-surface-interactive",
};

const PADDING_CLASSES: Record<SurfacePadding, string> = {
  none: "",
  sm: "p-3",
  md: "p-4",
  lg: "p-4 p-md-5",
};

const ACCENT_CLASSES: Record<NonNullable<SurfaceCardProps["accentTop"]>, string> = {
  brand: "bg-teal",
  success: "bg-green",
  warning: "bg-yellow",
  danger: "bg-danger",
  info: "bg-blue",
};

/**
 * Kontainer permukaan standar KasKos dengan hirarki elevasi yang jelas
 * (menghindari seluruh elemen tampil seragam dengan shadow identik).
 */
export function SurfaceCard({
  children,
  elevation = "flat",
  padding = "md",
  accentTop,
  className = "",
}: SurfaceCardProps) {
  return (
    <div className={`${ELEVATION_CLASSES[elevation]} overflow-hidden ${className}`.trim()}>
      {accentTop && <div className={`card-status-top ${ACCENT_CLASSES[accentTop]}`} />}
      <div className={PADDING_CLASSES[padding]}>{children}</div>
    </div>
  );
}
