import { createEffect, createSignal, createUniqueId, on, onCleanup } from "solid-js";
import { useNavigation, useRouter } from "@void/solid";
import { IconButton } from "@/components/ui/icon-button";
import { SearchIcon, XIcon } from "@/components/ui/icons";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { buildHref, withFilters } from "@/lib/url-state";
import { useSearchParams } from "@/lib/void-nav";

const DEBOUNCE_MS = 220;

export function BookSearch() {
  const router = useRouter();
  const navigation = useNavigation();
  const searchParams = useSearchParams();
  const [draft, setDraft] = createSignal<string>();
  const inputId = createUniqueId();
  const committed = () => searchParams().search ?? "";
  const value = () => draft() ?? committed();

  createEffect(on(committed, () => setDraft(undefined), { defer: true }));

  let timer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => {
    if (timer) clearTimeout(timer);
  });

  // Searching: a navigation to the catalog is loading with a search change.
  const searching = () =>
    navigation.state !== "idle" &&
    navigation.location?.pathname === "/" &&
    (navigation.location.searchParams.get("search") ?? "") !== committed();

  function navigate(nextValue: string) {
    const query = nextValue.trim();
    const current = searchParams();
    void router.visit(buildHref(withFilters(current, { search: query || undefined })), {
      replace: router.path === "/",
      preserveScroll: true,
    });
  }

  function schedule(nextValue: string) {
    setDraft(nextValue);
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => navigate(nextValue), DEBOUNCE_MS);
  }

  return (
    <form
      aria-busy={searching() ? "true" : undefined}
      class="relative flex-1"
      data-filtering={searching() ? "" : undefined}
      onSubmit={(event) => {
        event.preventDefault();
        if (timer) clearTimeout(timer);
        navigate(value());
      }}
      role="search"
    >
      <label class="sr-only" for={inputId}>
        Search books
      </label>
      <span
        aria-hidden="true"
        class="text-muted pointer-events-none absolute top-1/2 left-3.5 flex size-4 -translate-y-1/2 items-center justify-center"
      >
        {searching() ? (
          <Spinner class="size-4" />
        ) : (
          <SearchIcon class="size-4" />
        )}
      </span>
      <Input
        class="peer"
        id={inputId}
        name="search"
        onInput={(event) => {
          schedule((event.currentTarget as HTMLInputElement).value);
        }}
        placeholder="Search books…"
        type="search"
        value={value()}
        variant="search"
      />
      <IconButton
        class="absolute top-1/2 right-1.5 -translate-y-1/2 peer-placeholder-shown:hidden"
        label="Clear search"
        onClick={() => {
          if (timer) clearTimeout(timer);
          setDraft("");
          navigate("");
        }}
      >
        <XIcon class="size-4" />
      </IconButton>
    </form>
  );
}
