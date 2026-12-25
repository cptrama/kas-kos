import { redirect } from "next/navigation";
import { getCurrentUserProfile } from "@/app/actions/auth";
import AppShell from "@/components/layout/AppShell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getCurrentUserProfile();

  if (!profile) {
    redirect("/login");
  }

  // Pisahkan tegas peran: Super Admin hanya mengelola platform di /admin
  if (profile.role === "super_admin") {
    redirect("/admin");
  }

  return (
    <AppShell
      brandHref="/dashboard"
      currentArea="dashboard"
      userName={profile.full_name || "Anak Kos"}
      userSubtitle={profile.phone_number || "Penghuni Kos"}
      footerText="Kelola Kas & Tagihan Patungan Anak Kos"
    >
      {children}
    </AppShell>
  );
}
