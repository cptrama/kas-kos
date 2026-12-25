"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import {
  IconLayoutDashboard,
  IconShieldCheck,
  IconUser,
  IconMenu2,
  IconX,
} from "@tabler/icons-react";
import BrandLogo from "@/components/BrandLogo";
import ThemeToggle from "@/components/ThemeToggle";
import LogoutButton from "@/components/dashboard/LogoutButton";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface AppShellProps {
  brandHref: string;
  currentArea: "dashboard" | "admin";
  isSuperAdmin: boolean;
  userName: string;
  userSubtitle: string;
  footerText: string;
  children: ReactNode;
}

/**
 * Kerangka layout utama terautentikasi untuk Dashboard Kos & Panel Super Admin.
 * Menjamin konsistensi header, navigasi responsif, footer, dan aksesibilitas keyboard.
 */
export default function AppShell({
  brandHref,
  currentArea,
  isSuperAdmin,
  userName,
  userSubtitle,
  footerText,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="page min-vh-100 d-flex flex-column">
      <a href="#main-content" className="kk-skip-link">
        Lewati ke konten utama
      </a>

      {/* Header Global */}
      <header className="kk-app-header sticky-top">
        <div className="container-xl">
          <div className="d-flex align-items-center justify-content-between gap-2 py-2" style={{ minHeight: "60px" }}>
            {/* Brand & Area Badge */}
            <div className="d-flex align-items-center gap-2 gap-sm-3 min-w-0">
              <BrandLogo href={brandHref} size={40} />
              {currentArea === "admin" && (
                <StatusBadge
                  tone="success"
                  icon={<IconShieldCheck size={14} />}
                  className="d-none d-sm-inline-flex"
                >
                  Super Admin
                </StatusBadge>
              )}

              {/* Navigasi Desktop */}
              {isSuperAdmin && (
                <nav aria-label="Navigasi Area Utama" className="d-none d-md-flex align-items-center gap-1 ms-2">
                  <Link
                    href="/dashboard"
                    className={`kk-nav-link ${currentArea === "dashboard" ? "is-active" : ""}`}
                    aria-current={currentArea === "dashboard" ? "page" : undefined}
                  >
                    <IconLayoutDashboard size={17} />
                    <span>Dashboard Kos</span>
                  </Link>
                  <Link
                    href="/admin"
                    className={`kk-nav-link ${currentArea === "admin" ? "is-active" : ""}`}
                    aria-current={currentArea === "admin" ? "page" : undefined}
                  >
                    <IconShieldCheck size={17} />
                    <span>Super Admin</span>
                  </Link>
                </nav>
              )}
            </div>

            {/* Kontrol Kanan */}
            <div className="d-flex align-items-center gap-2 flex-shrink-0">
              <ThemeToggle />

              <div className="kk-user-pill d-none d-md-flex">
                <span
                  className={`avatar avatar-sm rounded-circle ${
                    currentArea === "admin" ? "bg-teal-lt text-teal" : "bg-green-lt text-green"
                  }`}
                >
                  <IconUser size={16} />
                </span>
                <div className="text-start lh-sm">
                  <div className="fw-semibold text-dark small">{userName}</div>
                  <div className="text-muted" style={{ fontSize: "11px" }}>
                    {userSubtitle}
                  </div>
                </div>
              </div>

              <LogoutButton />

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="btn btn-ghost-secondary kk-icon-btn d-md-none"
                aria-expanded={mobileMenuOpen}
                aria-controls="kk-mobile-drawer"
                aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              >
                {mobileMenuOpen ? <IconX size={19} /> : <IconMenu2 size={19} />}
              </button>
            </div>
          </div>
        </div>

        {/* Drawer Navigasi Mobile (< 768px) */}
        {mobileMenuOpen && (
          <div
            id="kk-mobile-drawer"
            className="d-md-none border-top px-3 py-3 kk-panel-reveal"
            style={{ backgroundColor: "var(--kk-bg-subtle)" }}
          >
            <div className="container-xl px-0 d-flex flex-column gap-2">
              <div className="d-flex align-items-center gap-2 pb-2 border-bottom">
                <span
                  className={`avatar avatar-sm rounded-circle ${
                    currentArea === "admin" ? "bg-teal-lt text-teal" : "bg-green-lt text-green"
                  }`}
                >
                  <IconUser size={16} />
                </span>
                <div className="min-w-0">
                  <div className="fw-semibold text-dark small text-truncate">{userName}</div>
                  <div className="text-muted" style={{ fontSize: "11px" }}>
                    {userSubtitle}
                  </div>
                </div>
              </div>

              <nav aria-label="Menu Mobile" className="d-flex flex-column gap-1 pt-1">
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`kk-nav-link w-100 ${currentArea === "dashboard" ? "is-active" : ""}`}
                  style={{ minHeight: "44px" }}
                  aria-current={currentArea === "dashboard" ? "page" : undefined}
                >
                  <IconLayoutDashboard size={18} />
                  <span>Dashboard Kos</span>
                </Link>

                {isSuperAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`kk-nav-link w-100 ${currentArea === "admin" ? "is-active" : ""}`}
                    style={{ minHeight: "44px" }}
                    aria-current={currentArea === "admin" ? "page" : undefined}
                  >
                    <IconShieldCheck size={18} />
                    <span>Panel Super Admin</span>
                  </Link>
                )}
              </nav>
            </div>
          </div>
        )}
      </header>

      {/* Konten Utama */}
      <main id="main-content" className="container-xl py-4 py-md-5 flex-grow-1 min-w-0">
        {children}
      </main>

      {/* Footer Konsisten */}
      <footer className="kk-app-footer d-print-none py-3 mt-auto">
        <div className="container-xl d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2 text-center text-sm-start">
          <div>&copy; {new Date().getFullYear()} KasKos</div>
          <div>{footerText}</div>
        </div>
      </footer>
    </div>
  );
}
