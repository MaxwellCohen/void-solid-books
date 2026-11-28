import { defineEnv, string } from 'void/env'

// Optional: without it the app serves the built-in preview catalog.
export default defineEnv({
  POSTGRES_URL: string().optional(),
})
