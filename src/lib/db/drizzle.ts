import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

type Database = ReturnType<typeof drizzle>;

let db: Database | null = null;
let boundUrl: string | undefined;

/** The Drizzle client, or null when POSTGRES_URL is unset (preview catalog). */
export function getDb(): Database | null {
  const url = process.env.POSTGRES_URL?.trim();
  if (!url) return null;
  if (!db || boundUrl !== url) {
    db = drizzle(neon(url));
    boundUrl = url;
  }
  return db;
}
