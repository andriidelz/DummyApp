import api from "./client";
import type { Paginated, Post, PostCreate, PostUpdate, PostWithUser } from "../types";

export interface ListPostsParams {
  skip?: number;
  limit?: number;
  sort_by?: string;
  sort_order?: "asc" | "desc";
  user_id?: number;
}

export const postsApi = {
  list: (params: ListPostsParams = {}) =>
    api.get<Paginated<Post>>("/posts", { params }).then((r) => r.data),

  get: (id: number) =>
    api.get<PostWithUser>(`/posts/${id}`).then((r) => r.data),

  create: (data: PostCreate) =>
    api.post<Post>("/posts", data).then((r) => r.data),

  update: (id: number, data: PostUpdate) =>
    api.patch<Post>(`/posts/${id}`, data).then((r) => r.data),

  delete: (id: number) =>
    api.delete(`/posts/${id}`).then((r) => r.data),
};
