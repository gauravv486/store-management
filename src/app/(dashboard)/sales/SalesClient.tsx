"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { ShoppingCart, Plus, Loader2, Search, Trash2 } from "lucide-react";
import { createSalesOrder, updateOrderStatus, deleteSalesOrder } from "@/modules/sales/actions";
import { hasPermission, isSuperAdmin } from "@/lib/permissions";
import { formatCurrency } from "@/lib/utils";
import { ORDER_STATUS_COLORS } from "@/lib/constants";
import type { SessionUser } from "@/types";

interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  stock: number;
}

interface SalesClientProps {
  orders?: {
    data: any[];
    total: number;
    page: number;
    totalPages: number;
  };
  products: { id: string; name: string; price: number; stock: number; unit: string }[];
  customers: { id: string; name: string }[];
  currentUser: SessionUser;
  search: string;
  statusFilter: string;
}

export function SalesClient({
  orders,
  products,
  customers,
  currentUser,
  search: initialSearch,
  statusFilter,
}: SalesClientProps) {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showOrderDetail, setShowOrderDetail] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchVal, setSearchVal] = useState(initialSearch);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState(1);

  const canCreate = hasPermission(currentUser.role, "sales", "create");
  const canEdit = hasPermission(currentUser.role, "sales", "edit");
  const canDelete = hasPermission(currentUser.role, "sales", "delete");

  const formatDate = (d: any) => {
    if (!d) return "—";
    try {
      return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(new Date(d));
    } catch {
      return "—";
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/sales?search=${encodeURIComponent(searchVal)}&status=${statusFilter}`);
  };

  const addItem = () => {
    const product = products.find((p) => p.id === selectedProduct);
    if (!product) return;
    if (items.find((i) => i.productId === selectedProduct)) return;

    setItems([
      ...items,
      {
        productId: product.id,
        productName: product.name,
        quantity: Math.min(quantity, product.stock),
        unitPrice: product.price,
        stock: product.stock,
      },
    ]);
    setSelectedProduct("");
    setQuantity(1);
  };

  const removeItem = (productId: string) => {
    setItems(items.filter((i) => i.productId !== productId));
  };

  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (items.length === 0) {
      setError("Add at least one item");
      return;
    }

    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const payload = {
      customerId: formData.get("customerId") || undefined,
      notes: formData.get("notes") || undefined,
      tax: Number(formData.get("tax") || 0),
      discount: Number(formData.get("discount") || 0),
      items: items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
    };

    const result = await createSalesOrder(JSON.stringify(payload));
    if (result.success) {
      setShowCreate(false);
      setItems([]);
      router.refresh();
    } else {
      setError(result.error || "Failed to create order");
    }
    setLoading(false);
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    await updateOrderStatus(orderId, newStatus);
    router.refresh();
  };

  const handleDelete = async () => {
    if (!selectedOrder) return;
    setLoading(true);
    setError("");
    const result = await deleteSalesOrder(selectedOrder.id);
    if (result.success) {
      setShowDeleteConfirm(false);
      setSelectedOrder(null);
      router.refresh();
    } else {
      setError(result.error || "Failed to delete order");
    }
    setLoading(false);
  };

  const columns = [
    {
      key: "orderNumber",
      label: "Order #",
      render: (item: any) => (
        <button
          className="font-mono font-medium text-sm text-primary hover:underline"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedOrder(item);
            setShowOrderDetail(true);
          }}
        >
          {item.orderNumber}
        </button>
      ),
    },
    {
      key: "customer",
      label: "Customer",
      render: (item: any) => (
        <span className="text-sm">{item.customer?.name || "Walk-in"}</span>
      ),
    },
    {
      key: "items",
      label: "Items",
      render: (item: any) => (
        <Badge variant="outline">{item.items?.length || 0}</Badge>
      ),
    },
    {
      key: "total",
      label: "Total",
      render: (item: any) => (
        <span className="font-medium">{formatCurrency(item.total)}</span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (item: any) => (
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${
              ORDER_STATUS_COLORS[item.status] || ""
            }`}
          >
            {item.status}
          </span>
          {canEdit && item.status !== "completed" && item.status !== "cancelled" && (
            <Select
              className="h-7 text-xs w-28"
              options={[
                { value: "draft", label: "Draft" },
                { value: "confirmed", label: "Confirmed" },
                { value: "processing", label: "Processing" },
                { value: "completed", label: "Completed" },
                { value: "cancelled", label: "Cancelled" },
              ]}
              value={item.status}
              onChange={(e) => handleStatusChange(item.id, e.target.value)}
            />
          )}
        </div>
      ),
    },
    {
      key: "createdBy",
      label: "Created By",
      render: (item: any) => (
        <span className="text-sm text-muted-foreground">{item.user?.name}</span>
      ),
    },
    {
      key: "createdAt",
      label: "Date",
      render: (item: any) => (
        <span className="text-sm text-muted-foreground">
          {formatDate(item.createdAt)}
        </span>
      ),
    },
    ...(canDelete
      ? [
          {
            key: "actions",
            label: "",
            render: (item: any) => (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedOrder(item);
                  setShowDeleteConfirm(true);
                  setError("");
                }}
              >
                <Trash2 className="h-3.5 w-3.5 text-destructive" />
              </Button>
            ),
          },
        ]
      : []),
  ];

  const statusFilterOptions = [
    { value: "all", label: "All Status" },
    { value: "draft", label: "Draft" },
    { value: "confirmed", label: "Confirmed" },
    { value: "processing", label: "Processing" },
    { value: "completed", label: "Completed" },
    { value: "cancelled", label: "Cancelled" },
  ];

  const description = isSuperAdmin(currentUser.role)
    ? "Manage sales orders across all companies"
    : "Manage sales orders and transactions";

  return (
    <div className="space-y-6 animate-in">
      <PageHeader
        title="Sales Orders"
        description={description}
        icon={ShoppingCart}
        actions={
          canCreate ? (
            <Button onClick={() => { setShowCreate(true); setError(""); setItems([]); }}>
              <Plus className="h-4 w-4" />
              New Order
            </Button>
          ) : undefined
        }
      />

      <div className="flex gap-2 flex-wrap">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search orders..."
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </form>
        <Select
          options={statusFilterOptions}
          value={statusFilter || "all"}
          onChange={(e) =>
            router.push(
              `/sales?search=${searchVal}&status=${e.target.value}`
            )
          }
          className="w-40"
        />
      </div>

      <DataTable
        columns={columns}
        data={orders?.data || []}
        keyExtractor={(o: any) => o.id}
        page={orders?.page}
        totalPages={orders?.totalPages}
        onPageChange={(p) =>
          router.push(`/sales?page=${p}&search=${searchVal}&status=${statusFilter}`)
        }
        emptyMessage="No sales orders found"
      />

      {/* Create Order Dialog */}
      <Dialog
        open={showCreate}
        onClose={() => {
          setShowCreate(false);
          setItems([]);
          setError("");
        }}
        className="max-w-2xl"
      >
        <DialogHeader>
          <DialogTitle>New Sales Order</DialogTitle>
          <DialogDescription>Create a new sales order with line items</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="customerId">Customer</Label>
              <Select
                name="customerId"
                options={customers.map((c) => ({
                  value: c.id,
                  label: c.name,
                }))}
                placeholder="Walk-in customer"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Input id="notes" name="notes" placeholder="Optional notes" />
            </div>
          </div>

          {/* Add Item */}
          <div className="rounded-lg border p-4 space-y-3">
            <p className="text-sm font-medium">Line Items</p>
            <div className="flex gap-2">
              <Select
                options={products
                  .filter((p) => !items.find((i) => i.productId === p.id))
                  .map((p) => ({
                    value: p.id,
                    label: `${p.name} (${formatCurrency(p.price)}) — ${p.stock} ${p.unit}`,
                  }))}
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                placeholder="Select product"
                className="flex-1"
              />
              <Input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-20"
              />
              <Button type="button" variant="secondary" onClick={addItem} disabled={!selectedProduct}>
                Add
              </Button>
            </div>

            {items.length > 0 && (
              <div className="rounded-lg border overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="px-3 py-2 text-left font-medium">Product</th>
                      <th className="px-3 py-2 text-right font-medium">Qty</th>
                      <th className="px-3 py-2 text-right font-medium">Price</th>
                      <th className="px-3 py-2 text-right font-medium">Total</th>
                      <th className="px-3 py-2 w-8"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.productId} className="border-b">
                        <td className="px-3 py-2">{item.productName}</td>
                        <td className="px-3 py-2 text-right">
                          <Input
                            type="number"
                            min={1}
                            max={item.stock}
                            value={item.quantity}
                            onChange={(e) => {
                              const qty = Math.min(Number(e.target.value), item.stock);
                              setItems(
                                items.map((i) =>
                                  i.productId === item.productId
                                    ? { ...i, quantity: qty }
                                    : i
                                )
                              );
                            }}
                            className="w-16 h-7 text-right"
                          />
                        </td>
                        <td className="px-3 py-2 text-right">
                          {formatCurrency(item.unitPrice)}
                        </td>
                        <td className="px-3 py-2 text-right font-medium">
                          {formatCurrency(item.quantity * item.unitPrice)}
                        </td>
                        <td className="px-3 py-2">
                          <button
                            type="button"
                            onClick={() => removeItem(item.productId)}
                            className="text-destructive hover:text-destructive/80"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Totals */}
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="tax">Tax (₹)</Label>
              <Input id="tax" name="tax" type="number" defaultValue="0" step="0.01" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="discount">Discount (₹)</Label>
              <Input id="discount" name="discount" type="number" defaultValue="0" step="0.01" />
            </div>
            <div className="space-y-2">
              <Label>Subtotal</Label>
              <div className="flex h-9 items-center rounded-md border bg-muted px-3 text-sm font-semibold">
                {formatCurrency(subtotal)}
              </div>
            </div>
          </div>

          {error && (
            <div className="rounded-lg bg-destructive/10 text-destructive text-sm p-3">
              {error}
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowCreate(false);
                setItems([]);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading || items.length === 0}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Order
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* Order Detail Dialog */}
      <Dialog open={showOrderDetail} onClose={() => { setShowOrderDetail(false); setSelectedOrder(null); }} className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Order {selectedOrder?.orderNumber}</DialogTitle>
          <DialogDescription>Order details and line items</DialogDescription>
        </DialogHeader>
        {selectedOrder && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Customer</p>
                <p className="font-medium">{selectedOrder.customer?.name || "Walk-in"}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Status</p>
                <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${ORDER_STATUS_COLORS[selectedOrder.status] || ""}`}>
                  {selectedOrder.status}
                </span>
              </div>
              <div>
                <p className="text-muted-foreground">Created By</p>
                <p className="font-medium">{selectedOrder.user?.name}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Date</p>
                <p className="font-medium">{formatDate(selectedOrder.createdAt)}</p>
              </div>
            </div>

            {selectedOrder.items && selectedOrder.items.length > 0 && (
              <div className="rounded-lg border overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="px-3 py-2 text-left font-medium">Product</th>
                      <th className="px-3 py-2 text-right font-medium">Qty</th>
                      <th className="px-3 py-2 text-right font-medium">Price</th>
                      <th className="px-3 py-2 text-right font-medium">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.items.map((item: any, idx: number) => (
                      <tr key={idx} className="border-b">
                        <td className="px-3 py-2">{item.product?.name}</td>
                        <td className="px-3 py-2 text-right">{item.quantity}</td>
                        <td className="px-3 py-2 text-right">{formatCurrency(item.unitPrice)}</td>
                        <td className="px-3 py-2 text-right font-medium">{formatCurrency(item.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex justify-end gap-6 text-sm border-t pt-3">
              <div className="text-right">
                <p className="text-muted-foreground">Subtotal: {formatCurrency(selectedOrder.subtotal)}</p>
                {selectedOrder.tax > 0 && <p className="text-muted-foreground">Tax: {formatCurrency(selectedOrder.tax)}</p>}
                {selectedOrder.discount > 0 && <p className="text-muted-foreground">Discount: -{formatCurrency(selectedOrder.discount)}</p>}
                <p className="font-bold text-base mt-1">Total: {formatCurrency(selectedOrder.total)}</p>
              </div>
            </div>

            {selectedOrder.notes && (
              <div className="text-sm">
                <p className="text-muted-foreground">Notes</p>
                <p>{selectedOrder.notes}</p>
              </div>
            )}
          </div>
        )}
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteConfirm} onClose={() => { setShowDeleteConfirm(false); setSelectedOrder(null); }}>
        <DialogHeader>
          <DialogTitle>Delete Order</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete order <strong>{selectedOrder?.orderNumber}</strong>? Stock will be restored for all items. This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        {error && (
          <div className="rounded-lg bg-destructive/10 text-destructive text-sm p-3">
            {error}
          </div>
        )}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => { setShowDeleteConfirm(false); setSelectedOrder(null); }}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Delete Order
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
