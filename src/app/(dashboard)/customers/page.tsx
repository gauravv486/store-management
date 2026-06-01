import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getCustomers } from "@/modules/customer/actions";
import { hasPermission } from "@/lib/permissions";
import { CustomersClient } from "./CustomersClient";

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; search?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!hasPermission(user.role, "customers", "view")) redirect("/");

  const params = await searchParams;
  const page = Number(params.page) || 1;
  const search = params.search || "";

  const result = await getCustomers(page, search);

  return (
    <CustomersClient
      customers={result.success ? result.data : undefined}
      currentUser={user}
      search={search}
    />
  );
}
