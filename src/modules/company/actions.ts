"use server";

import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { isSuperAdmin } from "@/lib/permissions";
import { companySchema } from "./schemas";
import type { ActionResponse } from "@/types";
import { Company } from "../../../generated/prisma";

export async function getCompanies(): Promise<ActionResponse<Company[]>> {
  const user = await getCurrentUser();
  if (!user || !isSuperAdmin(user.role)) {
    return { success: false, error: "Unauthorized" };
  }

  const companies = await prisma.company.findMany({
    orderBy: { createdAt: "desc" },
  });

  return { success: true, data: companies };
}

export async function getCompanyById(
  id: string
): Promise<ActionResponse<Company>> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Unauthorized" };

  const company = await prisma.company.findUnique({ where: { id } });
  if (!company) return { success: false, error: "Company not found" };

  if (!isSuperAdmin(user.role) && user.companyId !== id) {
    return { success: false, error: "Unauthorized" };
  }

  return { success: true, data: company };
}

export async function createCompany(
  formData: FormData
): Promise<ActionResponse<Company>> {
  const user = await getCurrentUser();
  if (!user || !isSuperAdmin(user.role)) {
    return { success: false, error: "Unauthorized" };
  }

  const raw = {
    name: formData.get("name") as string,
    slug: formData.get("slug") as string,
    address: (formData.get("address") as string) || undefined,
    phone: (formData.get("phone") as string) || undefined,
    email: (formData.get("email") as string) || undefined,
    currency: (formData.get("currency") as string) || "INR",
  };

  const parsed = companySchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const existing = await prisma.company.findUnique({
    where: { slug: parsed.data.slug },
  });
  if (existing) {
    return { success: false, error: "A company with this slug already exists" };
  }

  const company = await prisma.company.create({
    data: {
      name: parsed.data.name,
      slug: parsed.data.slug,
      address: parsed.data.address || null,
      phone: parsed.data.phone || null,
      email: parsed.data.email || null,
      currency: parsed.data.currency,
    },
  });

  return { success: true, data: company };
}

export async function updateCompany(
  id: string,
  formData: FormData
): Promise<ActionResponse<Company>> {
  const user = await getCurrentUser();
  if (!user || !isSuperAdmin(user.role)) {
    return { success: false, error: "Unauthorized" };
  }

  const raw = {
    name: formData.get("name") as string,
    slug: formData.get("slug") as string,
    address: (formData.get("address") as string) || undefined,
    phone: (formData.get("phone") as string) || undefined,
    email: (formData.get("email") as string) || undefined,
    currency: (formData.get("currency") as string) || "INR",
  };

  const parsed = companySchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const company = await prisma.company.update({
    where: { id },
    data: {
      name: parsed.data.name,
      slug: parsed.data.slug,
      address: parsed.data.address || null,
      phone: parsed.data.phone || null,
      email: parsed.data.email || null,
      currency: parsed.data.currency,
    },
  });

  return { success: true, data: company };
}

export async function deleteCompany(id: string): Promise<ActionResponse> {
  const user = await getCurrentUser();
  if (!user || !isSuperAdmin(user.role)) {
    return { success: false, error: "Unauthorized" };
  }

  await prisma.company.update({
    where: { id },
    data: { isActive: false },
  });

  return { success: true };
}
