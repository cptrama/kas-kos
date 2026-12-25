import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "outline-primary" | "danger" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

interface ActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  loadingText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "btn btn-teal",
  secondary: "btn btn-outline-secondary",
  "outline-primary": "btn btn-outline-teal",
  danger: "btn btn-danger",
  ghost: "btn btn-ghost-secondary",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "btn-sm",
  md: "kk-btn-md",
  lg: "kk-btn-lg",
};

/**
 * Tombol standar KasKos dengan target sentuh nyaman, state loading jelas,
 * dan kontras warna terverifikasi WCAG AA.
 */
export function ActionButton({
  variant = "primary",
  size = "md",
  isLoading = false,
  loadingText,
  leftIcon,
  rightIcon,
  fullWidth = false,
  disabled,
  className = "",
  children,
  type = "button",
  ...rest
}: ActionButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`${VARIANT_CLASSES[variant]} kk-btn ${SIZE_CLASSES[size]} ${
        fullWidth ? "w-100" : ""
      } ${className}`.trim()}
      {...rest}
    >
      {isLoading ? (
        <>
          <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
          <span>{loadingText || children}</span>
        </>
      ) : (
        <>
          {leftIcon}
          <span>{children}</span>
          {rightIcon}
        </>
      )}
    </button>
  );
}
