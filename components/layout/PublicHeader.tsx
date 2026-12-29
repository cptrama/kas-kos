"use client";

import { useState } from "react";
import Link from "next/link";
import { IconMenu2, IconX } from "@tabler/icons-react";
import BrandLogo from "@/components/BrandLogo";
import ThemeToggle from "@/components/ThemeToggle";

const NAV_ITEMS = [
  { href: "#fitur", label: "Fitur Utama" },
  { href: "#cara-kerja", label: "Cara Kerja" },
  { href: "#komparasi", label: "Perbandingan" },
  { href: "#faq", label: "FAQ" },
];

/**
 * Header halaman publik (Landing Page) yang selaras dengan token Design System
 * serta menyediakan menu navigasi responsif untuk perangkat mobile.
 */
export default function PublicHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <a href="#main-content" className="kk-skip-link">
        Lewati ke konten utama
      </a>

      <header className="kk-app-header sticky-top">
        <div className="container-xl">
          <div className="d-flex align-items-center justify-content-between gap-2 py-2" style={{ minHeight: "64px" }}>
            <BrandLogo href="/" size={32} />

            <nav aria-label="Navigasi Halaman Utama" className="d-none d-lg-flex align-items-center gap-1">
              {NAV_ITEMS.map((item) => (
                <a key={item.href} href={item.href} className="kk-nav-link text-nowrap">
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="d-flex align-items-center gap-2 flex-shrink-0">
              <ThemeToggle />
              <Link href="/login" className="btn btn-outline-secondary kk-btn kk-btn-compact text-nowrap">
                Masuk
              </Link>
              <Link href="/register" className="btn btn-teal kk-btn kk-btn-compact text-nowrap d-none d-sm-inline-flex">
                Daftar Gratis
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="btn btn-ghost-secondary kk-icon-btn d-lg-none"
                aria-expanded={mobileOpen}
                aria-controls="kk-public-mobile-nav"
                aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              >
                {mobileOpen ? <IconX size={19} /> : <IconMenu2 size={19} />}
              </button>
            </div>
          </div>
        </div>

        {mobileOpen && (
          <div
            id="kk-public-mobile-nav"
            className="d-lg-none border-top px-3 py-3 kk-panel-reveal"
            style={{ backgroundColor: "var(--kk-bg-subtle)" }}
          >
            <nav aria-label="Navigasi Mobile" className="container-xl px-0 d-flex flex-column gap-1">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="kk-nav-link w-100"
                  style={{ minHeight: "44px" }}
                >
                  {item.label}
                </a>
              ))}
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="btn btn-teal kk-btn kk-btn-md w-100 mt-2 d-sm-none"
              >
                Daftar Gratis
              </Link>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
