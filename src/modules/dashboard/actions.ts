"use server";

import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { isSuperAdmin } from "@/lib/permissions";
import type { DashboardStats, ActionResponse } from "@/types";

export async function getDashboardStats(): Promise<ActionResponse<DashboardStats>> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Unauthorized" };

  const companyFilter = !isSuperAdmin(user.role) && user.companyId
    ? { companyId: user.companyId }
    : {};

  const [
    totalProducts,
    totalCustomers,
    totalOrders,
    lowStockProducts,
    revenueAgg,
    recentOrders,
    allOrders,
    topProductItems,
  ] = await Promise.all([
    prisma.product.count({ where: { ...companyFilter, isActive: true } }),
    prisma.customer.count({ where: companyFilter }),
    prisma.salesOrder.count({ where: companyFilter }),
    prisma.product.count({
      where: { ...companyFilter, isActive: true, stock: { lte: 5 } },
    }),
    prisma.salesOrder.aggregate({
      where: { ...companyFilter, status: { not: "cancelled" } },
      _sum: { total: true },
    }),
    prisma.salesOrder.count({
      where: {
        ...companyFilter,
        createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
    }),
    prisma.salesOrder.findMany({
      where: { ...companyFilter, status: { not: "cancelled" } },
      select: { total: true, status: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      take: 500,
    }),
    prisma.salesOrderItem.findMany({
      where: companyFilter.companyId
        ? { salesOrder: { companyId: companyFilter.companyId } }
        : {},
      select: {
        quantity: true,
        total: true,
        product: { select: { name: true } },
      },
      take: 500,
    }),
  ]);

  const totalRevenue = revenueAgg._sum.total || 0;

  // Monthly revenue (last 6 months)
  const monthlyRevenue: { month: string; revenue: number }[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthStr = d.toLocaleString("default", { month: "short", year: "2-digit" });
    const nextMonth = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    const rev = allOrders
      .filter((o) => o.createdAt >= d && o.createdAt < nextMonth)
      .reduce((sum, o) => sum + o.total, 0);
    monthlyRevenue.push({ month: monthStr, revenue: rev });
  }

  // Orders by status
  const statusCounts: Record<string, number> = {};
  allOrders.forEach((o) => {
    statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
  });
  const ordersByStatus = Object.entries(statusCounts).map(([status, count]) => ({
    status,
    count,
  }));

  // Top products
  const productMap: Record<string, { name: string; quantity: number; revenue: number }> = {};
  topProductItems.forEach((item) => {
    const name = item.product.name;
    if (!productMap[name]) productMap[name] = { name, quantity: 0, revenue: 0 };
    productMap[name].quantity += item.quantity;
    productMap[name].revenue += item.total;
  });
  const topProducts = Object.values(productMap)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  return {
    success: true,
    data: {
      totalProducts,
      totalCustomers,
      totalOrders,
      totalRevenue,
      lowStockProducts,
      recentOrders,
      monthlyRevenue,
      ordersByStatus,
      topProducts,
    },
  };
}
