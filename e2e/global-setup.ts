/**
 * Playwright global setup: bounded readiness gate before any spec runs.
 * Fails fast with a clear message instead of mysterious locator timeouts.
 */
import { execFileSync } from "node:child_process";

export default function globalSetup() {
  try {
    execFileSync(process.execPath, ["e2e/wait-for-servers.mjs"], {
      stdio: "inherit",
      cwd: process.cwd(),
      timeout: 120_000,
    });
  } catch {
    throw new Error(
      "Servers are not healthy (see [ready] output above). The API health URL is /api/health; /health 404s by design.",
    );
  }
}
