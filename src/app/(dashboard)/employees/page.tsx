import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getEmployees } from "@/modules/employee/actions";
import { hasPermission, isSuperAdmin } from "@/lib/permissions";
import { EmployeesClient } from "./EmployeesClient";
import prisma from "@/lib/prisma";

export default async function EmployeesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; search?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!hasPermission(user.role, "employees", "view")) redirect("/");

  const params = await searchParams;
  const page = Number(params.page) || 1;
  const search = params.search || "";

  const result = await getEmployees(page, search);

  // Get users without employee profiles for the create form
  const where: any = { employee: null, isActive: true };
  if (!isSuperAdmin(user.role)) {
    where.companyId = user.companyId;
  }

  const availableUsers = await prisma.user.findMany({
    where,
    select: { id: true, name: true, email: true },
    take: 50,
  });

  return (
    <EmployeesClient
      employees={result.success ? result.data : undefined}
      availableUsers={availableUsers}
      currentUser={user}
      search={search}
    />
  );
}
