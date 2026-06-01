"use server";

import prisma from "@/lib/prisma";
import {
  hashPassword,
  verifyPassword,
  setAuthCookie,
  clearAuthCookie,
  getCurrentUser,
} from "@/lib/auth";
import { loginSchema, registerSchema } from "./schemas";
import type { ActionResponse, SessionUser } from "@/types";

export async function loginAction(
  formData: FormData
): Promise<ActionResponse<SessionUser>> {
  const raw = {
    credential: formData.get("credential") as string,
    password: formData.get("password") as string,
  };

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const { credential, password } = parsed.data;

  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email: credential }, { username: credential }],
      isActive: true,
    },
    include: {
      company: { select: { id: true, name: true, slug: true, logo: true } },
    },
  });

  if (!user) {
    return { success: false, error: "Invalid credentials" };
  }

  const isValid = await verifyPassword(password, user.password);
  if (!isValid) {
    return { success: false, error: "Invalid credentials" };
  }

  await setAuthCookie({
    id: user.id,
    email: user.email,
    role: user.role,
    companyId: user.companyId ?? undefined,
  });

  return {
    success: true,
    data: {
      id: user.id,
      name: user.name,
      email: user.email,
      username: user.username,
      avatar: user.avatar,
      role: user.role,
      companyId: user.companyId,
      company: user.company,
    },
  };
}

export async function logoutAction(): Promise<ActionResponse> {
  await clearAuthCookie();
  return { success: true };
}

export async function registerSuperAdmin(
  formData: FormData
): Promise<ActionResponse> {
  const raw = {
    name: formData.get("name") as string,
    email: formData.get("email") as string,
    username: formData.get("username") as string,
    password: formData.get("password") as string,
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  // Check if any super admin exists
  const existingSuperAdmin = await prisma.user.findFirst({
    where: { role: "super_admin" },
  });

  if (existingSuperAdmin) {
    return { success: false, error: "Super admin already exists" };
  }

  const hashedPassword = await hashPassword(parsed.data.password);

  await prisma.user.create({
    data: {
      ...parsed.data,
      password: hashedPassword,
      role: "super_admin",
    },
  });

  return { success: true };
}

export async function getSession(): Promise<SessionUser | null> {
  return getCurrentUser();
}
