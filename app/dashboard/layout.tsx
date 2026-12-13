import { getCurrentUserProfile } from "@/app/actions/auth";
import Link from "next/link";
import { IconUser, IconShieldCheck } from "@tabler/icons-react";
import ThemeToggle from "@/components/ThemeToggle";
import BrandLogo from "@/components/BrandLogo";
import LogoutButton from "@/components/dashboard/LogoutButton";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getCurrentUserProfile();
  const isSuperAdmin = profile?.role === "super_admin";

  return (
    <div className="page bg-light min-vh-100">
      {/* Top Navbar */}
      <header className="navbar navbar-expand-md navbar-light bg-white border-bottom sticky-top">
        <div className="container-xl">
          <BrandLogo href="/dashboard" size={42} />

          <div className="navbar-nav flex-row order-md-last align-items-center gap-2 gap-md-3">
            {isSuperAdmin && (
              <Link
                href="/admin"
                className="btn btn-outline-teal btn-sm d-flex align-items-center gap-1"
                title="Buka Panel Super Admin"
              >
                <IconShieldCheck size={16} />
                <span className="d-none d-sm-inline">Super Admin</span>
              </Link>
            )}

            <ThemeToggle />

            <div className="d-flex align-items-center gap-2">
              <span className="avatar avatar-sm bg-green-lt rounded-circle">
                <IconUser size={18} />
              </span>
              <div className="d-none d-md-block text-start">
                <div className="fw-semibold text-dark">{profile?.full_name || "Anak Kos"}</div>
                <div className="small text-muted">{profile?.phone_number || "Anggota"}</div>
              </div>
            </div>

            <LogoutButton />
          </div>
        </div>
      </header>

      {/* Main Dashboard Content Area */}
      <main className="container-xl py-4">{children}</main>

      {/* Footer */}
      <footer className="footer footer-transparent d-print-none py-3 mt-auto border-top">
        <div className="container-xl text-center text-secondary small">
          © {new Date().getFullYear()} KasKos — Kelola Kas & Tagihan Patungan Anak Kos.
        </div>
      </footer>
    </div>
  );
}
