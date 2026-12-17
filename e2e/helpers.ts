/**
 * API-side test setup helper: signs up a fresh email/password account and
 * publishes a fully valid invitation, returning slug + session cookies so
 * specs can reuse the session without re-doing UI auth.
 *
 * Each call uses a unique email (callers timestamp it) — signup is one-shot.
 */
const API = process.env.E2E_API_URL ?? "http://localhost:8000";

export interface SetupResult {
  email: string;
  slug: string;
  invitationId: string;
  cookies: Array<{ name: string; value: string; domain: string; path: string }>;
}

export async function apiSetup(email: string): Promise<SetupResult> {
  const jar: Array<{ name: string; value: string }> = [];

  async function call(method: string, path: string, body?: unknown): Promise<any> {
    const res = await fetch(API + path, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(jar.length ? { Cookie: jar.map((c) => `${c.name}=${c.value}`).join("; ") } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    for (const cookie of (res.headers as Headers).getSetCookie?.() ?? []) {
      const [pair] = cookie.split(";");
      const idx = pair.indexOf("=");
      if (idx > 0) jar.push({ name: pair.slice(0, idx), value: pair.slice(idx + 1) });
    }
    if (!res.ok) throw new Error(`${method} ${path} -> ${res.status} ${await res.text()}`);
    return res.json();
  }

  await call("POST", "/api/auth/signup", { email, password: "e2e-passw0rd!", name: "E2E Host" });

  const created = await call("POST", "/api/invitations", { category: "wedding", template_id: "wedding-01" });
  const invitationId: string = created.invitation.id;

  const content = {
    schemaVersion: 1,
    title: "Karthik & Priya — E2E",
    category: "wedding",
    names: { en: "Karthik & Priya", ta: "கார்த்திக் & பிரியா" },
    familyLines: [{ en: "weds daughter of Lakshmi & Subramanian", ta: "" }],
    wishesEnabled: true,
    ceremonies: [
      { id: "c1", name: { en: "Muhurtham", ta: "முகூர்த்தம்" }, date: "2027-02-10", startTime: "06:30", endTime: "07:30", endsNextDay: false, venueId: "v1" },
      { id: "c2", name: { en: "Reception", ta: "" }, date: "2027-02-10", startTime: "19:00", endTime: "22:30", endsNextDay: false, venueId: "v1" },
    ],
    venues: [
      { id: "v1", name: { en: "Sri Krishna Mandapam", ta: "" }, address: "1 Anna Salai, Chennai", mapLink: "https://maps.google.com/?q=annasalai" },
    ],
    photos: [],
    appearance: { templateId: "wedding-01", paletteId: "default", typographyId: "default", animationId: "default" },
    languages: ["en", "ta"],
    passwordHash: null,
    rsvpDeadline: null,
  };
  await call("PATCH", `/api/invitations/${invitationId}`, { content });

  const order = await call("POST", "/api/commerce/orders", { invitation_id: invitationId });
  await call("POST", "/api/commerce/mock-pay", { order_id: order.order.id, outcome: "success" });
  await call("POST", "/api/commerce/verify", { order_id: order.order.id });
  const published = await call("POST", `/api/invitations/${invitationId}/publish`, {});

  return {
    email,
    invitationId,
    slug: published.invitation.slug,
    cookies: jar.map((c) => ({ name: c.name, value: c.value, domain: "localhost", path: "/" })),
  };
}
