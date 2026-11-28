import { useNavigation, useRouter } from "@void/solid";
import { parseSearchParams, type SearchParams } from "@/lib/url-state";

/** Reactive, parsed search params from the Void router's current URL. */
export function useSearchParams(): () => SearchParams {
  const router = useRouter();
  return () => parseSearchParams(Object.fromEntries(router.query));
}

/** Navigate in place to `href`, keeping the scroll position (filters, search). */
export function useReplaceNavigate() {
  const router = useRouter();
  return (href: string, replace = true) =>
    router.visit(href, { replace, preserveScroll: true });
}

/** True while a Void page navigation is loading. */
export function useIsNavigating() {
  const navigation = useNavigation();
  return () => navigation.state !== "idle";
}
