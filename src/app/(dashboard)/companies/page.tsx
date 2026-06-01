import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { isSuperAdmin } from "@/lib/permissions";
import { getCompanies } from "@/modules/company/actions";
import { CompaniesClient } from "./CompaniesClient";

export default async function CompaniesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!isSuperAdmin(user.role)) redirect("/");

  const result = await getCompanies();

  return <CompaniesClient companies={result.data || []} />;
}
