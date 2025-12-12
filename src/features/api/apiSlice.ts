import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { Post, Comment } from "./types.ts";

export const apiSlice = createApi({
  reducerPath: "jsonPlaceholderApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "https://jsonplaceholder.typicode.com",
  }),
  endpoints: (builder) => ({
    // posts with pagination & optional title_like
    fetchPosts: builder.query<
      { data: Post[]; total: number },
      { page: number; limit: number; title?: string }
    >({
      query: ({ page, limit, title }) => {
        const params = new URLSearchParams();
        params.set("_page", String(page));
        params.set("_limit", String(limit));
        if (title) params.set("title_like", title);
        return { url: `/posts?${params.toString()}` };
      },
      // transformResponse чтобы вернуть и total через заголовок X-Total-Count
      transformResponse: (response: Post[], meta) => {
        const total =
          meta?.response?.headers.get("x-total-count") ??
          String(response.length);
        return { data: response, total: Number(total) };
      },
    }),
    fetchPostById: builder.query<Post, number>({
      query: (id) => `/posts/${id}`,
    }),
    fetchCommentsByPost: builder.query<Comment[], number>({
      query: (postId) => `/posts/${postId}/comments`,
    }),
  }),
});

export const {
  useFetchPostsQuery,
  useFetchPostByIdQuery,
  useFetchCommentsByPostQuery,
} = apiSlice;
