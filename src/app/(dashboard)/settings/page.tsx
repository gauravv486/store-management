import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { isCompanyAdmin } from "@/lib/permissions";
import { SettingsClient } from "./SettingsClient";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!isCompanyAdmin(user.role)) redirect("/");

  return <SettingsClient user={user} />;
}
