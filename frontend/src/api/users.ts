import api from "./client";
import type { Paginated, User, UserCreate, UserUpdate, UserWithPosts } from "../types";

export interface ListUsersParams {
  skip?: number;
  limit?: number;
  sort_by?: string;
  sort_order?: "asc" | "desc";
}

export const usersApi = {
  list: (params: ListUsersParams = {}) =>
    api.get<Paginated<User>>("/users", { params }).then((r) => r.data),

  get: (id: number) =>
    api.get<UserWithPosts>(`/users/${id}`).then((r) => r.data),

  create: (data: UserCreate) =>
    api.post<User>("/users", data).then((r) => r.data),

  update: (id: number, data: UserUpdate) =>
    api.patch<User>(`/users/${id}`, data).then((r) => r.data),

  delete: (id: number) =>
    api.delete(`/users/${id}`).then((r) => r.data),
};
