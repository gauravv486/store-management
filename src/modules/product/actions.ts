"use server";

import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission, isSuperAdmin } from "@/lib/permissions";
import { productSchema, categorySchema } from "./schemas";
import type { ActionResponse } from "@/types";
import { ITEMS_PER_PAGE } from "@/lib/constants";
import { slugify } from "@/lib/utils";

// ─── Products ──────────────────────────────────────────────────

export async function getProducts(page: number = 1, search: string = "") {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, "products", "view")) {
    return { success: false, error: "Unauthorized" };
  }

  const where: Record<string, unknown> = {};
  if (!isSuperAdmin(user.role)) {
    where.companyId = user.companyId;
  }
  where.isActive = true;

  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { sku: { contains: search, mode: "insensitive" } },
    ];
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where: where as any,
      include: {
        category: { select: { name: true } },
        company: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * ITEMS_PER_PAGE,
      take: ITEMS_PER_PAGE,
    }),
    prisma.product.count({ where: where as any }),
  ]);

  return {
    success: true,
    data: {
      data: products,
      total,
      page,
      limit: ITEMS_PER_PAGE,
      totalPages: Math.ceil(total / ITEMS_PER_PAGE),
    },
  };
}

export async function createProduct(formData: FormData): Promise<ActionResponse> {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, "products", "create")) {
    return { success: false, error: "Unauthorized" };
  }

  const companyId = isSuperAdmin(user.role)
    ? (formData.get("companyId") as string) || user.companyId
    : user.companyId;

  if (!companyId) return { success: false, error: "Company is required" };

  const raw = {
    name: formData.get("name") as string,
    sku: (formData.get("sku") as string) || undefined,
    description: (formData.get("description") as string) || undefined,
    categoryId: (formData.get("categoryId") as string) || undefined,
    price: Number(formData.get("price")),
    costPrice: formData.get("costPrice") ? Number(formData.get("costPrice")) : undefined,
    stock: Number(formData.get("stock") || 0),
    minStock: Number(formData.get("minStock") || 5),
    unit: (formData.get("unit") as string) || "pcs",
    imageUrl: (formData.get("imageUrl") as string) || undefined,
  };

  const parsed = productSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  await prisma.product.create({
    data: {
      name: parsed.data.name,
      sku: parsed.data.sku || null,
      description: parsed.data.description || null,
      categoryId: parsed.data.categoryId || null,
      price: parsed.data.price,
      costPrice: parsed.data.costPrice ?? null,
      stock: parsed.data.stock,
      minStock: parsed.data.minStock,
      unit: parsed.data.unit,
      imageUrl: parsed.data.imageUrl || null,
      companyId: companyId,
    },
  });

  return { success: true };
}

export async function updateProduct(
  id: string,
  formData: FormData
): Promise<ActionResponse> {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, "products", "edit")) {
    return { success: false, error: "Unauthorized" };
  }

  const data: Record<string, unknown> = {};
  const fields = ["name", "sku", "description", "categoryId", "unit", "imageUrl"];
  fields.forEach((f) => {
    const val = formData.get(f);
    if (val !== null && val !== "") data[f] = val;
  });
  const numFields = ["price", "costPrice", "stock", "minStock"];
  numFields.forEach((f) => {
    const val = formData.get(f);
    if (val !== null && val !== "") data[f] = Number(val);
  });

  await prisma.product.update({ where: { id }, data: data as any });
  return { success: true };
}

export async function deleteProduct(id: string): Promise<ActionResponse> {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, "products", "delete")) {
    return { success: false, error: "Unauthorized" };
  }

  await prisma.product.update({ where: { id }, data: { isActive: false } });
  return { success: true };
}

// ─── Categories ────────────────────────────────────────────────

export async function getCategories(companyId?: string) {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Unauthorized" };

  const targetCompanyId = isSuperAdmin(user.role)
    ? companyId || user.companyId
    : user.companyId;

  if (!targetCompanyId) return { success: true, data: [] };

  const categories = await prisma.category.findMany({
    where: { companyId: targetCompanyId },
    orderBy: { name: "asc" },
  });

  return { success: true, data: categories };
}

export async function createCategory(formData: FormData): Promise<ActionResponse> {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, "categories", "create")) {
    return { success: false, error: "Unauthorized" };
  }

  const companyId = isSuperAdmin(user.role)
    ? (formData.get("companyId") as string) || user.companyId
    : user.companyId;

  if (!companyId) return { success: false, error: "Company required" };

  const raw = {
    name: formData.get("name") as string,
    description: (formData.get("description") as string) || undefined,
  };

  const parsed = categorySchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const slug = slugify(parsed.data.name);

  await prisma.category.create({
    data: {
      name: parsed.data.name,
      slug,
      description: parsed.data.description || null,
      companyId,
    },
  });

  return { success: true };
}
