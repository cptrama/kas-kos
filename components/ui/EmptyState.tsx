import type { ReactNode } from "react";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  tone?: "neutral" | "danger";
  className?: string;
}

/**
 * Tampilan konsisten untuk kondisi kosong, hasil pencarian nihil, maupun error state.
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  tone = "neutral",
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`text-center p-4 p-md-5 rounded border ${
        tone === "danger" ? "border-danger-subtle" : "border-dashed"
      } kk-surface-subtle ${className}`.trim()}
    >
      {icon && (
        <div
          className={`avatar avatar-lg rounded-circle mx-auto mb-3 ${
            tone === "danger" ? "bg-danger-lt text-danger" : "bg-white text-secondary border"
          }`}
        >
          {icon}
        </div>
      )}
      <h3 className="fw-bold fs-3 text-dark mb-1">{title}</h3>
      <p className="text-secondary small mx-auto mb-0" style={{ maxWidth: "440px" }}>
        {description}
      </p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
