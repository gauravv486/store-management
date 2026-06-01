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
import { UserCircle, Plus, Loader2, Search, Pencil, Trash2 } from "lucide-react";
import { createEmployee, updateEmployee, deleteEmployee } from "@/modules/employee/actions";
import { hasPermission, isSuperAdmin } from "@/lib/permissions";
import { DEPARTMENTS, DESIGNATIONS } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";
import type { SessionUser } from "@/types";

interface EmployeesClientProps {
  employees?: {
    data: any[];
    total: number;
    page: number;
    totalPages: number;
  };
  availableUsers: { id: string; name: string; email: string }[];
  currentUser: SessionUser;
  search: string;
}

export function EmployeesClient({
  employees,
  availableUsers,
  currentUser,
  search: initialSearch,
}: EmployeesClientProps) {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchVal, setSearchVal] = useState(initialSearch);

  const canCreate = hasPermission(currentUser.role, "employees", "create");
  const canEdit = hasPermission(currentUser.role, "employees", "edit");
  const canDelete = hasPermission(currentUser.role, "employees", "delete");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/employees?search=${encodeURIComponent(searchVal)}`);
  };

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const result = await createEmployee(formData);
    if (result.success) {
      setShowCreate(false);
      router.refresh();
    } else {
      setError(result.error || "Failed to create employee");
    }
    setLoading(false);
  };

  const handleEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedEmployee) return;
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const result = await updateEmployee(selectedEmployee.id, formData);
    if (result.success) {
      setShowEdit(false);
      setSelectedEmployee(null);
      router.refresh();
    } else {
      setError(result.error || "Failed to update employee");
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!selectedEmployee) return;
    setLoading(true);
    setError("");
    const result = await deleteEmployee(selectedEmployee.id);
    if (result.success) {
      setShowDeleteConfirm(false);
      setSelectedEmployee(null);
      router.refresh();
    } else {
      setError(result.error || "Failed to deactivate employee");
    }
    setLoading(false);
  };

  const columns = [
    {
      key: "employeeId",
      label: "Employee ID",
      render: (item: any) => (
        <span className="text-sm font-mono">{item.employeeId}</span>
      ),
    },
    {
      key: "name",
      label: "Name",
      render: (item: any) => (
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-xs">
            {item.user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <p className="font-medium">{item.user?.name}</p>
            <p className="text-xs text-muted-foreground">{item.user?.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "department",
      label: "Department",
      render: (item: any) => (
        <span className="text-sm">{item.department || "—"}</span>
      ),
    },
    {
      key: "designation",
      label: "Designation",
      render: (item: any) => (
        <span className="text-sm">{item.designation || "—"}</span>
      ),
    },
    {
      key: "salary",
      label: "Salary",
      render: (item: any) => (
        <span className="text-sm">{item.salary ? formatCurrency(item.salary) : "—"}</span>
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
                      setSelectedEmployee(item);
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
                      setSelectedEmployee(item);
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
    ? "Manage employee profiles across all companies"
    : "Manage employee profiles in your company";

  return (
    <div className="space-y-6 animate-in">
      <PageHeader
        title="Employees"
        description={description}
        icon={UserCircle}
        actions={
          canCreate ? (
            <Button onClick={() => { setShowCreate(true); setError(""); }}>
              <Plus className="h-4 w-4" />
              New Employee
            </Button>
          ) : undefined
        }
      />

      <form onSubmit={handleSearch} className="flex gap-2 max-w-md">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search employees..."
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
        data={employees?.data || []}
        keyExtractor={(e: any) => e.id}
        page={employees?.page}
        totalPages={employees?.totalPages}
        onPageChange={(p) => router.push(`/employees?page=${p}&search=${searchVal}`)}
        emptyMessage="No employees found"
      />

      {/* Create Employee Dialog */}
      <Dialog open={showCreate} onClose={() => setShowCreate(false)}>
        <DialogHeader>
          <DialogTitle>Create Employee Profile</DialogTitle>
          <DialogDescription>
            Link a user account to an employee profile
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="create-userId">User Account</Label>
            <Select
              name="userId"
              options={availableUsers.map((u) => ({
                value: u.id,
                label: `${u.name} (${u.email})`,
              }))}
              placeholder="Select a user"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="create-department">Department</Label>
              <Select
                name="department"
                options={DEPARTMENTS.map((d) => ({ value: d, label: d }))}
                placeholder="Select department"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-designation">Designation</Label>
              <Select
                name="designation"
                options={DESIGNATIONS.map((d) => ({ value: d, label: d }))}
                placeholder="Select designation"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="create-phone">Phone</Label>
              <Input id="create-phone" name="phone" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-salary">Salary</Label>
              <Input id="create-salary" name="salary" type="number" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="create-address">Address</Label>
            <Input id="create-address" name="address" />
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
              Create Employee
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* Edit Employee Dialog */}
      <Dialog open={showEdit} onClose={() => { setShowEdit(false); setSelectedEmployee(null); }}>
        <DialogHeader>
          <DialogTitle>Edit Employee</DialogTitle>
          <DialogDescription>Update employee details for {selectedEmployee?.user?.name}</DialogDescription>
        </DialogHeader>
        {selectedEmployee && (
          <form onSubmit={handleEdit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-department">Department</Label>
                <Select
                  name="department"
                  options={DEPARTMENTS.map((d) => ({ value: d, label: d }))}
                  defaultValue={selectedEmployee.department || ""}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-designation">Designation</Label>
                <Select
                  name="designation"
                  options={DESIGNATIONS.map((d) => ({ value: d, label: d }))}
                  defaultValue={selectedEmployee.designation || ""}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Phone</Label>
                <Input id="edit-phone" name="phone" defaultValue={selectedEmployee.phone || ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-salary">Salary</Label>
                <Input id="edit-salary" name="salary" type="number" defaultValue={selectedEmployee.salary || ""} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-address">Address</Label>
              <Input id="edit-address" name="address" defaultValue={selectedEmployee.address || ""} />
            </div>

            {error && (
              <div className="rounded-lg bg-destructive/10 text-destructive text-sm p-3">
                {error}
              </div>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => { setShowEdit(false); setSelectedEmployee(null); }}>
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
      <Dialog open={showDeleteConfirm} onClose={() => { setShowDeleteConfirm(false); setSelectedEmployee(null); }}>
        <DialogHeader>
          <DialogTitle>Deactivate Employee</DialogTitle>
          <DialogDescription>
            Are you sure you want to deactivate the employee profile for <strong>{selectedEmployee?.user?.name}</strong>?
          </DialogDescription>
        </DialogHeader>
        {error && (
          <div className="rounded-lg bg-destructive/10 text-destructive text-sm p-3">
            {error}
          </div>
        )}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => { setShowDeleteConfirm(false); setSelectedEmployee(null); }}>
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
