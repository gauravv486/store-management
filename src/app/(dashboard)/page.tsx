import { getDashboardStats } from "@/modules/dashboard/actions";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { DashboardClient } from "./DashboardClient";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const result = await getDashboardStats();
  const stats = result.data;

  return <DashboardClient stats={stats} user={user} />;
}
