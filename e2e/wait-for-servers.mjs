/**
 * Bounded server readiness check.
 * Usage: node e2e/wait-for-servers.mjs   (exit 0 when all healthy, 1 with clear output)
 * The API health URL is /api/health (NOT /health — /health returns 404 by design).
 */
const PROBES = [
  { name: "api", url: "http://localhost:8000/api/health", expectJson: true },
  { name: "web", url: "http://localhost:3000/", expectJson: false },
  { name: "design-system", url: "http://localhost:3001/", expectJson: false },
];

const MAX_ATTEMPTS = 30;
const INTERVAL_MS = 2000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function probe(p) {
  try {
    const res = await fetch(p.url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return { ok: false, why: `HTTP ${res.status}` };
    if (p.expectJson) {
      const body = await res.json();
      if (body.ok !== true) return { ok: false, why: `unexpected body ${JSON.stringify(body)}` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, why: err.message };
  }
}

for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
  const results = await Promise.all(PROBES.map(probe));
  const failed = PROBES.filter((_, i) => !results[i].ok);
  if (failed.length === 0) {
    console.log(`[ready] all servers healthy (attempt ${attempt})`);
    process.exit(0);
  }
  if (attempt === MAX_ATTEMPTS) {
    console.error("[ready] FAILED readiness after bounded retries:");
    for (const p of failed) console.error(`  - ${p.name}: ${p.url} → ${results[PROBES.indexOf(p)].why}`);
    console.error("  Start them with: pnpm dev  (or the commands in PROJECT_STATUS.md)");
    process.exit(1);
  }
  await sleep(INTERVAL_MS);
}
