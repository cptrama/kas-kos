import { getCurrentUserProfile } from "@/app/actions/auth";
import AppShell from "@/components/layout/AppShell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getCurrentUserProfile();
  const isSuperAdmin = profile?.role === "super_admin";

  return (
    <AppShell
      brandHref="/dashboard"
      currentArea="dashboard"
      isSuperAdmin={isSuperAdmin}
      userName={profile?.full_name || "Anak Kos"}
      userSubtitle={profile?.phone_number || "Anggota"}
      footerText="Kelola Kas & Tagihan Patungan Anak Kos"
    >
      {children}
    </AppShell>
  );
}
