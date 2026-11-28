import { Link } from "@void/solid";

export const layout = "!plain";

export default function RoutePrefetchingPage() {
  return (
    <>
      <h1>route-prefetching</h1>
      <Link href="/feature-tests/route-prefetching/target" prefetch="hover" data-testid="prefetch-link">
        Go to target (prefetch on hover)
      </Link>
    </>
  );
}
