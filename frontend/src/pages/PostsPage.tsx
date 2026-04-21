import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Tag } from "lucide-react";
import toast from "react-hot-toast";
import { postsApi } from "../api/posts";
import { usersApi } from "../api/users";
import { Modal } from "../components/Modal";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { SortableHeader } from "../components/SortableHeader";
import { Pagination } from "../components/Pagination";
import { PostForm } from "../components/PostForm";
import type { Post, PostCreate, PostUpdate, SortOrder } from "../types";

const LIMIT = 10;

export function PostsPage() {
  const qc = useQueryClient();

  const [skip, setSkip] = useState(0);
  const [sortBy, setSortBy] = useState("id");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [filterUserId, setFilterUserId] = useState<number | undefined>();

  const [createOpen, setCreateOpen] = useState(false);
  const [editPost, setEditPost] = useState<Post | null>(null);
  const [deletePost, setDeletePost] = useState<Post | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["posts", skip, sortBy, sortOrder, filterUserId],
    queryFn: () => postsApi.list({ skip, limit: LIMIT, sort_by: sortBy, sort_order: sortOrder, user_id: filterUserId }),
  });

  const { data: usersData } = useQuery({
    queryKey: ["users", 0, "id", "asc", "all"],
    queryFn: () => usersApi.list({ skip: 0, limit: 200 }),
  });
  const users = usersData?.items ?? [];

  const invalidate = () => qc.invalidateQueries({ queryKey: ["posts"] });

  const createMut = useMutation({
    mutationFn: (d: PostCreate) => postsApi.create(d),
    onSuccess: () => { toast.success("Post created"); setCreateOpen(false); invalidate(); },
    onError: (e: any) => toast.error(e.response?.data?.detail ?? "Error"),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: PostUpdate }) => postsApi.update(id, data),
    onSuccess: () => { toast.success("Post updated"); setEditPost(null); invalidate(); },
    onError: (e: any) => toast.error(e.response?.data?.detail ?? "Error"),
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => postsApi.delete(id),
    onSuccess: () => { toast.success("Post deleted"); setDeletePost(null); invalidate(); },
    onError: (e: any) => toast.error(e.response?.data?.detail ?? "Error"),
  });

  const handleSort = (field: string) => {
    if (field === sortBy) setSortOrder((o) => (o === "asc" ? "desc" : "asc"));
    else { setSortBy(field); setSortOrder("asc"); }
    setSkip(0);
  };

  const userMap = Object.fromEntries(users.map((u) => [u.id, u]));

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Posts</h1>
          <p className="page-subtitle">{data?.total ?? 0} total records</p>
        </div>
        <div className="header-actions">
          <select
            className="input select-sm"
            aria-label="Filter posts by author"
            value={filterUserId ?? ""}
            onChange={(e) => { setFilterUserId(e.target.value ? Number(e.target.value) : undefined); setSkip(0); }}
          >
            <option value="">All authors</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>{u.first_name} {u.last_name}</option>
            ))}
          </select>
          <button className="btn btn-primary" onClick={() => setCreateOpen(true)} disabled={users.length === 0}>
            <Plus size={15} /> New Post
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
                    <SortableHeader label="Title" field="title" currentSort={sortBy} currentOrder={sortOrder} onSort={handleSort} />
                    <th>Author</th>
                    <th>Tags</th>
                    <SortableHeader label="Reactions" field="reactions" currentSort={sortBy} currentOrder={sortOrder} onSort={handleSort} />
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data?.items.length === 0 && (
                    <tr><td colSpan={6} className="empty-cell">No posts yet. Go to Users page and click "Import from DummyJSON".</td></tr>
                  )}
                  {data?.items.map((p) => {
                    const author = userMap[p.user_id];
                    return (
                      <tr key={p.id}>
                        <td className="td-muted">#{p.id}</td>
                        <td className="td-bold td-max">{p.title}</td>
                        <td>
                          {author ? (
                            <span className="author-chip">@{author.username}</span>
                          ) : (
                            <span className="td-muted">#{p.user_id}</span>
                          )}
                        </td>
                        <td>
                          {p.tags ? (
                            <div className="tags-wrap">
                              {p.tags.split(",").slice(0, 3).map((t) => (
                                <span key={t} className="tag"><Tag size={10} />{t.trim()}</span>
                              ))}
                            </div>
                          ) : "—"}
                        </td>
                        <td>
                          <span className="reactions-badge">❤️ {p.reactions}</span>
                        </td>
                        <td>
                          <div className="row-actions">
                            <button className="icon-btn" title="Edit" onClick={() => setEditPost(p)}><Pencil size={14} /></button>
                            <button className="icon-btn icon-btn-danger" title="Delete" onClick={() => setDeletePost(p)}><Trash2 size={14} /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination skip={skip} limit={LIMIT} total={data?.total ?? 0} onPageChange={setSkip} />
          </>
        )}
      </div>

      {createOpen && (
        <Modal title="Create Post" onClose={() => setCreateOpen(false)}>
          <PostForm users={users} onSubmit={(d) => createMut.mutate(d as PostCreate)} loading={createMut.isPending} onCancel={() => setCreateOpen(false)} />
        </Modal>
      )}

      {editPost && (
        <Modal title="Edit Post" onClose={() => setEditPost(null)}>
          <PostForm initial={editPost} users={users} onSubmit={(d) => updateMut.mutate({ id: editPost.id, data: d as PostUpdate })} loading={updateMut.isPending} onCancel={() => setEditPost(null)} />
        </Modal>
      )}

      {deletePost && (
        <ConfirmDialog
          message={`Delete post "${deletePost.title}"?`}
          onConfirm={() => deleteMut.mutate(deletePost.id)}
          onCancel={() => setDeletePost(null)}
          loading={deleteMut.isPending}
        />
      )}
    </div>
  );
}
