"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api, type InvitationContent, type TemplateSummary } from "@/lib/api";
import { AnimatedHeader } from "@/components/marketing/AnimatedHeader";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { GuestPreview } from "@/components/editor/GuestPreview";
import { DetailsPanel } from "@/components/editor/DetailsPanel";
import { SchedulePanel } from "@/components/editor/SchedulePanel";
import { VenuesPanel } from "@/components/editor/VenuesPanel";
import { emptyContent } from "@/components/editor/types";
import { exportInvitationImage, printInvitationPdf } from "@/lib/export-card";
import { enrichTemplatePalettes } from "@/lib/palettes";
import { useAuth } from "@/providers/AuthProvider";

const LOCAL_DRAFT_KEY = "invitestudio-local-draft";

const FALLBACK_TEMPLATES: TemplateSummary[] = [
  {
    id: "wedding-01",
    name: "Modern Editorial",
    category: "wedding",
    description: "Clean high-contrast card with framed layout.",
    layout: "editorial",
    photoSlots: ["hero"],
    supportsWishes: true,
    supportsMultipleCeremonies: true,
    palettes: [
      { id: "default", name: "Forest Emerald & Gold", bg: "#0f3d2e", fg: "#ffffff", accent: "#e5c158" },
      { id: "blush", name: "Blush Rose & Berry", bg: "#fff1f2", fg: "#881337", accent: "#be123c" },
      { id: "coral", name: "Terracotta Coral", bg: "#b84a27", fg: "#ffffff", accent: "#fef08a" },
      { id: "sage", name: "Botanical Sage", bg: "#f2f6f0", fg: "#1b3b2b", accent: "#166534" },
      { id: "teal", name: "Ocean Teal & Sun", bg: "#0d5c63", fg: "#ffffff", accent: "#fde047" },
      { id: "alabaster", name: "Alabaster & Emerald", bg: "#ffffff", fg: "#111111", accent: "#0f5132" },
    ],
    typographies: [{ id: "default", name: "Clean Geometric", display: "sans", body: "sans" }],
    animations: [{ id: "default", name: "Smooth", type: "fade" }],
  },
];

function PublicStudioInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const templateParam = searchParams.get("template");
  const { status: authStatus } = useAuth();

  const [templates, setTemplates] = useState<TemplateSummary[]>(FALLBACK_TEMPLATES);
  const [content, setContent] = useState<InvitationContent>(() => emptyContent("wedding", "wedding-01"));
  const [panel, setPanel] = useState<"details" | "schedule" | "venues">("details");
  const [device, setDevice] = useState<"mobile" | "desktop">("desktop");
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);

  async function handleCopyWhatsAppText() {
    const names = content.names.en || content.title || "Our Celebration";
    const firstCer = content.ceremonies[0];
    const firstVenue = firstCer ? content.venues.find((v) => v.id === firstCer.venueId) : content.venues[0];
    const lines = [
      `You are invited to ${names}!`,
      firstCer?.date ? `When: ${firstCer.date}${firstCer.startTime ? ` at ${firstCer.startTime}` : ""}` : "",
      firstVenue?.name.en ? `Where: ${firstVenue.name.en}${firstVenue.address ? `, ${firstVenue.address}` : ""}` : "",
    ].filter(Boolean);
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopiedWhatsApp(true);
      window.setTimeout(() => setCopiedWhatsApp(false), 2000);
    } catch {
      /* ignore */
    }
  }

  useEffect(() => {
    let cancelled = false;
    api
      .showcaseTemplates()
      .then((res) => {
        if (cancelled || res.templates.length === 0) return;
        const enriched = res.templates.map(enrichTemplatePalettes);
        setTemplates(enriched);
        const picked =
          (templateParam && enriched.find((t) => t.id === templateParam)) || enriched[0]!;
        setContent((prev) => ({
          ...emptyContent(picked.category, picked.id),
          names: prev.names,
          title: prev.title,
          appearance: {
            ...prev.appearance,
            templateId: picked.id,
            paletteId: picked.palettes[0]?.id ?? "default",
          },
        }));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [templateParam]);

  const activeTemplate = templates.find((t) => t.id === content.appearance.templateId) ?? templates[0]!;
  const activePalette =
    activeTemplate.palettes.find((p) => p.id === content.appearance.paletteId) ??
    activeTemplate.palettes[0] ?? { bg: "#ffffff", fg: "#111111", accent: "#0f5132" };

  function update(patch: Partial<InvitationContent>) {
    setContent((prev) => ({ ...prev, ...patch }));
  }

  function handlePublishLive() {
    try {
      localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify({ content, invitationId: null }));
    } catch {
      /* ignore */
    }
    if (authStatus === "authenticated") {
      router.push("/create");
    } else {
      router.push(`/auth?mode=signup&next=${encodeURIComponent("/create")}`);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--is-color-paper-50)]">
      <AnimatedHeader />

      <div className="border-b border-[var(--is-color-paper-200)] bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div>
            <p className="eyebrow">Free Canva-Style Card Studio</p>
            <h1 className="font-display text-xl font-bold text-[var(--is-color-ink-950)] sm:text-2xl">
              Edit directly on the card &amp; download free
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void exportInvitationImage(content, activePalette, "png", "en")}
              className="rounded-[8px] border border-[var(--is-color-paper-300)] bg-white px-3.5 py-2 text-sm font-semibold text-[var(--is-color-ink-950)] hover:bg-[var(--is-color-paper-100)]"
            >
              Download PNG (Free)
            </button>
            <button
              type="button"
              onClick={() => void exportInvitationImage(content, activePalette, "jpeg", "en")}
              className="rounded-[8px] border border-[var(--is-color-paper-300)] bg-white px-3.5 py-2 text-sm font-semibold text-[var(--is-color-ink-950)] hover:bg-[var(--is-color-paper-100)]"
            >
              Download JPG (Free)
            </button>
            <button
              type="button"
              onClick={() => printInvitationPdf()}
              className="rounded-[8px] border border-[var(--is-color-paper-300)] bg-white px-3.5 py-2 text-sm font-semibold text-[var(--is-color-ink-950)] hover:bg-[var(--is-color-paper-100)]"
            >
              Print / PDF
            </button>
            <button
              type="button"
              onClick={() => void handleCopyWhatsAppText()}
              className="rounded-[8px] border border-[var(--is-color-paper-300)] bg-white px-3.5 py-2 text-sm font-semibold text-[var(--is-color-ink-950)] hover:bg-[var(--is-color-paper-100)]"
            >
              {copiedWhatsApp ? "Copied invite text" : "Copy WhatsApp text"}
            </button>
            <button
              type="button"
              onClick={handlePublishLive}
              className="rounded-[8px] bg-[var(--is-color-terracotta-600)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--is-color-terracotta-500)]"
            >
              Publish live RSVP link (₹99) →
            </button>
          </div>
        </div>
      </div>

      <main id="main-content" className="mx-auto grid w-full max-w-[1440px] flex-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_480px] lg:px-8">
        <div className="space-y-5">
          {/* Template & Palette Picker Bar */}
          <div className="rounded-[14px] border border-[var(--is-color-paper-200)] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[var(--is-color-ink-600)] uppercase">
                  Template
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {templates.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() =>
                        update({
                          category: t.category,
                          appearance: {
                            ...content.appearance,
                            templateId: t.id,
                            paletteId: t.palettes[0]?.id ?? "default",
                          },
                        })
                      }
                      className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                        activeTemplate.id === t.id
                          ? "border-[var(--is-color-terracotta-600)] bg-[var(--is-color-terracotta-600)] text-white"
                          : "border-[var(--is-color-paper-300)] bg-[var(--is-color-paper-50)] text-[var(--is-color-ink-800)]"
                      }`}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold tracking-wider text-[var(--is-color-ink-600)] uppercase">
                  Color Palette
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {activeTemplate.palettes.map((pal) => (
                    <button
                      key={pal.id}
                      type="button"
                      aria-label={`Use ${pal.name} palette`}
                      aria-pressed={content.appearance.paletteId === pal.id}
                      onClick={() =>
                        update({ appearance: { ...content.appearance, paletteId: pal.id } })
                      }
                      className={`h-7 w-7 rounded-full border transition-transform hover:scale-110 ${
                        content.appearance.paletteId === pal.id
                          ? "scale-110 border-[var(--is-color-ink-950)] ring-2 ring-[var(--is-color-terracotta-600)]"
                          : "border-[var(--is-color-paper-300)]"
                      }`}
                      style={{ background: pal.bg, boxShadow: `inset 0 0 0 2px ${pal.accent}` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <nav className="flex gap-2" aria-label="Studio sections">
            {(
              [
                ["details", "Details"],
                ["schedule", "Date & Time"],
                ["venues", "Venue"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setPanel(id)}
                className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                  panel === id
                    ? "bg-[var(--is-color-terracotta-600)] text-white"
                    : "border border-[var(--is-color-paper-300)] bg-white text-[var(--is-color-ink-800)]"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          {panel === "details" && <DetailsPanel content={content} update={update} />}
          {panel === "schedule" && <SchedulePanel content={content} update={update} />}
          {panel === "venues" && <VenuesPanel content={content} update={update} />}
        </div>

        <aside className="lg:sticky lg:top-20 lg:h-fit">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-semibold text-[var(--is-color-ink-700)]">
              Click text on the card to edit directly
            </p>
            <div className="flex gap-1 rounded-full border border-[var(--is-color-paper-300)] bg-white p-0.5">
              {(["mobile", "desktop"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDevice(d)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                    device === d ? "bg-[var(--is-color-terracotta-600)] text-white" : "text-[var(--is-color-ink-700)]"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <GuestPreview
            content={content}
            template={activeTemplate}
            device={device}
            language={content.languages.includes("ta") && !content.languages.includes("en") ? "ta" : "en"}
            editable
            onEditContent={update}
          />

          <div className="mt-4 rounded-[12px] border border-[var(--is-color-paper-200)] bg-white p-4 text-xs leading-relaxed text-[var(--is-color-ink-700)]">
            <p className="font-semibold text-[var(--is-color-ink-950)]">
              Why publish instead of sending a flat image?
            </p>
            <p className="mt-1">
              Static images are free anytime. Publishing (₹99 once) gives every guest 1-tap family
              RSVP, headcount tracking, Google Maps directions, calendar sync, and live schedule
              updates without re-sending files.
            </p>
          </div>
        </aside>
      </main>

      <SiteFooter />
    </div>
  );
}

export default function StudioPage() {
  return (
    <Suspense>
      <PublicStudioInner />
    </Suspense>
  );
}
