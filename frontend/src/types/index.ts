export interface User {
  id: number;
  external_id: number | null;
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  phone: string | null;
  age: number | null;
  created_at: string;
  updated_at: string;
}

export interface Post {
  id: number;
  external_id: number | null;
  title: string;
  body: string;
  tags: string | null;
  reactions: number;
  user_id: number;
  created_at: string;
  updated_at: string;
}

export interface PostWithUser extends Post {
  user: User | null;
}

export interface UserWithPosts extends User {
  posts: Post[];
}

export interface Paginated<T> {
  items: T[];
  total: number;
  skip: number;
  limit: number;
}

export type SortOrder = "asc" | "desc";

export interface UserCreate {
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  phone?: string;
  age?: number;
}

export interface UserUpdate {
  first_name?: string;
  last_name?: string;
  username?: string;
  email?: string;
  phone?: string;
  age?: number;
}

export interface PostCreate {
  title: string;
  body: string;
  tags?: string;
  reactions?: number;
  user_id: number;
}

export interface PostUpdate {
  title?: string;
  body?: string;
  tags?: string;
  reactions?: number;
  user_id?: number;
}
