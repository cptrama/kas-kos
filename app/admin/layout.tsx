import { redirect } from "next/navigation";
import { getCurrentUserProfile } from "@/app/actions/auth";
import AppShell from "@/components/layout/AppShell";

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
    <AppShell
      brandHref="/admin"
      currentArea="admin"
      isSuperAdmin={true}
      userName={profile.full_name || "Super Admin"}
      userSubtitle="Administrator Platform"
      footerText="Panel Monitoring Super Admin"
    >
      {children}
    </AppShell>
  );
}
