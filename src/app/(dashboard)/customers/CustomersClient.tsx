"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Contact, Plus, Loader2, Search, Pencil, Trash2 } from "lucide-react";
import { createCustomer, updateCustomer, deleteCustomer } from "@/modules/customer/actions";
import { hasPermission, isSuperAdmin } from "@/lib/permissions";
import type { SessionUser } from "@/types";

interface CustomersClientProps {
  customers?: {
    data: any[];
    total: number;
    page: number;
    totalPages: number;
  };
  currentUser: SessionUser;
  search: string;
}

export function CustomersClient({
  customers,
  currentUser,
  search: initialSearch,
}: CustomersClientProps) {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchVal, setSearchVal] = useState(initialSearch);

  const canCreate = hasPermission(currentUser.role, "customers", "create");
  const canEdit = hasPermission(currentUser.role, "customers", "edit");
  const canDelete = hasPermission(currentUser.role, "customers", "delete");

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
    router.push(`/customers?search=${encodeURIComponent(searchVal)}`);
  };

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const result = await createCustomer(formData);
    if (result.success) {
      setShowCreate(false);
      router.refresh();
    } else {
      setError(result.error || "Failed to create customer");
    }
    setLoading(false);
  };

  const handleEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedCustomer) return;
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const result = await updateCustomer(selectedCustomer.id, formData);
    if (result.success) {
      setShowEdit(false);
      setSelectedCustomer(null);
      router.refresh();
    } else {
      setError(result.error || "Failed to update customer");
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!selectedCustomer) return;
    setLoading(true);
    setError("");
    const result = await deleteCustomer(selectedCustomer.id);
    if (result.success) {
      setShowDeleteConfirm(false);
      setSelectedCustomer(null);
      router.refresh();
    } else {
      setError(result.error || "Failed to delete customer");
    }
    setLoading(false);
  };

  const columns = [
    {
      key: "name",
      label: "Customer",
      render: (item: any) => (
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-xs">
            {item.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <p className="font-medium">{item.name}</p>
            {item.email && (
              <p className="text-xs text-muted-foreground">{item.email}</p>
            )}
          </div>
        </div>
      ),
    },
    {
      key: "phone",
      label: "Phone",
      render: (item: any) => (
        <span className="text-sm">{item.phone || "—"}</span>
      ),
    },
    {
      key: "city",
      label: "Location",
      render: (item: any) => (
        <span className="text-sm">
          {[item.city, item.state].filter(Boolean).join(", ") || "—"}
        </span>
      ),
    },
    {
      key: "gstin",
      label: "GSTIN",
      render: (item: any) => (
        <span className="text-sm font-mono">{item.gstin || "—"}</span>
      ),
    },
    {
      key: "createdAt",
      label: "Added",
      render: (item: any) => (
        <span className="text-sm text-muted-foreground">
          {formatDate(item.createdAt)}
        </span>
      ),
    },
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
                      setSelectedCustomer(item);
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
                      setSelectedCustomer(item);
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
    ? "Manage customer profiles across all companies"
    : "Manage your customer profiles";

  return (
    <div className="space-y-6 animate-in">
      <PageHeader
        title="Customers"
        description={description}
        icon={Contact}
        actions={
          canCreate ? (
            <Button onClick={() => { setShowCreate(true); setError(""); }}>
              <Plus className="h-4 w-4" />
              New Customer
            </Button>
          ) : undefined
        }
      />

      <form onSubmit={handleSearch} className="flex gap-2 max-w-md">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search customers..."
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
        data={customers?.data || []}
        keyExtractor={(c: any) => c.id}
        page={customers?.page}
        totalPages={customers?.totalPages}
        onPageChange={(p) => router.push(`/customers?page=${p}&search=${searchVal}`)}
        emptyMessage="No customers found"
      />

      {/* Create Customer Dialog */}
      <Dialog open={showCreate} onClose={() => setShowCreate(false)}>
        <DialogHeader>
          <DialogTitle>New Customer</DialogTitle>
          <DialogDescription>Add a new customer profile</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="create-name">Name</Label>
              <Input id="create-name" name="name" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-email">Email</Label>
              <Input id="create-email" name="email" type="email" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="create-phone">Phone</Label>
              <Input id="create-phone" name="phone" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-gstin">GSTIN</Label>
              <Input id="create-gstin" name="gstin" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="create-address">Address</Label>
            <Input id="create-address" name="address" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="create-city">City</Label>
              <Input id="create-city" name="city" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-state">State</Label>
              <Input id="create-state" name="state" />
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
              Create Customer
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* Edit Customer Dialog */}
      <Dialog open={showEdit} onClose={() => { setShowEdit(false); setSelectedCustomer(null); }}>
        <DialogHeader>
          <DialogTitle>Edit Customer</DialogTitle>
          <DialogDescription>Update customer details for {selectedCustomer?.name}</DialogDescription>
        </DialogHeader>
        {selectedCustomer && (
          <form onSubmit={handleEdit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Name</Label>
                <Input id="edit-name" name="name" defaultValue={selectedCustomer.name} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input id="edit-email" name="email" type="email" defaultValue={selectedCustomer.email || ""} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Phone</Label>
                <Input id="edit-phone" name="phone" defaultValue={selectedCustomer.phone || ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-gstin">GSTIN</Label>
                <Input id="edit-gstin" name="gstin" defaultValue={selectedCustomer.gstin || ""} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-address">Address</Label>
              <Input id="edit-address" name="address" defaultValue={selectedCustomer.address || ""} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-city">City</Label>
                <Input id="edit-city" name="city" defaultValue={selectedCustomer.city || ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-state">State</Label>
                <Input id="edit-state" name="state" defaultValue={selectedCustomer.state || ""} />
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-destructive/10 text-destructive text-sm p-3">
                {error}
              </div>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => { setShowEdit(false); setSelectedCustomer(null); }}>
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

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteConfirm} onClose={() => { setShowDeleteConfirm(false); setSelectedCustomer(null); }}>
        <DialogHeader>
          <DialogTitle>Delete Customer</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete <strong>{selectedCustomer?.name}</strong>? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        {error && (
          <div className="rounded-lg bg-destructive/10 text-destructive text-sm p-3">
            {error}
          </div>
        )}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => { setShowDeleteConfirm(false); setSelectedCustomer(null); }}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Delete Customer
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
