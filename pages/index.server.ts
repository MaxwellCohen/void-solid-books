import { defineHandler, defineHead } from "void";
import type { InferProps } from "void";
import {
  coverPreloadLinks,
  loadCatalog,
  searchParamsFromUrl,
} from "@/features/book/book-loaders";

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
