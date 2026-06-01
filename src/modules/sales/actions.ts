"use server";

import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission, isSuperAdmin } from "@/lib/permissions";
import type { ActionResponse } from "@/types";
import { ITEMS_PER_PAGE } from "@/lib/constants";
import { OrderStatus } from "../../../generated/prisma";

function generateOrderNumber(): string {
  const prefix = "SO";
  const date = new Date();
  const y = date.getFullYear().toString().slice(-2);
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${y}${m}-${rand}`;
}

export async function getSalesOrders(page: number = 1, search: string = "", status?: string) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, "sales", "view")) {
    return { success: false, error: "Unauthorized" };
  }

  const where: Record<string, unknown> = {};
  if (!isSuperAdmin(user.role)) {
    where.companyId = user.companyId;
  }

  if (status && status !== "all") {
    where.status = status;
  }

  if (search) {
    where.OR = [
      { orderNumber: { contains: search, mode: "insensitive" } },
      { customer: { name: { contains: search, mode: "insensitive" } } },
    ];
  }

  const [orders, total] = await Promise.all([
    prisma.salesOrder.findMany({
      where: where as any,
      include: {
        customer: { select: { name: true } },
        user: { select: { name: true } },
        items: { include: { product: { select: { name: true } } } },
        company: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * ITEMS_PER_PAGE,
      take: ITEMS_PER_PAGE,
    }),
    prisma.salesOrder.count({ where: where as any }),
  ]);

  return {
    success: true,
    data: {
      data: orders,
      total,
      page,
      limit: ITEMS_PER_PAGE,
      totalPages: Math.ceil(total / ITEMS_PER_PAGE),
    },
  };
}

export async function getSalesOrderById(id: string) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, "sales", "view")) {
    return { success: false, error: "Unauthorized" };
  }

  const order = await prisma.salesOrder.findUnique({
    where: { id },
    include: {
      customer: true,
      user: { select: { name: true, email: true } },
      items: { include: { product: true } },
      company: { select: { name: true } },
    },
  });

  if (!order) return { success: false, error: "Order not found" };

  if (!isSuperAdmin(user.role) && order.companyId !== user.companyId) {
    return { success: false, error: "Unauthorized" };
  }

  return { success: true, data: order };
}

export async function createSalesOrder(jsonData: string): Promise<ActionResponse> {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, "sales", "create")) {
    return { success: false, error: "Unauthorized" };
  }

  const companyId = user.companyId;
  if (!companyId && !isSuperAdmin(user.role)) {
    return { success: false, error: "No company assigned" };
  }

  try {
    const parsed = JSON.parse(jsonData);
    const items = parsed.items as {
      productId: string;
      quantity: number;
      unitPrice: number;
    }[];

    if (!items || items.length === 0) {
      return { success: false, error: "At least one item is required" };
    }

    const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const tax = Number(parsed.tax) || 0;
    const discount = Number(parsed.discount) || 0;
    const total = subtotal + tax - discount;

    const targetCompanyId = isSuperAdmin(user.role)
      ? parsed.companyId || companyId
      : companyId;

    if (!targetCompanyId) {
      return { success: false, error: "Company required" };
    }

    const order = await prisma.salesOrder.create({
      data: {
        orderNumber: generateOrderNumber(),
        customerId: parsed.customerId || null,
        userId: user.id,
        companyId: targetCompanyId,
        status: "draft",
        subtotal,
        tax,
        discount,
        total,
        notes: parsed.notes || null,
        items: {
          create: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            total: item.quantity * item.unitPrice,
          })),
        },
      },
    });

    // Decrement stock for each item
    for (const item of items) {
      await prisma.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    return { success: true, data: order };
  } catch (error) {
    return { success: false, error: "Failed to create sales order" };
  }
}

export async function updateOrderStatus(
  id: string,
  status: string
): Promise<ActionResponse> {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, "sales", "edit")) {
    return { success: false, error: "Unauthorized" };
  }

  await prisma.salesOrder.update({
    where: { id },
    data: { status: status as OrderStatus },
  });

  return { success: true };
}

export async function deleteSalesOrder(id: string): Promise<ActionResponse> {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, "sales", "delete")) {
    return { success: false, error: "Unauthorized" };
  }

  // Restore stock before deleting
  const order = await prisma.salesOrder.findUnique({
    where: { id },
    include: { items: true },
  });

  if (order) {
    for (const item of order.items) {
      await prisma.product.update({
        where: { id: item.productId },
        data: { stock: { increment: item.quantity } },
      });
    }
  }

  await prisma.salesOrderItem.deleteMany({ where: { salesOrderId: id } });
  await prisma.salesOrder.delete({ where: { id } });

  return { success: true };
}
