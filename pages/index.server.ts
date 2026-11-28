import { defineHandler, defineHead } from "void";
import type { InferProps } from "void";
import {
  coverPreloadLinks,
  loadCatalog,
  searchParamsFromUrl,
} from "@/features/book/book-loaders";

// Reads the query string on every request, so it is never prerendered
// (void.config.ts sets `output: "static"` for the feature-tests SSG page).
export const prerender = false;

export type Props = InferProps<typeof loader>;

export const loader = defineHandler(async (c) => {
  const searchParams = searchParamsFromUrl(c.req.url);
  const { books, total } = await loadCatalog(searchParams);
  return { books, total, searchParams };
});

export const head = defineHead<Props>((_c, props) => ({
  title: "Books",
  link: coverPreloadLinks(props.books),
}));
