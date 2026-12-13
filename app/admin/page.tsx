import { redirect } from "next/navigation";
import { getCurrentUserProfile } from "@/app/actions/auth";
import { getSuperAdminOverviewData } from "@/app/actions/admin";
import SuperAdminWorkspace from "@/components/admin/SuperAdminWorkspace";

export default async function AdminPage() {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    redirect("/login");
  }
  if (profile.role !== "super_admin") {
    redirect("/dashboard");
  }

  const data = await getSuperAdminOverviewData();
  if (!data) {
    redirect("/dashboard");
  }

  return (
    <SuperAdminWorkspace
      currentUserId={profile.id}
      initialData={data}
    />
  );
}
