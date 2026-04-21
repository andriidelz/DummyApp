import api from "./client";

export const seedApi = {
  seed: () => 
    api
      .post<{ message: string; imported_users: number; imported_posts: number }>("/seed")
      .then((r) => r.data),
};
