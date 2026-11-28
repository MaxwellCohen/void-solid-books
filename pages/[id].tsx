import { BackToBooksLink } from "@/features/book/components/back-to-books-link";
import { BookDetail } from "@/features/book/components/book-detail";
import type { Props } from "./[id].server";

export default function BookPage(props: Props) {
  return (
    <div class="flex flex-1 flex-col px-4 py-5 sm:px-6">
      <BackToBooksLink class="mb-6" />
      <BookDetail book={props.book} />
    </div>
  );
}
