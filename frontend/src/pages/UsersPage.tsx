import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { usersApi } from "../api/users";
import { seedApi } from "../api/seed";
import { Modal } from "../components/Modal";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { SortableHeader } from "../components/SortableHeader";
import { Pagination } from "../components/Pagination";
import { UserForm } from "../components/UserForm";
import type { User, UserCreate, UserUpdate, SortOrder } from "../types";

const LIMIT = 10;

export function UsersPage() {
  const qc = useQueryClient();

  const [skip, setSkip] = useState(0);
  const [sortBy, setSortBy] = useState("id");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

  const [createOpen, setCreateOpen] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [deleteUser, setDeleteUser] = useState<User | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["users", skip, sortBy, sortOrder],
    queryFn: () => usersApi.list({ skip, limit: LIMIT, sort_by: sortBy, sort_order: sortOrder }),
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ["users"] });

  const createMut = useMutation({
    mutationFn: (d: UserCreate) => usersApi.create(d),
    onSuccess: () => { toast.success("User created"); setCreateOpen(false); invalidate(); },
    onError: (e: any) => toast.error(e.response?.data?.detail ?? "Error"),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UserUpdate }) => usersApi.update(id, data),
    onSuccess: () => { toast.success("User updated"); setEditUser(null); invalidate(); },
    onError: (e: any) => toast.error(e.response?.data?.detail ?? "Error"),
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => usersApi.delete(id),
    onSuccess: () => { toast.success("User deleted"); setDeleteUser(null); invalidate(); },
    onError: (e: any) => toast.error(e.response?.data?.detail ?? "Error"),
  });

  const seedMut = useMutation({
    mutationFn: () => seedApi.seed(),
    onSuccess: (d) => { toast.success(`Seeded: ${d.imported_users} users, ${d.imported_posts} posts`); invalidate(); qc.invalidateQueries({ queryKey: ["posts"] }); },
    onError: () => toast.error("Seed failed"),
  });

  const handleSort = (field: string) => {
    if (field === sortBy) setSortOrder((o) => (o === "asc" ? "desc" : "asc"));
    else { setSortBy(field); setSortOrder("asc"); }
    setSkip(0);
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">{data?.total ?? 0} total records</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-ghost" onClick={() => seedMut.mutate()} disabled={seedMut.isPending}>
            <RefreshCw size={15} />
            {seedMut.isPending ? "Seeding..." : "Import from DummyJSON"}
          </button>
          <button className="btn btn-primary" onClick={() => setCreateOpen(true)}>
            <Plus size={15} /> New User
          </button>
        </div>
      </div>

      <div className="card">
        {isLoading ? (
          <div className="loader-wrap"><div className="loader" /></div>
        ) : (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <SortableHeader label="ID" field="id" currentSort={sortBy} currentOrder={sortOrder} onSort={handleSort} />
                    <SortableHeader label="Name" field="first_name" currentSort={sortBy} currentOrder={sortOrder} onSort={handleSort} />
                    <SortableHeader label="Username" field="username" currentSort={sortBy} currentOrder={sortOrder} onSort={handleSort} />
                    <SortableHeader label="Email" field="email" currentSort={sortBy} currentOrder={sortOrder} onSort={handleSort} />
                    <SortableHeader label="Age" field="age" currentSort={sortBy} currentOrder={sortOrder} onSort={handleSort} />
                    <th>Phone</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data?.items.length === 0 && (
                    <tr><td colSpan={7} className="empty-cell">No users yet. Import from DummyJSON or create one.</td></tr>
                  )}
                  {data?.items.map((u) => (
                    <tr key={u.id}>
                      <td className="td-muted">#{u.id}</td>
                      <td className="td-bold">{u.first_name} {u.last_name}</td>
                      <td className="td-mono">@{u.username}</td>
                      <td>{u.email}</td>
                      <td>{u.age ?? "—"}</td>
                      <td className="td-muted">{u.phone ?? "—"}</td>
                      <td>
                        <div className="row-actions">
                          <button className="icon-btn" title="Edit" onClick={() => setEditUser(u)}><Pencil size={14} /></button>
                          <button className="icon-btn icon-btn-danger" title="Delete" onClick={() => setDeleteUser(u)}><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination skip={skip} limit={LIMIT} total={data?.total ?? 0} onPageChange={setSkip} />
          </>
        )}
      </div>

      {createOpen && (
        <Modal title="Create User" onClose={() => setCreateOpen(false)}>
          <UserForm onSubmit={(d) => createMut.mutate(d as UserCreate)} loading={createMut.isPending} onCancel={() => setCreateOpen(false)} />
        </Modal>
      )}

      {editUser && (
        <Modal title="Edit User" onClose={() => setEditUser(null)}>
          <UserForm initial={editUser} onSubmit={(d) => updateMut.mutate({ id: editUser.id, data: d as UserUpdate })} loading={updateMut.isPending} onCancel={() => setEditUser(null)} />
        </Modal>
      )}

      {deleteUser && (
        <ConfirmDialog
          message={`Delete user "${deleteUser.username}"? All their posts will also be deleted.`}
          onConfirm={() => deleteMut.mutate(deleteUser.id)}
          onCancel={() => setDeleteUser(null)}
          loading={deleteMut.isPending}
        />
      )}
    </div>
  );
}
