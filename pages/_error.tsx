import type { ErrorPageProps } from "@void/solid";
import { useRouter } from "@void/solid";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";

export default function ErrorPage(props: ErrorPageProps) {
  const router = useRouter();
  return (
    <ErrorState body={props.error.message} title="Can't load books">
      <Button class="mt-1" onClick={() => void router.refresh()} size="sm" variant="secondary">
        Try again
      </Button>
    </ErrorState>
  );
}
