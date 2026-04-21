import { useState } from "react";
import type { Post, PostCreate, PostUpdate, User } from "../types";

interface PostFormProps {
  initial?: Post;
  users: User[];
  defaultUserId?: number;
  onSubmit: (data: PostCreate | PostUpdate) => void;
  loading?: boolean;
  onCancel: () => void;
}

export function PostForm({ initial, users, defaultUserId, onSubmit, loading, onCancel }: PostFormProps) {
  const [form, setForm] = useState<PostCreate>({
    title: initial?.title ?? "",
    body: initial?.body ?? "",
    tags: initial?.tags ?? "",
    reactions: initial?.reactions ?? 0,
    user_id: initial?.user_id ?? defaultUserId ?? (users[0]?.id ?? 0),
  });

  const set = (key: keyof PostCreate) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({
      ...prev,
      [key]: key === "reactions" || key === "user_id" ? Number(e.target.value) : e.target.value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="form">
      <div className="form-group">
        <label htmlFor="post-author">Author *</label>
        <select id="post-author" className="input" value={form.user_id} onChange={set("user_id")} required>
            {/* ... options */}
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.first_name} {u.last_name} (@{u.username})
            </option>
          ))}
        </select>
      </div>
      <div className="form-group">
        <label htmlFor="post-title">Title *</label>
        <input id="post-title" className="input" value={form.title} onChange={set("title")} required />
      </div>
      <div className="form-group">
        <label htmlFor="post-body">Body *</label>
        <textarea id="post-body" className="input textarea" value={form.body} onChange={set("body")} rows={4} required />
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Tags</label>
          <input className="input" placeholder="tech, news, ..." value={form.tags ?? ""} onChange={set("tags")} />
        </div>
        <div className="form-group">
          <label htmlFor="post-reactions">Reactions</label>
          <input id="post-reactions" className="input" type="number" min={0} value={form.reactions} onChange={set("reactions")} />
        </div>
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Saving..." : initial ? "Update Post" : "Create Post"}
        </button>
      </div>
    </form>
  );
}
