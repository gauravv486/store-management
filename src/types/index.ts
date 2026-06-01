import { RoleType } from "../../generated/prisma";

// ─── Auth Types ────────────────────────────────────────────────

export interface JWTPayload {
  id: string;
  email: string;
  role: RoleType;
  companyId?: string;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  username: string;
  avatar: string | null;
  role: RoleType;
  companyId: string | null;
  company?: {
    id: string;
    name: string;
    slug: string;
    logo: string | null;
  } | null;
}

// ─── API Response Types ────────────────────────────────────────

export interface ActionResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  errors?: Record<string, string[]>;
}

// ─── Pagination ────────────────────────────────────────────────

export interface PaginationParams {
  page: number;
  limit: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ─── Dashboard Types ───────────────────────────────────────────

export interface DashboardStats {
  totalProducts: number;
  totalCustomers: number;
  totalOrders: number;
  totalRevenue: number;
  lowStockProducts: number;
  recentOrders: number;
  monthlyRevenue: { month: string; revenue: number }[];
  ordersByStatus: { status: string; count: number }[];
  topProducts: { name: string; quantity: number; revenue: number }[];
}

// ─── Permission Types ──────────────────────────────────────────

export type Module =
  | "dashboard"
  | "companies"
  | "users"
  | "employees"
  | "products"
  | "categories"
  | "customers"
  | "sales"
  | "settings";

export type Action = "view" | "create" | "edit" | "delete";

export interface Permission {
  module: Module;
  actions: Action[];
}

// ─── Navigation Types ──────────────────────────────────────────

export interface NavItem {
  title: string;
  href: string;
  icon: string;
  module: Module;
  children?: NavItem[];
}
