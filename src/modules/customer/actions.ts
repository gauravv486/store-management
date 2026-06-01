"use server";

import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission, isSuperAdmin } from "@/lib/permissions";
import { customerSchema } from "./schemas";
import type { ActionResponse } from "@/types";
import { ITEMS_PER_PAGE } from "@/lib/constants";

export async function getCustomers(page: number = 1, search: string = "") {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, "customers", "view")) {
    return { success: false, error: "Unauthorized" };
  }

  const where: Record<string, unknown> = {};
  if (!isSuperAdmin(user.role)) {
    where.companyId = user.companyId;
  }

  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
      { phone: { contains: search, mode: "insensitive" } },
    ];
  }

  const [customers, total] = await Promise.all([
    prisma.customer.findMany({
      where: where as any,
      include: { company: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * ITEMS_PER_PAGE,
      take: ITEMS_PER_PAGE,
    }),
    prisma.customer.count({ where: where as any }),
  ]);

  return {
    success: true,
    data: {
      data: customers,
      total,
      page,
      limit: ITEMS_PER_PAGE,
      totalPages: Math.ceil(total / ITEMS_PER_PAGE),
    },
  };
}

export async function createCustomer(formData: FormData): Promise<ActionResponse> {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, "customers", "create")) {
    return { success: false, error: "Unauthorized" };
  }

  const companyId = isSuperAdmin(user.role)
    ? (formData.get("companyId") as string) || user.companyId
    : user.companyId;

  if (!companyId) return { success: false, error: "Company required" };

  const raw = {
    name: formData.get("name") as string,
    email: (formData.get("email") as string) || undefined,
    phone: (formData.get("phone") as string) || undefined,
    address: (formData.get("address") as string) || undefined,
    city: (formData.get("city") as string) || undefined,
    state: (formData.get("state") as string) || undefined,
    gstin: (formData.get("gstin") as string) || undefined,
  };

  const parsed = customerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  await prisma.customer.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email || null,
      phone: parsed.data.phone || null,
      address: parsed.data.address || null,
      city: parsed.data.city || null,
      state: parsed.data.state || null,
      gstin: parsed.data.gstin || null,
      companyId,
    },
  });

  return { success: true };
}

export async function updateCustomer(
  id: string,
  formData: FormData
): Promise<ActionResponse> {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, "customers", "edit")) {
    return { success: false, error: "Unauthorized" };
  }

  const data: Record<string, unknown> = {};
  const fields = ["name", "email", "phone", "address", "city", "state", "gstin"];
  fields.forEach((f) => {
    const val = formData.get(f);
    if (val !== null) data[f] = val || null;
  });

  await prisma.customer.update({ where: { id }, data: data as any });
  return { success: true };
}

export async function deleteCustomer(id: string): Promise<ActionResponse> {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, "customers", "delete")) {
    return { success: false, error: "Unauthorized" };
  }

  await prisma.customer.delete({ where: { id } });
  return { success: true };
}
