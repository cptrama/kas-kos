import type { ReactNode } from "react";
import Link from "next/link";
import { IconArrowLeft, IconShieldLock } from "@tabler/icons-react";
import BrandLogo from "@/components/BrandLogo";
import ThemeToggle from "@/components/ThemeToggle";
import { SurfaceCard } from "@/components/ui/SurfaceCard";

interface AuthShellProps {
  tagline: string;
  title: string;
  subtitle: string;
  securityNote: string;
  footer: ReactNode;
  maxWidth?: string;
  children: ReactNode;
}

/**
 * Kerangka halaman autentikasi bersama (/login & /register) yang konsisten dengan
 * Design System KasKos, mendukung Light/Dark mode, aksesibilitas keyboard, dan fokus bersih.
 */
export default function AuthShell({
  tagline,
  title,
  subtitle,
  securityNote,
  footer,
  maxWidth = "460px",
  children,
}: AuthShellProps) {
  return (
    <div className="page min-vh-100 d-flex flex-column">
      <a href="#main-content" className="kk-skip-link">
        Lewati ke formulir
      </a>

      {/* Minimal Top Bar */}
      <header className="container-xl py-3 d-flex align-items-center justify-content-between">
        <Link
          href="/"
          className="kk-nav-link d-inline-flex align-items-center gap-1"
          style={{ minHeight: "40px" }}
        >
          <IconArrowLeft size={16} />
          <span>Halaman Utama</span>
        </Link>
        <ThemeToggle />
      </header>

      {/* Main Auth Container */}
      <main
        id="main-content"
        className="flex-grow-1 d-flex align-items-center justify-content-center px-3 py-4"
      >
        <div className="w-100" style={{ maxWidth }}>
          <div className="text-center mb-4">
            <BrandLogo href="/" size={40} />
            <p className="text-secondary small mt-2 mb-0">{tagline}</p>
          </div>

          <SurfaceCard elevation="elevated" padding="none">
            <div className="p-4 p-sm-5">
              <div className="text-center mb-4">
                <h1 className="h2 fw-bold text-dark mb-1">{title}</h1>
                <p className="text-secondary small mb-0">{subtitle}</p>
              </div>

              {children}
            </div>

            <div className="kk-surface-subtle rounded-0 border-0 border-top px-4 py-3 text-center small text-secondary">
              {footer}
            </div>
          </SurfaceCard>

          <div className="d-flex align-items-center justify-content-center gap-1 text-muted small mt-4 text-center">
            <IconShieldLock size={15} className="text-teal flex-shrink-0" />
            <span>{securityNote}</span>
          </div>
        </div>
      </main>
    </div>
  );
}
