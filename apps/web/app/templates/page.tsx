import Link from "next/link";
import { api, type TemplateSummary } from "@/lib/api";

export const dynamic = "force-dynamic";

const categories = [
  { id: "", label: "All" },
  { id: "wedding", label: "Wedding" },
  { id: "engagement", label: "Engagement" },
  { id: "birthday", label: "Birthday" },
  { id: "housewarming", label: "Housewarming" },
];

async function getTemplates(): Promise<TemplateSummary[]> {
  try {
    const data = await api.templates();
    return data.templates;
  } catch {
    return [];
  }
}

export default async function TemplatesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const templates = await getTemplates();
  const visible = category ? templates.filter((t) => t.category === category) : templates;

  return (
    <div>
      <header className="sticky top-0 z-40 border-b border-[var(--is-color-ink-800)]/10 bg-[var(--is-color-paper-50)]/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href="/" className="font-display text-xl tracking-tight">
            Invite<span className="text-[var(--is-color-terracotta-600)]">Studio</span>
          </Link>
          <Link
            href="/create"
            className="rounded-[8px] bg-[var(--is-color-terracotta-600)] px-4 py-2 text-sm font-medium text-[var(--is-color-paper-50)] hover:bg-[var(--is-color-terracotta-500)]"
          >
            Create invitation
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-12">
        <h1 className="font-display text-4xl tracking-tight">Templates</h1>
        <p className="mt-2 max-w-xl text-[var(--is-color-ink-700)]">
          Five designs, four occasions. Every template renders Tamil and English
          beautifully — switch designs later without re-entering your details.
        </p>

        <nav className="mt-8 flex flex-wrap gap-2" aria-label="Category filter">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={c.id ? `/templates?category=${c.id}` : "/templates"}
              className={`rounded-full px-4 py-1.5 text-sm transition-colors ${
                (category ?? "") === c.id
                  ? "bg-[var(--is-color-ink-900)] text-[var(--is-color-paper-50)]"
                  : "border border-[var(--is-color-ink-800)]/20 text-[var(--is-color-ink-700)] hover:bg-[var(--is-color-paper-200)]"
              }`}
            >
              {c.label}
            </Link>
          ))}
        </nav>

        {visible.length === 0 ? (
          <p className="mt-16 text-center text-[var(--is-color-ink-600)]">
            Could not load templates. Is the API running?
          </p>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((t) => (
              <Link
                key={t.id}
                href={`/templates/${t.id}`}
                className="group rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-[var(--is-color-paper-0)] p-6 transition-shadow hover:shadow-[0_8px_30px_rgba(20,16,12,0.10)]"
              >
                <TemplateSwatch template={t} />
                <p className="mt-4 text-xs tracking-[0.15em] text-[var(--is-color-terracotta-600)] uppercase">
                  {t.category}
                </p>
                <h2 className="font-display mt-1 text-xl">{t.name}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--is-color-ink-700)]">{t.description}</p>
                <p className="mt-4 text-sm font-medium text-[var(--is-color-ink-900)] group-hover:text-[var(--is-color-terracotta-600)]">
                  View &amp; customise →
                </p>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function TemplateSwatch({ template }: { template: TemplateSummary }) {
  const p = template.palettes[0]!;
  return (
    <div
      className="flex h-40 items-center justify-center rounded-[10px]"
      style={{ background: p.bg }}
      aria-hidden
    >
      <div className="text-center" style={{ color: p.fg }}>
        <p className="font-display text-lg" style={{ color: p.accent }}>
          {template.name.split(" ")[0]}
        </p>
        <p className="mt-1 text-[0.6rem] tracking-[0.25em] uppercase opacity-80">you are invited</p>
      </div>
    </div>
  );
}
