// Server-only helpers shared by the page loaders in pages/*.server.ts.
import {
  getBookById,
  getBooksCount,
  getBooksPage,
} from "@/features/book/book-queries";
import {
  EMPTY_IMAGE_URL,
  getLargeBookImageUrl,
  PRIORITY_COVER_COUNT,
} from "@/features/book/book-constants";
import { toBookFilters, toBookQuery } from "@/features/book/book-utils";
import {
  getApiDelayMs,
  MAX_API_DELAY_MS,
  parseSearchParams,
  type SearchParams,
} from "@/lib/url-state";
import { delay } from "@/lib/utils";

function waitForApiDelay(requestedMs = 0) {
  const envMs = Number(process.env.API_DELAY_MS ?? 0);
  const uiMs = Number.isFinite(requestedMs)
    ? Math.min(MAX_API_DELAY_MS, Math.max(0, requestedMs))
    : 0;
  const ms = uiMs > 0 ? uiMs : envMs;
  return delay(ms, ms > 0);
}

export function searchParamsFromUrl(url: string): SearchParams {
  return parseSearchParams(Object.fromEntries(new URL(url).searchParams));
}

export async function loadCatalog(searchParams: SearchParams) {
  const query = toBookQuery(searchParams);
  await waitForApiDelay(getApiDelayMs(searchParams));
  const [books, total] = await Promise.all([
    getBooksPage(query),
    getBooksCount(toBookFilters(query)),
  ]);
  return { books, total };
}

export async function loadBook(id: string, searchParams: SearchParams) {
  await waitForApiDelay(getApiDelayMs(searchParams));
  return getBookById(id);
}

/** <link rel=preload> descriptors for the first covers, for head(). */
export function coverPreloadLinks(books: readonly { image_url: string | null }[]) {
  const sources = new Set(
    books
      .slice(0, PRIORITY_COVER_COUNT)
      .map((book) => getLargeBookImageUrl(book.image_url ?? EMPTY_IMAGE_URL)),
  );
  return [...sources].map((href) => ({
    rel: "preload",
    as: "image",
    href,
    fetchpriority: "high",
  }));
}
