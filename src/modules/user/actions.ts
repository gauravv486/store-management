"use server";

import prisma from "@/lib/prisma";
import { getCurrentUser, hashPassword } from "@/lib/auth";
import { hasPermission, isSuperAdmin } from "@/lib/permissions";
import { createUserSchema } from "./schemas";
import type { ActionResponse } from "@/types";
import { ITEMS_PER_PAGE } from "@/lib/constants";

export async function getUsers(
  page: number = 1,
  search: string = ""
) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, "users", "view")) {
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
      { username: { contains: search, mode: "insensitive" } },
    ];
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where: where as any,
      select: {
        id: true,
        name: true,
        email: true,
        username: true,
        avatar: true,
        role: true,
        isActive: true,
        companyId: true,
        company: { select: { id: true, name: true } },
      },
      orderBy: { name: "asc" },
      skip: (page - 1) * ITEMS_PER_PAGE,
      take: ITEMS_PER_PAGE,
    }),
    prisma.user.count({ where: where as any }),
  ]);

  return {
    success: true,
    data: {
      data: users,
      total,
      page,
      limit: ITEMS_PER_PAGE,
      totalPages: Math.ceil(total / ITEMS_PER_PAGE),
    },
  };
}

export async function createUser(
  formData: FormData
): Promise<ActionResponse> {
  const currentUser = await getCurrentUser();
  if (!currentUser || !hasPermission(currentUser.role, "users", "create")) {
    return { success: false, error: "Unauthorized" };
  }

  const raw = {
    name: formData.get("name") as string,
    email: formData.get("email") as string,
    username: formData.get("username") as string,
    password: formData.get("password") as string,
    role: formData.get("role") as string,
    companyId: formData.get("companyId") as string || currentUser.companyId || "",
  };

  const parsed = createUserSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  // Only super admin can create company_admin
  if (parsed.data.role === "company_admin" && !isSuperAdmin(currentUser.role)) {
    return { success: false, error: "Only Super Admin can create Company Admins" };
  }

  // Non-super-admin can only create users in their own company
  if (!isSuperAdmin(currentUser.role) && parsed.data.companyId !== currentUser.companyId) {
    return { success: false, error: "Cannot create users in other companies" };
  }

  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [{ email: parsed.data.email }, { username: parsed.data.username }],
    },
  });

  if (existingUser) {
    return { success: false, error: "Email or username already taken" };
  }

  const hashedPassword = await hashPassword(parsed.data.password);

  await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      username: parsed.data.username,
      password: hashedPassword,
      role: parsed.data.role,
      companyId: parsed.data.companyId,
    },
  });

  return { success: true };
}

export async function updateUser(
  id: string,
  formData: FormData
): Promise<ActionResponse> {
  const currentUser = await getCurrentUser();
  if (!currentUser || !hasPermission(currentUser.role, "users", "edit")) {
    return { success: false, error: "Unauthorized" };
  }

  // Verify ownership for non-super-admin
  if (!isSuperAdmin(currentUser.role)) {
    const target = await prisma.user.findUnique({ where: { id }, select: { companyId: true } });
    if (!target || target.companyId !== currentUser.companyId) {
      return { success: false, error: "Unauthorized" };
    }
  }

  const data: Record<string, unknown> = {};
  const name = formData.get("name");
  const email = formData.get("email");
  const role = formData.get("role");
  const isActive = formData.get("isActive");

  if (name) data.name = name;
  if (email) data.email = email;
  if (role) data.role = role;
  if (isActive !== null && isActive !== undefined) data.isActive = isActive === "true";

  await prisma.user.update({
    where: { id },
    data: data as any,
  });

  return { success: true };
}

export async function deleteUser(id: string): Promise<ActionResponse> {
  const currentUser = await getCurrentUser();
  if (!currentUser || !hasPermission(currentUser.role, "users", "delete")) {
    return { success: false, error: "Unauthorized" };
  }

  // Verify ownership for non-super-admin
  if (!isSuperAdmin(currentUser.role)) {
    const target = await prisma.user.findUnique({ where: { id }, select: { companyId: true } });
    if (!target || target.companyId !== currentUser.companyId) {
      return { success: false, error: "Unauthorized" };
    }
  }

  // Don't allow deleting yourself
  if (id === currentUser.id) {
    return { success: false, error: "Cannot deactivate your own account" };
  }

  await prisma.user.update({
    where: { id },
    data: { isActive: false },
  });

  return { success: true };
}
