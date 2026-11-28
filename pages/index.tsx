import { BookGrid } from "@/features/book/components/book-grid";
import { BookPagination } from "@/features/book/components/book-pagination";
import type { Props } from "./index.server";

export default function Home(props: Props) {
  return (
    <div class="flex min-h-0 flex-1 flex-col">
      <div class="flex-1 px-4 py-5 transition-opacity duration-200 ease-out group-has-[[data-filtering]]:opacity-60 sm:px-6">
        <BookGrid books={props.books} searchParams={props.searchParams} />
      </div>
      <footer class="border-divider dark:border-divider-dark mt-auto border-t px-4 py-3 sm:px-6">
        <BookPagination searchParams={props.searchParams} total={props.total} />
      </footer>
    </div>
  );
}
