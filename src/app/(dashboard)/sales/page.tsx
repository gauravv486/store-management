import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getSalesOrders } from "@/modules/sales/actions";
import { hasPermission, isSuperAdmin } from "@/lib/permissions";
import { SalesClient } from "./SalesClient";
import prisma from "@/lib/prisma";

export default async function SalesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; search?: string; status?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!hasPermission(user.role, "sales", "view")) redirect("/");

  const params = await searchParams;
  const page = Number(params.page) || 1;
  const search = params.search || "";
  const status = params.status || "";

  const result = await getSalesOrders(page, search, status);

  // Get products and customers for the create form
  const companyFilter = !isSuperAdmin(user.role) && user.companyId
    ? { companyId: user.companyId }
    : {};

  const [products, customers] = await Promise.all([
    prisma.product.findMany({
      where: { ...companyFilter, isActive: true, stock: { gt: 0 } },
      select: { id: true, name: true, price: true, stock: true, unit: true },
      orderBy: { name: "asc" },
    }),
    prisma.customer.findMany({
      where: companyFilter,
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <SalesClient
      orders={result.success ? result.data : undefined}
      products={products}
      customers={customers}
      currentUser={user}
      search={search}
      statusFilter={status}
    />
  );
}
