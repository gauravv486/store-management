import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getUsers } from "@/modules/user/actions";
import { hasPermission, isSuperAdmin } from "@/lib/permissions";
import { UsersClient } from "./UsersClient";
import prisma from "@/lib/prisma";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; search?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!hasPermission(user.role, "users", "view")) redirect("/");

  const params = await searchParams;
  const page = Number(params.page) || 1;
  const search = params.search || "";

  const result = await getUsers(page, search);

  // Get companies for the create form (super admin only)
  let companies: { id: string; name: string }[] = [];
  if (isSuperAdmin(user.role)) {
    companies = await prisma.company.findMany({
      where: { isActive: true },
      select: { id: true, name: true },
    });
  }

  return (
    <UsersClient
      users={result.success ? result.data : undefined}
      companies={companies}
      currentUser={user}
      search={search}
    />
  );
}
