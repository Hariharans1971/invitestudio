import Link from "next/link";
import { notFound } from "next/navigation";
import { api } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function TemplateDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let template;
  try {
    template = (await api.template(id)).template;
  } catch {
    notFound();
  }

  return (
    <div>
      <header className="sticky top-0 z-40 border-b border-[var(--is-color-ink-800)]/10 bg-[var(--is-color-paper-50)]/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href="/" className="font-display text-xl tracking-tight">
            Invite<span className="text-[var(--is-color-terracotta-600)]">Studio</span>
          </Link>
          <Link
            href={`/create?template=${template.id}`}
            className="rounded-[8px] bg-[var(--is-color-terracotta-600)] px-4 py-2 text-sm font-medium text-[var(--is-color-paper-50)] hover:bg-[var(--is-color-terracotta-500)]"
          >
            Use this template
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-12">
        <p className="text-xs tracking-[0.2em] text-[var(--is-color-terracotta-600)] uppercase">{template.category}</p>
        <h1 className="font-display mt-2 text-4xl tracking-tight">{template.name}</h1>
        <p className="mt-3 max-w-xl text-[var(--is-color-ink-700)]">{template.description}</p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {template.palettes.map((p) => (
            <div key={p.id} className="rounded-[14px] border border-[var(--is-color-ink-800)]/12 p-6" style={{ background: p.bg }}>
              <p className="font-display text-xl" style={{ color: p.accent }}>
                You are invited
              </p>
              <p className="mt-2 text-sm" style={{ color: p.fg }}>
                {p.name} palette
              </p>
            </div>
          ))}
        </div>

        <dl className="rule mt-10 grid gap-6 pt-8 sm:grid-cols-3">
          <div>
            <dt className="text-xs tracking-wide text-[var(--is-color-ink-600)] uppercase">Photographs</dt>
            <dd className="mt-1 text-sm">{template.photoSlots.length} slot{template.photoSlots.length === 1 ? "" : "s"}</dd>
          </div>
          <div>
            <dt className="text-xs tracking-wide text-[var(--is-color-ink-600)] uppercase">Multiple ceremonies</dt>
            <dd className="mt-1 text-sm">{template.supportsMultipleCeremonies ? "Supported" : "Single event"}</dd>
          </div>
          <div>
            <dt className="text-xs tracking-wide text-[var(--is-color-ink-600)] uppercase">Guest wishes</dt>
            <dd className="mt-1 text-sm">{template.supportsWishes ? "Supported" : "Not in this design"}</dd>
          </div>
        </dl>

        <div className="mt-12 flex flex-wrap gap-4">
          <Link
            href={`/create?template=${template.id}`}
            className="rounded-[8px] bg-[var(--is-color-ink-900)] px-6 py-3 font-medium text-[var(--is-color-paper-50)] hover:bg-[var(--is-color-ink-800)]"
          >
            Customise this design — free
          </Link>
          <Link href="/templates" className="rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-6 py-3 font-medium hover:bg-[var(--is-color-paper-200)]">
            All templates
          </Link>
        </div>
      </main>
    </div>
  );
}
