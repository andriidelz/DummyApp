import { useState } from "react";
import type { User, UserCreate, UserUpdate } from "../types";

interface UserFormProps {
  initial?: User;
  onSubmit: (data: UserCreate | UserUpdate) => void;
  loading?: boolean;
  onCancel: () => void;
}

export function UserForm({ initial, onSubmit, loading, onCancel }: UserFormProps) {
  const [form, setForm] = useState<UserCreate>({
    first_name: initial?.first_name ?? "",
    last_name: initial?.last_name ?? "",
    username: initial?.username ?? "",
    email: initial?.email ?? "",
    phone: initial?.phone ?? "",
    age: initial?.age ?? undefined,
  });

  const set = (key: keyof UserCreate) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [key]: key === "age" ? (e.target.value ? Number(e.target.value) : undefined) : e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="form">
      <div className="form-row">
        <div className="form-group">
          <label htmlFor="user-first-name">First Name *</label>
          <input 
            id="user-first-name" 
            className="input" 
            value={form.first_name} 
            onChange={set("first_name")} 
            required 
          />
        </div>
        <div className="form-group">
          <label htmlFor="user-last-name">Last Name *</label>
          <input 
            id="user-last-name" 
            className="input" 
            value={form.last_name} 
            onChange={set("last_name")} 
            required 
          />
        </div>
      </div>
      <div className="form-group">
        <label htmlFor="user-username">Username *</label>
        <input 
          id="user-username" 
          className="input" 
          value={form.username} 
          onChange={set("username")} 
          required 
        />
      </div>
      <div className="form-group">
        <label htmlFor="user-email">Email *</label>
        <input 
          id="user-email" 
          className="input" 
          type="email" 
          value={form.email} 
          onChange={set("email")} 
          required 
        />
      </div>
      <div className="form-row">
        <div className="form-group">
          <label htmlFor="user-phone">Phone</label>
          <input 
            id="user-phone" 
            className="input" 
            value={form.phone ?? ""} 
            onChange={set("phone")} 
          />
        </div>
        <div className="form-group">
          <label htmlFor="user-age">Age</label>
          <input 
            id="user-age" 
            className="input" 
            type="number" 
            min={1} 
            max={120} 
            value={form.age ?? ""} 
            onChange={set("age")} 
          />
        </div>
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Saving..." : initial ? "Update User" : "Create User"}
        </button>
      </div>
    </form>
  );
}
