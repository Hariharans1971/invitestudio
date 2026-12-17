import Link from "next/link";
import { notFound } from "next/navigation";
import { api } from "@/lib/api";
import { AnimatedHeader } from "@/components/marketing/AnimatedHeader";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { TemplateSpecimenViewer } from "@/components/card/TemplateSpecimenViewer";

export const dynamic = "force-dynamic";

export default async function TemplateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let template;
  try {
    template = (await api.template(id)).template;
  } catch {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <AnimatedHeader />

      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-5 py-12 sm:py-16">
        <Link
          href="/templates"
          className="inline-block text-xs font-medium tracking-wider text-[var(--is-color-ink-600)] uppercase hover:text-[var(--is-color-terracotta-600)]"
        >
          ← All templates
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          {/* Interactive Greeting Card & Envelope Specimen */}
          <div className="rounded-[22px] border border-[var(--is-color-ink-800)]/12 bg-[var(--is-color-paper-100)] p-5 sm:p-8">
            <TemplateSpecimenViewer template={template} />
          </div>

          {/* Template Specifications & Actions */}
          <div className="lg:sticky lg:top-24">
            <p className="eyebrow">{template.category}</p>
            <h1 className="font-display mt-2 text-4xl tracking-tight sm:text-5xl">
              {template.name}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[var(--is-color-ink-700)]">
              {template.description}
            </p>

            <dl className="rule mt-8 grid grid-cols-2 gap-6 pt-6">
              <div>
                <dt className="text-xs font-medium tracking-wider text-[var(--is-color-ink-600)] uppercase">
                  Layout style
                </dt>
                <dd className="mt-1 text-sm font-medium capitalize">{template.layout}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium tracking-wider text-[var(--is-color-ink-600)] uppercase">
                  Photographs
                </dt>
                <dd className="mt-1 text-sm font-medium">
                  {template.photoSlots.length === 0
                    ? "Type-focused (no photos)"
                    : `${template.photoSlots.length} slot${template.photoSlots.length === 1 ? "" : "s"}`}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium tracking-wider text-[var(--is-color-ink-600)] uppercase">
                  Multiple ceremonies
                </dt>
                <dd className="mt-1 text-sm font-medium">
                  {template.supportsMultipleCeremonies ? "Supported" : "Single event"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium tracking-wider text-[var(--is-color-ink-600)] uppercase">
                  Guest wishes
                </dt>
                <dd className="mt-1 text-sm font-medium">
                  {template.supportsWishes ? "Supported" : "Not in this design"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium tracking-wider text-[var(--is-color-ink-600)] uppercase">
                  Typography
                </dt>
                <dd className="mt-1 text-sm font-medium">
                  {template.typographies.map((t) => t.name).join(" · ")}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium tracking-wider text-[var(--is-color-ink-600)] uppercase">
                  Opening motion
                </dt>
                <dd className="mt-1 text-sm font-medium">
                  {template.animations.map((a) => a.name).join(" · ")}
                </dd>
              </div>
            </dl>

            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                href={`/create?template=${template.id}`}
                className="atelier-button flex-1 sm:flex-initial"
              >
                Customise this design — free <span aria-hidden="true">↗</span>
              </Link>
              <Link
                href="/templates"
                className="inline-flex items-center justify-center rounded-[10px] border border-[var(--is-color-ink-800)]/20 px-6 py-3 text-sm font-medium hover:bg-[var(--is-color-paper-100)]"
              >
                All templates
              </Link>
            </div>

            <p className="mt-5 text-xs text-[var(--is-color-ink-600)]">
              Switch templates anytime in the studio without losing your ceremonies, venues or
              bilingual wording.
            </p>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
