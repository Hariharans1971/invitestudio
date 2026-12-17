"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { api, type TemplateSummary } from "@/lib/api";
import { AnimatedHeader } from "@/components/marketing/AnimatedHeader";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { TemplateCardArt } from "@/components/card/TemplateCardArt";
import { TemplateSpecimenViewer } from "@/components/card/TemplateSpecimenViewer";
import { TiltCard } from "@/components/card/CardAtmosphere";

const LANGUAGE_FILTERS = [
  { id: "all", label: "All languages" },
  { id: "bilingual", label: "Tamil & English" },
  { id: "en", label: "English" },
  { id: "ta", label: "Tamil" },
] as const;

const CATEGORY_FILTERS = [
  { id: "", label: "All" },
  { id: "wedding", label: "Wedding" },
  { id: "engagement", label: "Engagement" },
  { id: "birthday", label: "Birthday" },
  { id: "housewarming", label: "Housewarming" },
] as const;

interface TemplateCardProps {
  template: TemplateSummary;
  isFavourite: boolean;
  onToggleFavourite: (id: string) => void;
  onQuickPreview: (template: TemplateSummary, paletteIdx: number) => void;
}

function TemplateCard({
  template,
  isFavourite,
  onToggleFavourite,
  onQuickPreview,
}: TemplateCardProps) {
  const [activePalette, setActivePalette] = useState(0);
  const p = template.palettes[activePalette] ?? template.palettes[0]!;

  return (
    <TiltCard intensity={6} className="h-full rounded-[16px]">
      <article className="group relative flex h-full flex-col rounded-[16px] border border-[var(--is-color-ink-800)]/12 bg-[var(--is-color-paper-0)] p-4 shadow-[0_6px_20px_rgba(20,16,12,0.04)] transition-all duration-300 hover:border-[var(--is-color-terracotta-600)]/45 hover:shadow-[0_16px_38px_rgba(20,16,12,0.12)]">
      {/* Greeting card specimen */}
      <div className="relative mb-4">
        <TemplateCardArt template={template} paletteIndex={activePalette} heightClass="h-56" />

        {/* Quick preview button */}
        <button
          type="button"
          onClick={() => onQuickPreview(template, activePalette)}
          className="absolute top-2.5 right-2.5 z-20 rounded-full border border-[var(--is-color-ink-800)]/15 bg-[var(--is-color-paper-50)]/95 px-2.5 py-1 text-[0.68rem] font-medium text-[var(--is-color-ink-900)] shadow-sm backdrop-blur transition-transform hover:scale-105"
          aria-label={`Interactive card preview for ${template.name}`}
        >
          Preview ↗
        </button>

        {/* Favourite button */}
        <button
          type="button"
          onClick={() => onToggleFavourite(template.id)}
          className={`absolute top-2.5 left-2.5 z-20 flex h-7 w-7 items-center justify-center rounded-full border transition-all ${
            isFavourite
              ? "border-[var(--is-color-terracotta-600)] bg-[var(--is-color-terracotta-600)] text-[var(--is-color-paper-50)]"
              : "border-[var(--is-color-ink-800)]/15 bg-[var(--is-color-paper-50)]/95 text-[var(--is-color-ink-700)] shadow-sm"
          }`}
          aria-label={isFavourite ? "Remove from favourites" : "Add to favourites"}
          aria-pressed={isFavourite}
        >
          <span className="text-xs">{isFavourite ? "★" : "☆"}</span>
        </button>
      </div>

      {/* Palette switcher */}
      <div className="flex items-center gap-2">
        {template.palettes.map((pal, idx) => (
          <button
            key={pal.id}
            type="button"
            onClick={() => setActivePalette(idx)}
            aria-pressed={idx === activePalette}
            className={`h-5 w-5 rounded-full border transition-transform hover:scale-110 ${
              idx === activePalette
                ? "scale-110 border-[var(--is-color-ink-900)]"
                : "border-[var(--is-color-ink-800)]/25"
            }`}
            style={{ background: pal.bg, boxShadow: `inset 0 0 0 2px ${pal.accent}` }}
            aria-label={`Preview ${pal.name} palette`}
          />
        ))}
        <span className="ml-auto text-[0.68rem] text-[var(--is-color-ink-600)]">{p.name}</span>
      </div>

      <p className="mt-3 text-[0.68rem] font-semibold tracking-[0.16em] text-[var(--is-color-terracotta-600)] uppercase">
        {template.category}
      </p>
      <h2 className="font-display mt-0.5 text-xl text-[var(--is-color-ink-950)]">
        <Link
          href={`/templates/${template.id}`}
          className="transition-colors hover:text-[var(--is-color-terracotta-600)]"
        >
          {template.name}
        </Link>
      </h2>
      <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-[var(--is-color-ink-700)]">
        {template.description}
      </p>

      <div className="mt-4 flex gap-2">
        <Link
          href={`/templates/${template.id}`}
          className="flex-1 rounded-[8px] border border-[var(--is-color-ink-800)]/18 bg-[var(--is-color-paper-50)] px-3 py-2 text-center text-xs font-medium text-[var(--is-color-ink-900)] transition-colors hover:bg-[var(--is-color-paper-100)]"
        >
          Details
        </Link>
        <Link
          href={`/create?template=${template.id}`}
          className="flex-1 rounded-[8px] bg-[var(--is-color-terracotta-600)] px-3 py-2 text-center text-xs font-medium text-[var(--is-color-paper-50)] transition-colors hover:bg-[var(--is-color-terracotta-500)]"
        >
          Customise →
        </Link>
      </div>
      </article>
    </TiltCard>
  );
}

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<TemplateSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [languageFilter, setLanguageFilter] = useState("all");
  const [favourites, setFavourites] = useState<Set<string>>(new Set());
  const [modalState, setModalState] = useState<{ template: TemplateSummary; paletteIdx: number } | null>(
    null,
  );
  const searchInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api
      .templates()
      .then((r) => {
        setTemplates(r.templates);
        setLoading(false);
      })
      .catch(() => {
        setTemplates([]);
        setLoading(false);
      });
  }, []);

  const filtered = useMemo(() => {
    return templates.filter((t) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q);
      const matchesCategory = !categoryFilter || t.category === categoryFilter;
      const matchesLanguage =
        languageFilter === "all" ||
        languageFilter === "bilingual" ||
        languageFilter === "en" ||
        languageFilter === "ta";
      return matchesSearch && matchesCategory && matchesLanguage;
    });
  }, [templates, searchQuery, categoryFilter, languageFilter]);

  const toggleFavourite = (id: string) => {
    setFavourites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="flex min-h-screen flex-col">
      <AnimatedHeader />

      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-5 py-12 sm:py-16">
        <div className="flex flex-col gap-6">
          <div>
            <p className="eyebrow">Curated greeting card designs</p>
            <h1 className="font-display mt-2 text-4xl tracking-tight sm:text-5xl">Templates</h1>
            <p className="mt-2.5 max-w-2xl text-[var(--is-color-ink-700)]">
              {templates.length} designs across four occasions. Every template renders Tamil and
              English beautifully — switch designs later without re-entering your details.
            </p>
          </div>

          {/* Search */}
          <div className="relative max-w-xl">
            <input
              ref={searchInput}
              type="search"
              placeholder="Search templates by name, motif or occasion…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-[10px] border border-[var(--is-color-ink-800)]/20 bg-[var(--is-color-paper-0)] px-4 py-2.5 text-sm focus:outline-2 focus:outline-[var(--is-color-terracotta-500)]"
              aria-label="Search templates"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  searchInput.current?.focus();
                }}
                className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-[var(--is-color-ink-900)] text-xs text-[var(--is-color-paper-50)]"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2.5 border-y border-[var(--atelier-rule)] py-4">
            <span className="mr-1 text-xs font-semibold tracking-wider text-[var(--is-color-ink-600)] uppercase">
              Occasion
            </span>
            {CATEGORY_FILTERS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategoryFilter(c.id)}
                aria-pressed={categoryFilter === c.id}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  categoryFilter === c.id
                    ? "bg-[var(--is-color-ink-900)] text-[var(--is-color-paper-50)]"
                    : "border border-[var(--is-color-ink-800)]/18 bg-[var(--is-color-paper-0)] text-[var(--is-color-ink-700)] hover:bg-[var(--is-color-paper-100)]"
                }`}
              >
                {c.label}
              </button>
            ))}
            <span className="mx-1 hidden h-4 w-px bg-[var(--atelier-rule)] sm:inline-block" aria-hidden="true" />
            {LANGUAGE_FILTERS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLanguageFilter(l.id)}
                aria-pressed={languageFilter === l.id}
                className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                  languageFilter === l.id
                    ? "bg-[var(--is-color-terracotta-600)] text-[var(--is-color-paper-50)]"
                    : "border border-[var(--is-color-ink-800)]/18 text-[var(--is-color-ink-700)] hover:bg-[var(--is-color-paper-100)]"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          {/* Results count */}
          <p className="text-xs text-[var(--is-color-ink-600)]">
            Showing {filtered.length} template{filtered.length !== 1 ? "s" : ""}
            {favourites.size > 0
              ? ` · ${favourites.size} favourite${favourites.size !== 1 ? "s" : ""}`
              : ""}
          </p>

          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <div
                  key={n}
                  className="h-96 animate-pulse rounded-[16px] border border-[var(--is-color-ink-800)]/10 bg-[var(--is-color-paper-100)]"
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-[16px] border border-[var(--is-color-ink-800)]/12 bg-[var(--is-color-paper-0)] py-16 text-center">
              <p className="text-[var(--is-color-ink-600)]">No templates match your filters.</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setCategoryFilter("");
                  setLanguageFilter("all");
                }}
                className="mt-4 text-sm font-medium text-[var(--is-color-terracotta-600)] hover:underline"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((t) => (
                <TemplateCard
                  key={t.id}
                  template={t}
                  isFavourite={favourites.has(t.id)}
                  onToggleFavourite={toggleFavourite}
                  onQuickPreview={(template, paletteIdx) => setModalState({ template, paletteIdx })}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      <SiteFooter />

      {/* Interactive Greeting Card & Envelope Preview Modal */}
      <AnimatePresence>
        {modalState && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--is-color-ink-950)]/65 p-4 backdrop-blur-sm"
            onClick={() => setModalState(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`Preview ${modalState.template.name}`}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[20px] border border-[var(--is-color-ink-800)]/15 bg-[var(--is-color-paper-50)] p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <p className="eyebrow">{modalState.template.category}</p>
                  <h2 className="font-display text-2xl">{modalState.template.name}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setModalState(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--is-color-ink-800)]/20 bg-[var(--is-color-paper-0)] text-xs hover:bg-[var(--is-color-paper-100)]"
                  aria-label="Close preview"
                >
                  ✕
                </button>
              </div>

              <TemplateSpecimenViewer
                template={modalState.template}
                initialPaletteIndex={modalState.paletteIdx}
              />

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href={`/create?template=${modalState.template.id}`}
                  className="flex-1 rounded-[10px] bg-[var(--is-color-terracotta-600)] px-5 py-2.5 text-center text-sm font-medium text-[var(--is-color-paper-50)] hover:bg-[var(--is-color-terracotta-500)]"
                >
                  Customise this design — free
                </Link>
                <Link
                  href={`/templates/${modalState.template.id}`}
                  className="rounded-[10px] border border-[var(--is-color-ink-800)]/20 px-5 py-2.5 text-center text-sm font-medium hover:bg-[var(--is-color-paper-100)]"
                >
                  Full details
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
