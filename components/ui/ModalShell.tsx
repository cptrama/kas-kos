"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

export type ModalSize = "sm" | "md" | "lg";

interface ModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  headerIcon?: ReactNode;
  size?: ModalSize;
  statusAccent?: "brand" | "danger" | "warning" | "success";
  isBusy?: boolean;
  footer?: ReactNode;
  children: ReactNode;
}

const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: "modal-sm",
  md: "",
  lg: "modal-lg",
};

const ACCENT_CLASSES: Record<NonNullable<ModalShellProps["statusAccent"]>, string> = {
  brand: "bg-teal",
  danger: "bg-danger",
  warning: "bg-yellow",
  success: "bg-green",
};

/**
 * Kerangka modal aksesibel bersama: mendukung penutupan via tombol Escape,
 * penutupan klik backdrop saat tidak sibuk, atribut ARIA lengkap, dan fokus awal.
 */
export function ModalShell({
  isOpen,
  onClose,
  title,
  subtitle,
  headerIcon,
  size = "md",
  statusAccent,
  isBusy = false,
  footer,
  children,
}: ModalShellProps) {
  const titleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const previousActive = document.activeElement as HTMLElement | null;
    const rafId = requestAnimationFrame(() => closeButtonRef.current?.focus());

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isBusy) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", handleKeyDown);
      previousActive?.focus?.();
    };
  }, [isOpen, isBusy, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal modal-blur fade show d-block kk-modal-backdrop"
      style={{ backgroundColor: "rgba(9, 14, 26, 0.58)", zIndex: 1055 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(event) => {
        if (event.target === event.currentTarget && !isBusy) {
          onClose();
        }
      }}
    >
      <div className={`modal-dialog modal-dialog-centered kk-modal-dialog ${SIZE_CLASSES[size]}`.trim()}>
        <div className="modal-content shadow-lg border-0 overflow-hidden" style={{ borderRadius: "var(--kk-radius-xl)" }}>
          {statusAccent && <div className={`modal-status ${ACCENT_CLASSES[statusAccent]}`} />}

          <div className="modal-header border-bottom px-4 py-3">
            <div className="d-flex align-items-center gap-2 min-w-0">
              {headerIcon}
              <div className="min-w-0">
                <h2 id={titleId} className="modal-title fw-bold fs-3 m-0 text-truncate">
                  {title}
                </h2>
                {subtitle && <div className="text-secondary small">{subtitle}</div>}
              </div>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              className="btn-close"
              onClick={onClose}
              disabled={isBusy}
              aria-label="Tutup dialog"
            />
          </div>

          <div className="modal-body p-4">{children}</div>

          {footer && <div className="modal-footer border-top bg-light px-4 py-3">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
