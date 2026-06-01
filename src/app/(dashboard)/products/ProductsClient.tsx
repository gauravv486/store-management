"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Package, Plus, Loader2, Search, Pencil, Trash2 } from "lucide-react";
import { createProduct, updateProduct, deleteProduct, createCategory } from "@/modules/product/actions";
import { hasPermission, isSuperAdmin } from "@/lib/permissions";
import { UNITS } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";
import type { SessionUser } from "@/types";

interface ProductsClientProps {
  products?: {
    data: any[];
    total: number;
    page: number;
    totalPages: number;
  };
  categories: any[];
  currentUser: SessionUser;
  search: string;
}

export function ProductsClient({
  products,
  categories,
  currentUser,
  search: initialSearch,
}: ProductsClientProps) {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showCategory, setShowCategory] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchVal, setSearchVal] = useState(initialSearch);

  const canCreate = hasPermission(currentUser.role, "products", "create");
  const canEdit = hasPermission(currentUser.role, "products", "edit");
  const canDelete = hasPermission(currentUser.role, "products", "delete");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/products?search=${encodeURIComponent(searchVal)}`);
  };

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const result = await createProduct(formData);
    if (result.success) {
      setShowCreate(false);
      router.refresh();
    } else {
      setError(result.error || "Failed to create product");
    }
    setLoading(false);
  };

  const handleEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedProduct) return;
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const result = await updateProduct(selectedProduct.id, formData);
    if (result.success) {
      setShowEdit(false);
      setSelectedProduct(null);
      router.refresh();
    } else {
      setError(result.error || "Failed to update product");
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!selectedProduct) return;
    setLoading(true);
    setError("");
    const result = await deleteProduct(selectedProduct.id);
    if (result.success) {
      setShowDeleteConfirm(false);
      setSelectedProduct(null);
      router.refresh();
    } else {
      setError(result.error || "Failed to delete product");
    }
    setLoading(false);
  };

  const handleCreateCategory = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const formData = new FormData(e.currentTarget);
    const result = await createCategory(formData);
    if (result.success) {
      setShowCategory(false);
      router.refresh();
    } else {
      setError(result.error || "Failed to create category");
    }
    setLoading(false);
  };

  const columns = [
    {
      key: "name",
      label: "Product",
      render: (item: any) => (
        <div>
          <p className="font-medium">{item.name}</p>
          {item.sku && (
            <p className="text-xs text-muted-foreground font-mono">
              SKU: {item.sku}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "category",
      label: "Category",
      render: (item: any) => (
        <span className="text-sm">{item.category?.name || "—"}</span>
      ),
    },
    {
      key: "price",
      label: "Price",
      render: (item: any) => (
        <div>
          <p className="font-medium">{formatCurrency(item.price)}</p>
          {item.costPrice && (
            <p className="text-xs text-muted-foreground">Cost: {formatCurrency(item.costPrice)}</p>
          )}
        </div>
      ),
    },
    {
      key: "stock",
      label: "Stock",
      render: (item: any) => (
        <Badge
          variant={
            item.stock > item.minStock
              ? "success"
              : item.stock > 0
              ? "warning"
              : "destructive"
          }
        >
          {item.stock} {item.unit}
        </Badge>
      ),
    },
    ...(isSuperAdmin(currentUser.role)
      ? [
          {
            key: "company",
            label: "Company",
            render: (item: any) => (
              <span className="text-sm">{item.company?.name || "—"}</span>
            ),
          },
        ]
      : []),
    ...((canEdit || canDelete)
      ? [
          {
            key: "actions",
            label: "Actions",
            render: (item: any) => (
              <div className="flex items-center gap-1">
                {canEdit && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedProduct(item);
                      setShowEdit(true);
                      setError("");
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                )}
                {canDelete && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedProduct(item);
                      setShowDeleteConfirm(true);
                      setError("");
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                  </Button>
                )}
              </div>
            ),
          },
        ]
      : []),
  ];

  const description = isSuperAdmin(currentUser.role)
    ? "Manage product inventory across all companies"
    : "Manage your product inventory and pricing";

  return (
    <div className="space-y-6 animate-in">
      <PageHeader
        title="Products"
        description={description}
        icon={Package}
        actions={
          canCreate ? (
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => { setShowCategory(true); setError(""); }}>
                <Plus className="h-4 w-4" />
                Category
              </Button>
              <Button onClick={() => { setShowCreate(true); setError(""); }}>
                <Plus className="h-4 w-4" />
                New Product
              </Button>
            </div>
          ) : undefined
        }
      />

      <form onSubmit={handleSearch} className="flex gap-2 max-w-md">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search products..."
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </form>

      <DataTable
        columns={columns}
        data={products?.data || []}
        keyExtractor={(p: any) => p.id}
        page={products?.page}
        totalPages={products?.totalPages}
        onPageChange={(p) => router.push(`/products?page=${p}&search=${searchVal}`)}
        emptyMessage="No products found"
      />

      {/* Create Product Dialog */}
      <Dialog open={showCreate} onClose={() => setShowCreate(false)}>
        <DialogHeader>
          <DialogTitle>New Product</DialogTitle>
          <DialogDescription>Add a new product to inventory</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="create-name">Product Name</Label>
              <Input id="create-name" name="name" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-sku">SKU</Label>
              <Input id="create-sku" name="sku" placeholder="Optional" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="create-description">Description</Label>
            <Textarea id="create-description" name="description" rows={2} />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="create-price">Price (₹)</Label>
              <Input id="create-price" name="price" type="number" step="0.01" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-costPrice">Cost Price (₹)</Label>
              <Input id="create-costPrice" name="costPrice" type="number" step="0.01" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-stock">Stock</Label>
              <Input id="create-stock" name="stock" type="number" defaultValue="0" required />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="create-categoryId">Category</Label>
              <Select
                name="categoryId"
                options={categories.map((c: any) => ({
                  value: c.id,
                  label: c.name,
                }))}
                placeholder="Select category"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-unit">Unit</Label>
              <Select
                name="unit"
                options={UNITS.map((u) => ({ value: u, label: u }))}
                defaultValue="pcs"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-minStock">Min Stock</Label>
              <Input id="create-minStock" name="minStock" type="number" defaultValue="5" />
            </div>
          </div>

          {error && (
            <div className="rounded-lg bg-destructive/10 text-destructive text-sm p-3">
              {error}
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setShowCreate(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Product
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* Edit Product Dialog */}
      <Dialog open={showEdit} onClose={() => { setShowEdit(false); setSelectedProduct(null); }}>
        <DialogHeader>
          <DialogTitle>Edit Product</DialogTitle>
          <DialogDescription>Update product details for {selectedProduct?.name}</DialogDescription>
        </DialogHeader>
        {selectedProduct && (
          <form onSubmit={handleEdit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Product Name</Label>
                <Input id="edit-name" name="name" defaultValue={selectedProduct.name} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-sku">SKU</Label>
                <Input id="edit-sku" name="sku" defaultValue={selectedProduct.sku || ""} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea id="edit-description" name="description" rows={2} defaultValue={selectedProduct.description || ""} />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-price">Price (₹)</Label>
                <Input id="edit-price" name="price" type="number" step="0.01" defaultValue={selectedProduct.price} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-costPrice">Cost Price (₹)</Label>
                <Input id="edit-costPrice" name="costPrice" type="number" step="0.01" defaultValue={selectedProduct.costPrice || ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-stock">Stock</Label>
                <Input id="edit-stock" name="stock" type="number" defaultValue={selectedProduct.stock} required />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-categoryId">Category</Label>
                <Select
                  name="categoryId"
                  options={categories.map((c: any) => ({
                    value: c.id,
                    label: c.name,
                  }))}
                  defaultValue={selectedProduct.categoryId || ""}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-unit">Unit</Label>
                <Select
                  name="unit"
                  options={UNITS.map((u) => ({ value: u, label: u }))}
                  defaultValue={selectedProduct.unit}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-minStock">Min Stock</Label>
                <Input id="edit-minStock" name="minStock" type="number" defaultValue={selectedProduct.minStock} />
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-destructive/10 text-destructive text-sm p-3">
                {error}
              </div>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => { setShowEdit(false); setSelectedProduct(null); }}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        )}
      </Dialog>

      {/* Create Category Dialog */}
      <Dialog open={showCategory} onClose={() => setShowCategory(false)}>
        <DialogHeader>
          <DialogTitle>New Category</DialogTitle>
          <DialogDescription>Add a product category</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleCreateCategory} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="cat-name">Category Name</Label>
            <Input id="cat-name" name="name" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cat-desc">Description</Label>
            <Textarea id="cat-desc" name="description" rows={2} />
          </div>
          {error && (
            <div className="rounded-lg bg-destructive/10 text-destructive text-sm p-3">
              {error}
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setShowCategory(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Category
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteConfirm} onClose={() => { setShowDeleteConfirm(false); setSelectedProduct(null); }}>
        <DialogHeader>
          <DialogTitle>Delete Product</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete <strong>{selectedProduct?.name}</strong>? The product will be marked as inactive.
          </DialogDescription>
        </DialogHeader>
        {error && (
          <div className="rounded-lg bg-destructive/10 text-destructive text-sm p-3">
            {error}
          </div>
        )}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => { setShowDeleteConfirm(false); setSelectedProduct(null); }}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Delete Product
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
