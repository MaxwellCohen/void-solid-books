import { HTTPException } from "hono/http-exception";
import { defineHandler, defineHead } from "void";
import type { InferProps } from "void";
import {
  coverPreloadLinks,
  loadBook,
  searchParamsFromUrl,
} from "@/features/book/book-loaders";

export type Props = InferProps<typeof loader>;

export const loader = defineHandler(async (c) => {
  const id = c.req.param("id") ?? "";
  try {
    const book = await loadBook(id, searchParamsFromUrl(c.req.url));
    return { book };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "Book not found" || message === "Invalid book ID") {
      throw new HTTPException(404, { message: "Book not found" });
    }
    throw error;
  }
});

export const head = defineHead<Props>((_c, props) => ({
  title: props.book.title,
  link: coverPreloadLinks([props.book]),
}));
