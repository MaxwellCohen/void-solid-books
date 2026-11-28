import type { ErrorPageProps } from "@void/solid";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function NotFound(_props: ErrorPageProps) {
  return (
    <div class="flex flex-1 flex-col px-4 py-5 sm:px-6">
      <EmptyState body="We couldn't find a book with that id." title="Book not found">
        <Button class="mt-1" href="/" variant="secondary">
          Back to the shelf
        </Button>
      </EmptyState>
    </div>
  );
}
