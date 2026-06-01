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
import { Users, Plus, Loader2, Search, Pencil, Trash2, UserX, UserCheck } from "lucide-react";
import { createUser, updateUser, deleteUser } from "@/modules/user/actions";
import { isSuperAdmin, hasPermission } from "@/lib/permissions";
import type { SessionUser } from "@/types";

interface UsersClientProps {
  users?: {
    data: any[];
    total: number;
    page: number;
    totalPages: number;
  };
  companies: { id: string; name: string }[];
  currentUser: SessionUser;
  search: string;
}

export function UsersClient({
  users,
  companies,
  currentUser,
  search: initialSearch,
}: UsersClientProps) {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchVal, setSearchVal] = useState(initialSearch);

  const canCreate = hasPermission(currentUser.role, "users", "create");
  const canEdit = hasPermission(currentUser.role, "users", "edit");
  const canDelete = hasPermission(currentUser.role, "users", "delete");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/users?search=${encodeURIComponent(searchVal)}`);
  };

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    if (!isSuperAdmin(currentUser.role) && currentUser.companyId) {
      formData.set("companyId", currentUser.companyId);
    }

    const result = await createUser(formData);
    if (result.success) {
      setShowCreate(false);
      router.refresh();
    } else {
      setError(result.error || "Failed to create user");
    }
    setLoading(false);
  };

  const handleEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedUser) return;
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const result = await updateUser(selectedUser.id, formData);
    if (result.success) {
      setShowEdit(false);
      setSelectedUser(null);
      router.refresh();
    } else {
      setError(result.error || "Failed to update user");
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!selectedUser) return;
    setLoading(true);
    const result = await deleteUser(selectedUser.id);
    if (result.success) {
      setShowDeleteConfirm(false);
      setSelectedUser(null);
      router.refresh();
    } else {
      setError(result.error || "Failed to deactivate user");
    }
    setLoading(false);
  };

  const handleToggleActive = async (user: any) => {
    const formData = new FormData();
    formData.set("isActive", user.isActive ? "false" : "true");
    await updateUser(user.id, formData);
    router.refresh();
  };

  const roleOptions = isSuperAdmin(currentUser.role)
    ? [
        { value: "company_admin", label: "Company Admin" },
        { value: "manager", label: "Manager" },
        { value: "employee", label: "Employee" },
      ]
    : [
        { value: "manager", label: "Manager" },
        { value: "employee", label: "Employee" },
      ];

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

  const columns = [
    {
      key: "name",
      label: "Name",
      render: (item: any) => (
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-xs">
            {item.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <p className="font-medium">{item.name}</p>
            <p className="text-xs text-muted-foreground">{item.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "username",
      label: "Username",
      render: (item: any) => (
        <span className="text-sm font-mono">@{item.username}</span>
      ),
    },
    {
      key: "role",
      label: "Role",
      render: (item: any) => (
        <Badge variant="secondary" className="capitalize">
          {item.role?.replace("_", " ")}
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
    {
      key: "isActive",
      label: "Status",
      render: (item: any) => (
        <Badge variant={item.isActive ? "success" : "destructive"}>
          {item.isActive ? "Active" : "Inactive"}
        </Badge>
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
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedUser(item);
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
                        handleToggleActive(item);
                      }}
                      title={item.isActive ? "Deactivate" : "Activate"}
                    >
                      {item.isActive ? (
                        <UserX className="h-3.5 w-3.5 text-yellow-500" />
                      ) : (
                        <UserCheck className="h-3.5 w-3.5 text-green-500" />
                      )}
                    </Button>
                  </>
                )}
                {canDelete && item.id !== currentUser.id && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedUser(item);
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
    ? "Manage users across all companies"
    : "Manage users in your company";

  return (
    <div className="space-y-6 animate-in">
      <PageHeader
        title="Users"
        description={description}
        icon={Users}
        actions={
          canCreate ? (
            <Button onClick={() => { setShowCreate(true); setError(""); }}>
              <Plus className="h-4 w-4" />
              New User
            </Button>
          ) : undefined
        }
      />

      {/* Search bar */}
      <form onSubmit={handleSearch} className="flex gap-2 max-w-md">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search users..."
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
        data={users?.data || []}
        keyExtractor={(u: any) => u.id}
        page={users?.page}
        totalPages={users?.totalPages}
        onPageChange={(p) => router.push(`/users?page=${p}&search=${searchVal}`)}
        emptyMessage="No users found"
      />

      {/* Create User Dialog */}
      <Dialog open={showCreate} onClose={() => setShowCreate(false)}>
        <DialogHeader>
          <DialogTitle>Create User</DialogTitle>
          <DialogDescription>Add a new user to the system</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="create-name">Full Name</Label>
              <Input id="create-name" name="name" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-username">Username</Label>
              <Input id="create-username" name="username" required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="create-email">Email</Label>
              <Input id="create-email" name="email" type="email" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-password">Password</Label>
              <Input id="create-password" name="password" type="password" required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="create-role">Role</Label>
              <Select
                name="role"
                options={roleOptions}
                defaultValue="employee"
              />
            </div>
            {isSuperAdmin(currentUser.role) && (
              <div className="space-y-2">
                <Label htmlFor="create-companyId">Company</Label>
                <Select
                  name="companyId"
                  options={companies.map((c) => ({
                    value: c.id,
                    label: c.name,
                  }))}
                  placeholder="Select company"
                />
              </div>
            )}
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
              Create User
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={showEdit} onClose={() => { setShowEdit(false); setSelectedUser(null); }}>
        <DialogHeader>
          <DialogTitle>Edit User</DialogTitle>
          <DialogDescription>Update user information for {selectedUser?.name}</DialogDescription>
        </DialogHeader>
        {selectedUser && (
          <form onSubmit={handleEdit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Full Name</Label>
                <Input id="edit-name" name="name" defaultValue={selectedUser.name} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input id="edit-email" name="email" type="email" defaultValue={selectedUser.email} required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-role">Role</Label>
                <Select
                  name="role"
                  options={roleOptions}
                  defaultValue={selectedUser.role}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-isActive">Status</Label>
                <Select
                  name="isActive"
                  options={[
                    { value: "true", label: "Active" },
                    { value: "false", label: "Inactive" },
                  ]}
                  defaultValue={selectedUser.isActive ? "true" : "false"}
                />
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-destructive/10 text-destructive text-sm p-3">
                {error}
              </div>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => { setShowEdit(false); setSelectedUser(null); }}>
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
      <Dialog open={showDeleteConfirm} onClose={() => { setShowDeleteConfirm(false); setSelectedUser(null); }}>
        <DialogHeader>
          <DialogTitle>Deactivate User</DialogTitle>
          <DialogDescription>
            Are you sure you want to deactivate <strong>{selectedUser?.name}</strong>? They will no longer be able to log in.
          </DialogDescription>
        </DialogHeader>
        {error && (
          <div className="rounded-lg bg-destructive/10 text-destructive text-sm p-3">
            {error}
          </div>
        )}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => { setShowDeleteConfirm(false); setSelectedUser(null); }}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Deactivate User
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
