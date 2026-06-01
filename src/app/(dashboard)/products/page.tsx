import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getProducts, getCategories } from "@/modules/product/actions";
import { hasPermission } from "@/lib/permissions";
import { ProductsClient } from "./ProductsClient";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; search?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!hasPermission(user.role, "products", "view")) redirect("/");

  const params = await searchParams;
  const page = Number(params.page) || 1;
  const search = params.search || "";

  const [productsResult, categoriesResult] = await Promise.all([
    getProducts(page, search),
    getCategories(),
  ]);

  return (
    <ProductsClient
      products={productsResult.success ? productsResult.data : undefined}
      categories={categoriesResult.success ? categoriesResult.data || [] : []}
      currentUser={user}
      search={search}
    />
  );
}
