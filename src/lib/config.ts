/**
 * The only module that reads process.env. Import typed values from here.
 */
export const config = {
  /** "production" | "preview" | "development" on Vercel; "development" locally. */
  env: process.env.VERCEL_ENV || "development",
  /** Short commit SHA of the deployment; "local" on a developer machine. */
  commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) || "local",
} as const;
