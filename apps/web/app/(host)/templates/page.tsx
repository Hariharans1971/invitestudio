"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { api, type TemplateSummary } from "@/lib/api";
import { enrichTemplatePalettes } from "@/lib/palettes";
import { TemplateCardArt } from "@/components/card/TemplateCardArt";
import { TemplateSpecimenViewer } from "@/components/card/TemplateSpecimenViewer";
import { TiltCard } from "@/components/card/CardAtmosphere";

const FAV_KEY = "invitestudio-fav-templates";
const RECENT_KEY = "invitestudio-recent-templates";

const LANGUAGE_FILTERS = [
  { id: "all", label: "All languages" },
  { id: "bilingual", label: "Tamil & English" },
  { id: "en", label: "English" },
  { id: "ta", label: "Tamil" },
] as const;

const SYSTEM_FILTERS = [
  { id: "", label: "All design systems" },
  { id: "tamil-heritage", label: "Tamil Heritage" },
  { id: "modern-editorial", label: "Modern Editorial" },
  { id: "joyful-celebrations", label: "Joyful Celebrations" },
  { id: "royal-luxury", label: "Royal Luxury" },
] as const;

const FORMAT_FILTERS = [
  { id: "", label: "All formats" },
  { id: "portrait", label: "Portrait" },
  { id: "landscape", label: "Landscape" },
  { id: "square", label: "Square" },
  { id: "suite", label: "Multi-card suite" },
] as const;

const OCCASION_LABELS: Record<string, string> = {
  wedding: "Wedding",
  engagement: "Engagement",
  birthday: "Birthday",
  anniversary: "Anniversary",
  housewarming: "Housewarming",
  "baby-shower": "Baby shower",
  "naming-ceremony": "Naming ceremony",
  "ear-piercing": "Ear piercing",
  "half-saree": "Half-saree",
  reception: "Reception",
  religious: "Religious",
  festival: "Festivals",
  retirement: "Retirement",
  graduation: "Graduation",
  college: "College events",
  corporate: "Corporate",
  inauguration: "Shop inauguration",
  reunion: "Reunion",
  conference: "Conferences",
  sports: "Sports events",
};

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
        <div className="relative mb-4">
          <TemplateCardArt template={template} paletteIndex={activePalette} heightClass="h-56" />
          <button
            type="button"
            onClick={() => onQuickPreview(template, activePalette)}
            className="absolute top-2.5 right-2.5 z-20 rounded-full border border-[var(--is-color-ink-800)]/15 bg-[var(--is-color-paper-50)]/95 px-2.5 py-1 text-xs font-medium text-[var(--is-color-ink-900)] shadow-sm backdrop-blur transition-transform hover:scale-105"
            aria-label={`Interactive card preview for ${template.name}`}
          >
            Preview ↗
          </button>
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
          <span className="ml-auto truncate text-xs text-[var(--is-color-ink-600)]">{p.name}</span>
        </div>

        <p className="mt-3 text-xs font-semibold tracking-[0.12em] text-[var(--is-color-terracotta-600)] uppercase">
          {OCCASION_LABELS[template.category] ?? template.category}
          {template.format ? ` · ${template.format}` : ""}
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
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [systemFilter, setSystemFilter] = useState("");
  const [formatFilter, setFormatFilter] = useState("");
  const [languageFilter, setLanguageFilter] = useState("all");
  const [onlyFavourites, setOnlyFavourites] = useState(false);
  const [sortBy, setSortBy] = useState<"featured" | "name" | "ceremonies">("featured");
  const [favourites, setFavourites] = useState<Set<string>>(new Set());
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [modalState, setModalState] = useState<{ template: TemplateSummary; paletteIdx: number } | null>(
    null,
  );
  const searchInput = useRef<HTMLInputElement>(null);

  const loadTemplates = () => {
    setLoading(true);
    setLoadError(null);
    api
      .templates()
      .then((r) => {
        setTemplates(r.templates.map(enrichTemplatePalettes));
        setLoading(false);
      })
      .catch((err) => {
        setLoadError(err instanceof Error ? err.message : "Could not load template library.");
        setLoading(false);
      });
  };

  useEffect(() => {
    loadTemplates();
    try {
      const savedFav = JSON.parse(localStorage.getItem(FAV_KEY) ?? "[]") as string[];
      if (Array.isArray(savedFav)) setFavourites(new Set(savedFav));
      const savedRecent = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]") as string[];
      if (Array.isArray(savedRecent)) setRecentIds(savedRecent);
    } catch {
      /* ignore localStorage parse errors */
    }
  }, []);

  const occasions = useMemo(() => {
    const unique = Array.from(new Set(templates.map((t) => t.category)));
    return unique;
  }, [templates]);

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase();
    const list = templates.filter((t) => {
      const label = (OCCASION_LABELS[t.category] ?? t.category).toLowerCase();
      const matchesSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        label.includes(q);
      const matchesCategory = !categoryFilter || t.category === categoryFilter;
      const matchesSystem = !systemFilter || t.designSystem === systemFilter;
      const matchesFormat = !formatFilter || t.format === formatFilter;
      const matchesFav = !onlyFavourites || favourites.has(t.id);
      const matchesLanguage =
        languageFilter === "all" ||
        languageFilter === "bilingual" ||
        languageFilter === "en" ||
        languageFilter === "ta";
      return (
        matchesSearch &&
        matchesCategory &&
        matchesSystem &&
        matchesFormat &&
        matchesFav &&
        matchesLanguage
      );
    });

    if (sortBy === "name") return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === "ceremonies") {
      return [...list].sort(
        (a, b) => Number(b.supportsMultipleCeremonies) - Number(a.supportsMultipleCeremonies),
      );
    }
    return list;
  }, [
    templates,
    searchQuery,
    categoryFilter,
    systemFilter,
    formatFilter,
    onlyFavourites,
    favourites,
    languageFilter,
    sortBy,
  ]);

  const recentTemplates = useMemo(
    () =>
      recentIds
        .map((id) => templates.find((t) => t.id === id))
        .filter((t): t is TemplateSummary => Boolean(t))
        .slice(0, 3),
    [recentIds, templates],
  );

  const toggleFavourite = (id: string) => {
    setFavourites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        localStorage.setItem(FAV_KEY, JSON.stringify([...next]));
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const openPreview = (template: TemplateSummary, paletteIdx: number) => {
    setModalState({ template, paletteIdx });
    setRecentIds((prev) => {
      const next = [template.id, ...prev.filter((id) => id !== template.id)].slice(0, 6);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  return (
    <div className="pb-12">
      <main id="main-content">
        <div className="flex flex-col gap-6">
          <div>
            <p className="eyebrow">Host template library</p>
            <h1 className="font-display mt-2 text-4xl tracking-tight sm:text-5xl">Templates</h1>
            <p className="mt-2.5 max-w-2xl text-[var(--is-color-ink-700)]">
              {loading
                ? "Loading curated Tamil & English greeting card designs…"
                : `${templates.length} designs across ${occasions.length} occasions and 4 design systems. Switch designs later without re-entering your details.`}
            </p>
          </div>

          {/* Search + Selects */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative lg:col-span-2">
              <input
                ref={searchInput}
                type="search"
                placeholder="Search by name, motif or occasion…"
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

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by occasion"
              className="rounded-[10px] border border-[var(--is-color-ink-800)]/20 bg-[var(--is-color-paper-0)] px-3 py-2.5 text-sm"
            >
              <option value="">All occasions</option>
              {occasions.map((cat) => (
                <option key={cat} value={cat}>
                  {OCCASION_LABELS[cat] ?? cat}
                </option>
              ))}
            </select>

            <select
              value={systemFilter}
              onChange={(e) => setSystemFilter(e.target.value)}
              aria-label="Filter by design system"
              className="rounded-[10px] border border-[var(--is-color-ink-800)]/20 bg-[var(--is-color-paper-0)] px-3 py-2.5 text-sm"
            >
              {SYSTEM_FILTERS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort templates"
              className="rounded-[10px] border border-[var(--is-color-ink-800)]/20 bg-[var(--is-color-paper-0)] px-3 py-2.5 text-sm"
            >
              <option value="featured">Sort: Featured</option>
              <option value="name">Sort: Name (A–Z)</option>
              <option value="ceremonies">Sort: Multi-ceremony first</option>
            </select>
          </div>

          {/* Pill Filters */}
          <div className="flex flex-wrap items-center gap-2 border-y border-[var(--atelier-rule)] py-3.5">
            {FORMAT_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFormatFilter(f.id)}
                aria-pressed={formatFilter === f.id}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  formatFilter === f.id
                    ? "bg-[var(--is-color-ink-900)] text-[var(--is-color-paper-50)]"
                    : "border border-[var(--is-color-ink-800)]/18 bg-[var(--is-color-paper-0)] text-[var(--is-color-ink-700)] hover:bg-[var(--is-color-paper-100)]"
                }`}
              >
                {f.label}
              </button>
            ))}
            <span className="mx-1 hidden h-4 w-px bg-[var(--atelier-rule)] sm:inline-block" aria-hidden="true" />
            {LANGUAGE_FILTERS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLanguageFilter(l.id)}
                aria-pressed={languageFilter === l.id}
                className={`rounded-full px-3 py-1 text-xs transition-colors ${
                  languageFilter === l.id
                    ? "bg-[var(--is-color-terracotta-600)] text-[var(--is-color-paper-50)]"
                    : "border border-[var(--is-color-ink-800)]/18 text-[var(--is-color-ink-700)] hover:bg-[var(--is-color-paper-100)]"
                }`}
              >
                {l.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setOnlyFavourites((v) => !v)}
              aria-pressed={onlyFavourites}
              className={`ml-auto rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                onlyFavourites
                  ? "bg-[var(--is-color-maroon-800)] text-[var(--is-color-paper-50)]"
                  : "border border-[var(--is-color-ink-800)]/18 bg-white text-[var(--is-color-ink-700)]"
              }`}
            >
              ★ Favourites ({favourites.size})
            </button>
          </div>

          {recentTemplates.length > 0 && !searchQuery && !categoryFilter && (
            <section aria-label="Recently viewed templates">
              <p className="mb-2 text-xs font-semibold tracking-wider text-[var(--is-color-ink-600)] uppercase">
                Recently previewed
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                {recentTemplates.map((t) => (
                  <Link
                    key={t.id}
                    href={`/templates/${t.id}`}
                    className="flex items-center justify-between rounded-[12px] border border-[var(--is-color-ink-800)]/12 bg-white px-3.5 py-2.5 text-sm hover:border-[var(--is-color-terracotta-600)]/40"
                  >
                    <span className="truncate font-medium">{t.name}</span>
                    <span className="text-xs text-[var(--is-color-ink-600)] capitalize">{t.category}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {!loading && !loadError && (
            <p className="text-xs text-[var(--is-color-ink-600)]">
              Showing {filtered.length} of {templates.length} templates
            </p>
          )}

          {loadError ? (
            <div className="rounded-[16px] border border-[var(--is-color-semantic-danger)]/30 bg-white p-8 text-center">
              <p className="text-sm text-[var(--is-color-semantic-danger)]">{loadError}</p>
              <button
                type="button"
                onClick={loadTemplates}
                className="mt-4 rounded-[8px] bg-[var(--is-color-terracotta-600)] px-4 py-2 text-sm font-medium text-white"
              >
                Retry loading templates
              </button>
            </div>
          ) : loading ? (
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
                  setSystemFilter("");
                  setFormatFilter("");
                  setOnlyFavourites(false);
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
                  onQuickPreview={openPreview}
                />
              ))}
            </div>
          )}
        </div>
      </main>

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
                  <p className="eyebrow">{OCCASION_LABELS[modalState.template.category] ?? modalState.template.category}</p>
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
