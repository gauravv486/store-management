"use server";

import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission, isSuperAdmin } from "@/lib/permissions";
import { employeeSchema } from "./schemas";
import type { ActionResponse } from "@/types";
import { ITEMS_PER_PAGE } from "@/lib/constants";

function generateEmployeeId(): string {
  const prefix = "EMP";
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${rand}`;
}

export async function getEmployees(page: number = 1, search: string = "") {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, "employees", "view")) {
    return { success: false, error: "Unauthorized" };
  }

  const where: Record<string, unknown> = {};
  if (!isSuperAdmin(user.role)) {
    where.companyId = user.companyId;
  }

  if (search) {
    where.OR = [
      { user: { name: { contains: search, mode: "insensitive" } } },
      { employeeId: { contains: search, mode: "insensitive" } },
      { department: { contains: search, mode: "insensitive" } },
    ];
  }

  const [employees, total] = await Promise.all([
    prisma.employee.findMany({
      where: where as any,
      include: {
        user: { select: { name: true, email: true, avatar: true } },
        company: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * ITEMS_PER_PAGE,
      take: ITEMS_PER_PAGE,
    }),
    prisma.employee.count({ where: where as any }),
  ]);

  return {
    success: true,
    data: {
      data: employees,
      total,
      page,
      limit: ITEMS_PER_PAGE,
      totalPages: Math.ceil(total / ITEMS_PER_PAGE),
    },
  };
}

export async function createEmployee(formData: FormData): Promise<ActionResponse> {
  const currentUser = await getCurrentUser();
  if (!currentUser || !hasPermission(currentUser.role, "employees", "create")) {
    return { success: false, error: "Unauthorized" };
  }

  const companyId = currentUser.companyId;
  if (!companyId && !isSuperAdmin(currentUser.role)) {
    return { success: false, error: "No company assigned" };
  }

  const raw = {
    userId: formData.get("userId") as string,
    department: (formData.get("department") as string) || undefined,
    designation: (formData.get("designation") as string) || undefined,
    phone: (formData.get("phone") as string) || undefined,
    address: (formData.get("address") as string) || undefined,
    salary: formData.get("salary") ? Number(formData.get("salary")) : undefined,
  };

  const parsed = employeeSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const existing = await prisma.employee.findUnique({
    where: { userId: parsed.data.userId },
  });
  if (existing) {
    return { success: false, error: "Employee profile already exists for this user" };
  }

  const targetCompanyId = isSuperAdmin(currentUser.role)
    ? (formData.get("companyId") as string) || companyId
    : companyId;

  if (!targetCompanyId) {
    return { success: false, error: "Company is required" };
  }

  await prisma.employee.create({
    data: {
      employeeId: generateEmployeeId(),
      userId: parsed.data.userId,
      companyId: targetCompanyId,
      department: parsed.data.department || null,
      designation: parsed.data.designation || null,
      phone: parsed.data.phone || null,
      address: parsed.data.address || null,
      salary: parsed.data.salary || null,
    },
  });

  return { success: true };
}

export async function updateEmployee(
  id: string,
  formData: FormData
): Promise<ActionResponse> {
  const currentUser = await getCurrentUser();
  if (!currentUser || !hasPermission(currentUser.role, "employees", "edit")) {
    return { success: false, error: "Unauthorized" };
  }

  const data: Record<string, unknown> = {};
  const department = formData.get("department");
  const designation = formData.get("designation");
  const phone = formData.get("phone");
  const address = formData.get("address");
  const salary = formData.get("salary");

  if (department) data.department = department;
  if (designation) data.designation = designation;
  if (phone) data.phone = phone;
  if (address) data.address = address;
  if (salary) data.salary = Number(salary);

  await prisma.employee.update({
    where: { id },
    data: data as any,
  });

  return { success: true };
}

export async function deleteEmployee(id: string): Promise<ActionResponse> {
  const currentUser = await getCurrentUser();
  if (!currentUser || !hasPermission(currentUser.role, "employees", "delete")) {
    return { success: false, error: "Unauthorized" };
  }

  await prisma.employee.update({
    where: { id },
    data: { isActive: false },
  });

  return { success: true };
}
