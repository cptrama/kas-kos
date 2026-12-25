import type { ReactNode } from "react";

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string | null;
  rightLabel?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * Pembungkus field formulir dengan label eksplisit, penanda wajib,
 * teks bantuan, serta error level field yang aksesibel.
 */
export function FormField({
  id,
  label,
  required = false,
  hint,
  error,
  rightLabel,
  children,
  className = "mb-3",
}: FormFieldProps) {
  return (
    <div className={className}>
      <div className="d-flex justify-content-between align-items-center mb-1 gap-2">
        <label htmlFor={id} className="form-label fw-semibold text-dark m-0">
          {label}
          {required && (
            <span className="text-danger ms-1" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {rightLabel}
      </div>

      {children}

      {error ? (
        <div id={`${id}-error`} className="text-danger small mt-1 fw-medium" role="alert">
          {error}
        </div>
      ) : (
        hint && (
          <div id={`${id}-hint`} className="form-text text-muted small mt-1">
            {hint}
          </div>
        )
      )}
    </div>
  );
}
