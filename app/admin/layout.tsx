import { redirect } from "next/navigation";
import Link from "next/link";
import { IconArrowLeft, IconShieldCheck, IconUser } from "@tabler/icons-react";
import { getCurrentUserProfile } from "@/app/actions/auth";
import ThemeToggle from "@/components/ThemeToggle";
import BrandLogo from "@/components/BrandLogo";
import LogoutButton from "@/components/dashboard/LogoutButton";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getCurrentUserProfile();

  if (!profile) {
    redirect("/login");
  }

  if (profile.role !== "super_admin") {
    redirect("/dashboard");
  }

  return (
    <div className="page bg-light min-vh-100 d-flex flex-column">
      {/* Top Navbar */}
      <header className="navbar navbar-expand-md navbar-light bg-white border-bottom sticky-top">
        <div className="container-xl">
          <div className="d-flex align-items-center gap-2 gap-sm-3 min-w-0">
            <BrandLogo href="/admin" size={40} />
            <span className="badge bg-teal-lt text-teal fw-bold d-none d-sm-inline-flex align-items-center gap-1 px-2 py-1">
              <IconShieldCheck size={14} />
              <span>Super Admin</span>
            </span>
          </div>

          <div className="navbar-nav flex-row order-md-last align-items-center gap-2 gap-md-3">
            <Link
              href="/dashboard"
              className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1"
              title="Kembali ke Dashboard Kos"
            >
              <IconArrowLeft size={16} />
              <span className="d-none d-sm-inline">Dashboard Kos</span>
            </Link>

            <ThemeToggle />

            <div className="d-flex align-items-center gap-2">
              <span className="avatar avatar-sm bg-teal-lt rounded-circle">
                <IconUser size={18} />
              </span>
              <div className="d-none d-md-block text-start">
                <div className="fw-semibold text-dark small lh-1">
                  {profile.full_name || "Super Admin"}
                </div>
                <div className="text-muted" style={{ fontSize: "11px" }}>
                  Administrator Platform
                </div>
              </div>
            </div>

            <LogoutButton />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container-xl py-4 flex-grow-1 min-w-0">{children}</main>

      {/* Footer */}
      <footer className="footer footer-transparent d-print-none py-3 mt-auto border-top">
        <div className="container-xl text-center text-secondary small">
          © {new Date().getFullYear()} KasKos — Panel Monitoring Super Admin.
        </div>
      </footer>
    </div>
  );
}
