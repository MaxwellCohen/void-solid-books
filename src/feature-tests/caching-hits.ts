// Server-side count of loader runs for /feature-tests/caching.
let hits = 0;
export const recordHit = () => ++hits;
export const readHits = () => hits;
