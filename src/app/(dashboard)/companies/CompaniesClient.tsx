"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Building2, Plus, Loader2, Pencil, Trash2 } from "lucide-react";
import { createCompany, updateCompany, deleteCompany } from "@/modules/company/actions";

interface CompaniesClientProps {
  companies: any[];
}

export function CompaniesClient({ companies }: CompaniesClientProps) {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const result = await createCompany(formData);

    if (result.success) {
      setShowCreate(false);
      router.refresh();
    } else {
      setError(result.error || "Failed to create company");
    }
    setLoading(false);
  };

  const handleEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedCompany) return;
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const result = await updateCompany(selectedCompany.id, formData);

    if (result.success) {
      setShowEdit(false);
      setSelectedCompany(null);
      router.refresh();
    } else {
      setError(result.error || "Failed to update company");
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!selectedCompany) return;
    setLoading(true);
    setError("");
    const result = await deleteCompany(selectedCompany.id);
    if (result.success) {
      setShowDeleteConfirm(false);
      setSelectedCompany(null);
      router.refresh();
    } else {
      setError(result.error || "Failed to deactivate company");
    }
    setLoading(false);
  };

  const columns = [
    {
      key: "name",
      label: "Company Name",
      render: (item: any) => (
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary font-bold text-xs">
            {item.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <p className="font-medium">{item.name}</p>
            <p className="text-xs text-muted-foreground">{item.slug}</p>
          </div>
        </div>
      ),
    },
    {
      key: "email",
      label: "Email",
      render: (item: any) => (
        <span className="text-sm">{item.email || "—"}</span>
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
      key: "currency",
      label: "Currency",
      render: (item: any) => (
        <Badge variant="outline">{item.currency}</Badge>
      ),
    },
    {
      key: "isActive",
      label: "Status",
      render: (item: any) => (
        <Badge variant={item.isActive ? "success" : "destructive"}>
          {item.isActive ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      key: "createdAt",
      label: "Created",
      render: (item: any) => (
        <span className="text-sm text-muted-foreground">
          {formatDate(item.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (item: any) => (
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedCompany(item);
              setShowEdit(true);
              setError("");
            }}
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedCompany(item);
              setShowDeleteConfirm(true);
              setError("");
            }}
          >
            <Trash2 className="h-3.5 w-3.5 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-in">
      <PageHeader
        title="Companies"
        description="Manage all companies in the system"
        icon={Building2}
        actions={
          <Button onClick={() => { setShowCreate(true); setError(""); }}>
            <Plus className="h-4 w-4" />
            New Company
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={companies}
        keyExtractor={(c: any) => c.id}
        emptyMessage="No companies found. Create your first company to get started."
      />

      {/* Create Company Dialog */}
      <Dialog open={showCreate} onClose={() => setShowCreate(false)}>
        <DialogHeader>
          <DialogTitle>Create Company</DialogTitle>
          <DialogDescription>
            Add a new company to the ERP system
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="create-name">Company Name</Label>
              <Input id="create-name" name="name" placeholder="Acme Corporation" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-slug">Slug</Label>
              <Input id="create-slug" name="slug" placeholder="acme-corp" required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="create-email">Email</Label>
              <Input id="create-email" name="email" type="email" placeholder="info@acme.com" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-phone">Phone</Label>
              <Input id="create-phone" name="phone" placeholder="+91 98765 43210" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="create-address">Address</Label>
            <Input id="create-address" name="address" placeholder="123 Business St" />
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
              Create Company
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* Edit Company Dialog */}
      <Dialog open={showEdit} onClose={() => { setShowEdit(false); setSelectedCompany(null); }}>
        <DialogHeader>
          <DialogTitle>Edit Company</DialogTitle>
          <DialogDescription>Update company details for {selectedCompany?.name}</DialogDescription>
        </DialogHeader>
        {selectedCompany && (
          <form onSubmit={handleEdit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Company Name</Label>
                <Input id="edit-name" name="name" defaultValue={selectedCompany.name} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-slug">Slug</Label>
                <Input id="edit-slug" name="slug" defaultValue={selectedCompany.slug} required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input id="edit-email" name="email" type="email" defaultValue={selectedCompany.email || ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Phone</Label>
                <Input id="edit-phone" name="phone" defaultValue={selectedCompany.phone || ""} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-address">Address</Label>
              <Input id="edit-address" name="address" defaultValue={selectedCompany.address || ""} />
            </div>

            {error && (
              <div className="rounded-lg bg-destructive/10 text-destructive text-sm p-3">
                {error}
              </div>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => { setShowEdit(false); setSelectedCompany(null); }}>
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
      <Dialog open={showDeleteConfirm} onClose={() => { setShowDeleteConfirm(false); setSelectedCompany(null); }}>
        <DialogHeader>
          <DialogTitle>Deactivate Company</DialogTitle>
          <DialogDescription>
            Are you sure you want to deactivate <strong>{selectedCompany?.name}</strong>? All users under this company will lose access.
          </DialogDescription>
        </DialogHeader>
        {error && (
          <div className="rounded-lg bg-destructive/10 text-destructive text-sm p-3">
            {error}
          </div>
        )}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => { setShowDeleteConfirm(false); setSelectedCompany(null); }}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Deactivate
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
