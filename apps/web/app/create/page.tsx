"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { api, type HealthReport, type InvitationContent, type TemplateSummary } from "@/lib/api";
import { GuestPreview } from "@/components/editor/GuestPreview";
import { HealthPanel } from "@/components/editor/HealthPanel";
import { emptyContent, uid, type PanelId } from "@/components/editor/types";
import { TemplateCardArt } from "@/components/card/TemplateCardArt";
import { CardCrest } from "@/components/card/CardOrnament";
import {
  addHoursToTime,
  CEREMONY_CHIPS,
  FAMILY_LINE_SUGGESTIONS,
  googleMapsSearchUrl,
  smartCompleteMissing,
  STUDIO_PRESETS,
  suggestTitle,
  VENUE_CHIPS,
} from "@/components/editor/automation";

const CATEGORIES = [
  { id: "wedding", label: "Wedding", ta: "திருமணம்" },
  { id: "engagement", label: "Engagement", ta: "நிச்சயதார்த்தம்" },
  { id: "birthday", label: "Birthday", ta: "பிறந்தநாள்" },
  { id: "housewarming", label: "Housewarming", ta: "கிருகப் பிரவேசம்" },
] as const;

const PANELS: Array<{ id: PanelId; label: string }> = [
  { id: "details", label: "Details" },
  { id: "schedule", label: "Schedule" },
  { id: "venues", label: "Venues" },
  { id: "photos", label: "Photos" },
  { id: "appearance", label: "Design" },
];

const LOCAL_DRAFT_KEY = "invitestudio-local-draft";

function EditorInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const templateParam = searchParams.get("template");
  const invitationParam = searchParams.get("invitation");

  const [templates, setTemplates] = useState<TemplateSummary[]>([]);
  const [category, setCategory] = useState<string | null>(null);
  const [content, setContent] = useState<InvitationContent | null>(null);
  const [invitationId, setInvitationId] = useState<string | null>(invitationParam);
  const [panel, setPanel] = useState<PanelId>("details");
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");
  const [lang, setLang] = useState<"en" | "ta">("en");
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [health, setHealth] = useState<HealthReport | null>(null);
  const [showHealth, setShowHealth] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [switchOpen, setSwitchOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [user, setUser] = useState<{ id: string } | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Session undo/redo (Phase 03B: essential = in-session content undo).
  // History lives in refs + a version counter so renders stay cheap.
  const contentRef = useRef<InvitationContent | null>(null);
  const past = useRef<InvitationContent[]>([]);
  const future = useRef<InvitationContent[]>([]);
  const lastPush = useRef(0);
  const [historyVersion, setHistoryVersion] = useState(0);

  useEffect(() => {
    contentRef.current = content;
  }, [content]);

  const resetHistory = useCallback(() => {
    past.current = [];
    future.current = [];
    lastPush.current = 0;
    setHistoryVersion((v) => v + 1);
  }, []);

  const template = templates.find((t) => t.id === content?.appearance.templateId) ?? null;

  // Load templates + user + existing invitation or local draft
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [tplData, me] = await Promise.all([api.templates(), api.me()]);
        if (cancelled) return;
        setTemplates(tplData.templates);
        setUser(me.user ? { id: me.user.id } : null);

        if (invitationParam) {
          const { invitation } = await api.getInvitation(invitationParam);
          if (cancelled) return;
          setInvitationId(invitation.id);
          setCategory(invitation.category);
          setContent(invitation.content ?? emptyContent(invitation.category, invitation.templateId));
          resetHistory();
          return;
        }
        if (templateParam) {
          const t = tplData.templates.find((x) => x.id === templateParam);
          if (t) {
            setCategory(t.category);
            setContent(emptyContent(t.category, t.id));
            return;
          }
        }
        // Restore local draft if present
        const raw = localStorage.getItem(LOCAL_DRAFT_KEY);
        if (raw) {
          try {
            const draft = JSON.parse(raw) as { content: InvitationContent; invitationId?: string };
            if (draft.content?.schemaVersion === 1) {
              setCategory(draft.content.category);
              setContent(draft.content);
              setInvitationId(draft.invitationId ?? null);
              resetHistory();
              return;
            }
          } catch {
            /* corrupted draft — ignore, keep backup below */
            localStorage.setItem(`${LOCAL_DRAFT_KEY}-corrupt-${Date.now()}`, raw);
          }
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [templateParam, invitationParam]);

  // Local autosave (debounced)
  useEffect(() => {
    if (!content) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try {
        localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify({ content, invitationId }));
      } catch {
        /* storage full — non-fatal */
      }
    }, 1500);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [content, invitationId]);

  const update = useCallback((patch: Partial<InvitationContent>) => {
    const prev = contentRef.current;
    if (!prev) return;
    const now = Date.now();
    // Coalesce rapid typing into one history entry (700ms window)
    if (now - lastPush.current > 700) {
      past.current = [...past.current.slice(-49), prev];
      future.current = [];
      lastPush.current = now;
    }
    const next = { ...prev, ...patch };
    contentRef.current = next;
    setContent(next);
    setHistoryVersion((v) => v + 1);
  }, []);

  const undo = useCallback(() => {
    const prev = contentRef.current;
    if (!prev || past.current.length === 0) return;
    const item = past.current[past.current.length - 1]!;
    past.current = past.current.slice(0, -1);
    future.current = [...future.current, prev];
    contentRef.current = item;
    setContent(item);
    setHistoryVersion((v) => v + 1);
  }, []);

  const redo = useCallback(() => {
    const prev = contentRef.current;
    if (!prev || future.current.length === 0) return;
    const item = future.current[future.current.length - 1]!;
    future.current = future.current.slice(0, -1);
    past.current = [...past.current, prev];
    contentRef.current = item;
    setContent(item);
    setHistoryVersion((v) => v + 1);
  }, []);

  // Keyboard undo/redo outside text fields (inside fields, native text undo wins)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inField =
        !!target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if (inField) return;
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      const key = e.key.toLowerCase();
      if (key === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((key === "z" && e.shiftKey) || key === "y") {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  const saveCloud = useCallback(async () => {
    if (!content) return;
    if (!user) {
      router.push(`/auth?next=${encodeURIComponent(`/create?invitation=${invitationId ?? ""}`)}`);
      return;
    }
    setSaveState("saving");
    try {
      let id = invitationId;
      if (!id) {
        const created = await api.createInvitation(content.category, content.appearance.templateId);
        id = created.invitation.id;
        setInvitationId(id);
      }
      await api.updateContent(id, content);
      setSaveState("saved");
      setTimeout(() => setSaveState("idle"), 2000);
      localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify({ content, invitationId: id }));
    } catch (err) {
      setSaveState("error");
      setError(err instanceof Error ? err.message : "Save failed");
    }
  }, [content, user, invitationId, router]);

  const runHealth = useCallback(async () => {
    if (!invitationId) {
      await saveCloud();
      return;
    }
    try {
      const { report } = await api.health(invitationId);
      setHealth(report);
      setShowHealth(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Health check failed");
    }
  }, [invitationId, saveCloud]);

  const focusField = useCallback((fieldPath: string) => {
    setShowHealth(false);
    let path = fieldPath;
    // Venue cards are addressed by index in the DOM (data-field="venues[i].name"),
    // but health issues reference them by id: venues.find(id=X).name
    const venueById = path.match(/^venues\.find\(id=([^)]+)\)\.(.+)$/);
    if (venueById) {
      const idx = contentRef.current?.venues.findIndex((v) => v.id === venueById[1]) ?? -1;
      if (idx >= 0) path = `venues[${idx}].${venueById[2]}`;
    }
    // "Ceremony has no venue" is fixed by creating a venue first — the ceremony
    // select cannot help while the venue list is empty (HC-04 deep-link UX).
    // The new venue is also linked to the reporting ceremony so filling in its
    // name/address fully clears HC-04 without a second manual select.
    if (path.endsWith(".venueId") && (contentRef.current?.venues.length ?? 0) === 0) {
      const cerMatch = path.match(/^ceremonies\[(\d+)\]\.venueId$/);
      const venueId = uid("v");
      const venues = [
        ...(contentRef.current?.venues ?? []),
        { id: venueId, name: { en: "", ta: "" }, address: "", mapLink: "" },
      ];
      const ceremonies = contentRef.current?.ceremonies ?? [];
      const cerIdx = cerMatch ? Number(cerMatch[1]) : -1;
      const nextCeremonies =
        cerIdx >= 0 && cerIdx < ceremonies.length
          ? ceremonies.map((c, j) => (j === cerIdx ? { ...c, venueId } : c))
          : ceremonies;
      setPanel("venues");
      update({ venues, ceremonies: nextCeremonies });
      setTimeout(() => {
        const cards = document.querySelectorAll<HTMLElement>('[data-field^="venues["]');
        const last = cards[cards.length - 1];
        last?.scrollIntoView({ behavior: "smooth", block: "center" });
        last?.querySelector<HTMLElement>("input")?.focus();
      }, 80);
      return;
    }
    // Map field paths to panels
    if (path.startsWith("ceremonies") || path.includes("startTime") || path.includes("endTime") || path.includes("date")) {
      setPanel("schedule");
    } else if (path.startsWith("venues")) {
      setPanel("venues");
    } else if (path.startsWith("photos")) {
      setPanel("photos");
    } else if (path.startsWith("appearance") || path.includes("contrast") || path.includes("overflow")) {
      setPanel("appearance");
    } else {
      setPanel("details");
    }
    // Scroll to the field element by id if present
    setTimeout(() => {
      const el = document.querySelector<HTMLElement>(`[data-field="${path}"]`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.querySelector<HTMLElement>("input, textarea, select, button")?.focus();
    }, 60);
  }, [update]);

  const publish = useCallback(async () => {
    if (!invitationId || !content) return;
    setPublishing(true);
    setError(null);
    try {
      await api.updateContent(invitationId, content);
      const { report } = await api.health(invitationId);
      if (!report.publishEligible) {
        setHealth(report);
        setShowHealth(true);
        return;
      }
      router.push(`/checkout/${invitationId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Publish failed");
    } finally {
      setPublishing(false);
    }
  }, [invitationId, content, router]);

  if (error && !content) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="max-w-md text-center">
          <p className="text-[var(--is-color-semantic-danger)]">{error}</p>
          <Link href="/" className="mt-4 inline-block underline">Back home</Link>
        </div>
      </div>
    );
  }

  // Step 1: category + template selection
  if (!content) {
    return (
      <div className="min-h-screen">
        <header className="sticky top-0 z-40 border-b border-[var(--is-color-ink-800)]/10 bg-[var(--is-color-paper-50)]/95 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-5">
            <Link href="/" className="font-display text-xl tracking-tight">
              Invite<span className="text-[var(--is-color-terracotta-600)]">Studio</span>
            </Link>
            <Link href="/templates" className="text-sm text-[var(--is-color-ink-700)] hover:text-[var(--is-color-ink-950)]">
              Browse all templates →
            </Link>
          </div>
        </header>

        <main id="main-content" className="mx-auto max-w-5xl px-5 py-12 sm:py-16">
          <p className="eyebrow">Step 01 · Choose your occasion</p>
          <h1 className="font-display mt-2 text-3xl tracking-tight sm:text-4xl">
            What are you celebrating?
          </h1>
          <p className="mt-2 text-sm text-[var(--is-color-ink-700)]">
            Pick an occasion to see curated Tamil &amp; English greeting card designs.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((c) => {
              const selected = category === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  aria-pressed={selected}
                  className={`group rounded-[16px] border p-5 text-left transition-all ${
                    selected
                      ? "border-[var(--is-color-maroon-800)] bg-[var(--is-color-paper-0)] shadow-[0_12px_30px_rgba(92,26,32,0.12)]"
                      : "border-[var(--is-color-ink-800)]/14 bg-[var(--is-color-paper-0)] hover:-translate-y-0.5 hover:border-[var(--is-color-terracotta-600)]/45 hover:shadow-[0_10px_26px_rgba(20,16,12,0.08)]"
                  }`}
                >
                  <div className="mb-3 text-[var(--is-color-maroon-800)]">
                    <CardCrest
                      layout={c.id === "birthday" ? "festive" : c.id === "housewarming" ? "minimal" : "ceremonial"}
                      category={c.id}
                      className="h-8 w-12"
                    />
                  </div>
                  <span className="font-display block text-xl">{c.label}</span>
                  <span lang="ta" className="font-tamil mt-0.5 block text-sm text-[var(--is-color-ink-600)]">
                    {c.ta}
                  </span>
                </button>
              );
            })}
          </div>

          {category && (
            <div className="mt-12">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="eyebrow">Step 02 · Pick a greeting card</p>
                  <h2 className="font-display mt-1 text-2xl">Choose a design</h2>
                </div>
                <p className="text-xs text-[var(--is-color-ink-600)]">
                  Tip: Use <strong>Auto-fill sample</strong> inside the studio to populate Tamil &amp; English details in one click.
                </p>
              </div>
              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {templates
                  .filter((t) => t.category === category)
                  .map((t) => (
                    <div
                      key={t.id}
                      className="group flex flex-col rounded-[16px] border border-[var(--is-color-ink-800)]/14 bg-[var(--is-color-paper-0)] p-4 text-left transition-all hover:-translate-y-1 hover:border-[var(--is-color-terracotta-600)]/50 hover:shadow-[0_14px_34px_rgba(20,16,12,0.1)]"
                    >
                      <button
                        type="button"
                        onClick={() => setContent(emptyContent(category, t.id))}
                        className="text-left"
                      >
                        <TemplateCardArt template={t} heightClass="h-44" />
                        <span className="font-display mt-3.5 block text-lg group-hover:text-[var(--is-color-terracotta-600)]">
                          {t.name}
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-[var(--is-color-ink-600)]">
                          {t.description}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const preset =
                            STUDIO_PRESETS.find((p) => p.category === category) ?? STUDIO_PRESETS[0]!;
                          setContent(preset.build(emptyContent(category, t.id)));
                        }}
                        className="mt-3 inline-flex items-center justify-center rounded-[8px] border border-[var(--is-color-maroon-800)]/25 bg-[var(--is-color-paper-50)] px-3 py-1.5 text-xs font-medium text-[var(--is-color-maroon-800)] transition-colors hover:bg-[var(--is-color-paper-100)]"
                      >
                        ⚡ Quick-start with sample details
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </main>
      </div>
    );
  }

  // Step 2: editor
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-[var(--is-color-ink-800)]/10 bg-[var(--is-color-paper-50)]/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4">
          <Link href="/" className="font-display text-lg">
            Invite<span className="text-[var(--is-color-terracotta-600)]">Studio</span>
          </Link>
          <div className="flex items-center gap-2 text-sm">
            <span aria-live="polite" className="hidden text-xs text-[var(--is-color-ink-600)] sm:inline">
              {saveState === "saving" ? "Saving…" : saveState === "saved" ? "Saved" : saveState === "error" ? "Save failed" : ""}
            </span>
            <button
              onClick={undo}
              disabled={past.current.length === 0}
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
              className="min-h-9 rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-2.5 font-medium hover:bg-[var(--is-color-paper-200)] disabled:opacity-40"
            >
              ↶
            </button>
            <button
              onClick={redo}
              disabled={future.current.length === 0}
              title="Redo (Ctrl+Shift+Z)"
              aria-label="Redo"
              className="min-h-9 rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-2.5 font-medium hover:bg-[var(--is-color-paper-200)] disabled:opacity-40"
            >
              ↷
            </button>
            <button onClick={saveCloud} className="rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-3 py-1.5 font-medium hover:bg-[var(--is-color-paper-200)]">
              Save
            </button>
            <button onClick={runHealth} className="rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-3 py-1.5 font-medium hover:bg-[var(--is-color-paper-200)]">
              Health check
            </button>
            <button
              onClick={publish}
              disabled={publishing}
              className="rounded-[8px] bg-[var(--is-color-terracotta-600)] px-4 py-1.5 font-medium text-[var(--is-color-paper-50)] hover:bg-[var(--is-color-terracotta-500)] disabled:opacity-50"
            >
              {publishing ? "…" : "Publish"}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[1fr_400px]">
        {/* Left: panels */}
        <div>
          {/* Smart Studio Automation bar */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-[var(--is-color-gold-500)]/45 bg-[var(--is-color-paper-100)] px-3.5 py-2.5">
            <div className="text-xs text-[var(--is-color-ink-800)]">
              <strong className="text-[var(--is-color-maroon-800)]">Smart Assist:</strong>{" "}
              <span className="text-[var(--is-color-ink-700)]">
                Skip manual typing — fill bilingual details in one tap.
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const preset =
                    STUDIO_PRESETS.find((p) => p.category === content.category) ?? STUDIO_PRESETS[0]!;
                  update(preset.build(content));
                }}
                className="rounded-full border border-[var(--is-color-maroon-800)]/30 bg-[var(--is-color-paper-0)] px-3 py-1 text-xs font-medium text-[var(--is-color-maroon-800)] transition-colors hover:bg-[var(--is-color-maroon-800)] hover:text-[var(--is-color-paper-50)]"
              >
                ⚡ Auto-fill sample
              </button>
              <button
                type="button"
                onClick={() => update(smartCompleteMissing(content))}
                className="rounded-full border border-[var(--is-color-ink-800)]/20 bg-[var(--is-color-paper-0)] px-3 py-1 text-xs font-medium text-[var(--is-color-ink-800)] transition-colors hover:bg-[var(--is-color-paper-200)]"
              >
                ✨ Complete missing fields
              </button>
            </div>
          </div>

          <nav className="flex gap-1 overflow-x-auto" aria-label="Editor panels">
            {PANELS.map((p) => (
              <button
                key={p.id}
                onClick={() => setPanel(p.id)}
                aria-current={panel === p.id}
                className={`rounded-full px-4 py-1.5 text-sm whitespace-nowrap transition-colors ${
                  panel === p.id
                    ? "bg-[var(--is-color-ink-900)] text-[var(--is-color-paper-50)]"
                    : "border border-[var(--is-color-ink-800)]/20 hover:bg-[var(--is-color-paper-200)]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </nav>

          <div className="mt-6 space-y-6" data-panel={panel}>
            {panel === "details" && <DetailsPanel content={content} update={update} lang={lang} setLang={setLang} />}
            {panel === "schedule" && <SchedulePanel content={content} update={update} />}
            {panel === "venues" && <VenuesPanel content={content} update={update} />}
            {panel === "photos" && <PhotosPanel content={content} update={update} invitationId={invitationId} />}
            {panel === "appearance" && (
              <AppearancePanel
                content={content}
                update={update}
                templates={templates.filter((t) => t.category === content.category)}
                onSwitch={() => setSwitchOpen(true)}
              />
            )}
          </div>
        </div>

        {/* Right: live preview */}
        <aside className="lg:sticky lg:top-20 lg:h-fit">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex gap-1 rounded-full border border-[var(--is-color-ink-800)]/20 p-0.5" role="group" aria-label="Preview device">
              {(["mobile", "desktop"] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => setDevice(d)}
                  aria-pressed={device === d}
                  className={`rounded-full px-3 py-1 text-xs ${device === d ? "bg-[var(--is-color-ink-900)] text-[var(--is-color-paper-50)]" : ""}`}
                >
                  {d}
                </button>
              ))}
            </div>
            <div className="flex gap-1 rounded-full border border-[var(--is-color-ink-800)]/20 p-0.5" role="group" aria-label="Preview language">
              {(["en", "ta"] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  aria-pressed={lang === l}
                  className={`rounded-full px-3 py-1 text-xs ${lang === l ? "bg-[var(--is-color-ink-900)] text-[var(--is-color-paper-50)]" : ""}`}
                >
                  {l === "en" ? "English" : "தமிழ்"}
                </button>
              ))}
            </div>
          </div>
          <GuestPreview content={content} template={template} device={device} language={lang} />
          <p className="mt-3 text-center text-xs text-[var(--is-color-ink-600)]">
            This is what your guests will see. Updates appear as you type.
          </p>
        </aside>
      </div>

      {error && (
        <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-[10px] bg-[var(--is-color-semantic-danger)] px-4 py-2 text-sm text-white" role="alert">
          {error}
          <button onClick={() => setError(null)} className="ml-3 underline" aria-label="Dismiss">×</button>
        </div>
      )}

      {showHealth && health && <HealthPanel report={health} onFix={focusField} onClose={() => setShowHealth(false)} />}
      {switchOpen && (
        <SwitchModal
          content={content}
          templates={templates.filter((t) => t.category === content.category)}
          invitationId={invitationId}
          onClose={() => setSwitchOpen(false)}
          onSwitched={(newContent, newId) => {
            setContent(newContent);
            if (newId) setInvitationId(newId);
            resetHistory();
            setSwitchOpen(false);
          }}
        />
      )}
    </div>
  );
}

/* ---------- panels ---------- */

function Field({ label, children, fieldPath, hint }: { label: string; children: React.ReactNode; fieldPath?: string; hint?: string }) {
  return (
    <div data-field={fieldPath}>
      {/* Wrapping label = implicit association for every control inside (axe: form-fields-have-label) */}
      <label className="block">
        <span className="text-sm font-medium text-[var(--is-color-ink-800)]">{label}</span>
        {hint && <span className="mt-0.5 block text-xs text-[var(--is-color-ink-600)]">{hint}</span>}
        <span className="mt-1.5 block">{children}</span>
      </label>
    </div>
  );
}

const inputCls =
  "w-full rounded-[8px] border border-[var(--is-color-ink-800)]/25 bg-white px-3 py-2.5 text-[0.95rem] focus:outline-2 focus:outline-[var(--is-color-terracotta-500)]";

function BilingualInput({
  value,
  onChange,
  placeholder,
  label,
}: {
  value: { en: string; ta: string };
  onChange: (v: { en: string; ta: string }) => void;
  placeholder?: string;
  label?: string;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <input
        value={value.en}
        onChange={(e) => onChange({ ...value, en: e.target.value })}
        placeholder={`English${placeholder ? ` — ${placeholder}` : ""}`}
        aria-label={label ? `${label} — English` : undefined}
        className={inputCls}
        lang="en"
      />
      <input
        value={value.ta}
        onChange={(e) => onChange({ ...value, ta: e.target.value })}
        placeholder="தமிழ்"
        aria-label={label ? `${label} — தமிழ்` : undefined}
        className={`${inputCls} font-tamil`}
        lang="ta"
      />
    </div>
  );
}

function DetailsPanel({
  content,
  update,
  lang,
  setLang,
}: {
  content: InvitationContent;
  update: (p: Partial<InvitationContent>) => void;
  lang: "en" | "ta";
  setLang: (l: "en" | "ta") => void;
}) {
  return (
    <div className="space-y-5 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-6">
      <div className="flex items-end gap-2" data-field="title">
        <div className="flex-1">
          <Field label="Invitation title" hint="Shown in the browser tab and WhatsApp preview">
            <input value={content.title} onChange={(e) => update({ title: e.target.value.slice(0, 100) })} className={inputCls} maxLength={100} />
          </Field>
        </div>
        <button
          type="button"
          onClick={() => update({ title: suggestTitle(content.names.en || content.names.ta, content.category) })}
          className="mb-0.5 shrink-0 rounded-[8px] border border-[var(--is-color-ink-800)]/20 bg-[var(--is-color-paper-50)] px-3 py-2.5 text-xs font-medium text-[var(--is-color-maroon-800)] hover:bg-[var(--is-color-paper-100)]"
        >
          ✨ Auto-title
        </button>
      </div>
      <Field label="Names being celebrated" fieldPath="names" hint="Tamil and English — at least one is required">
        <BilingualInput value={content.names} onChange={(v) => update({ names: v })} placeholder="Karthik & Priya" label="Names" />
      </Field>
      <Field label="Family lines" fieldPath="familyLines" hint="Optional — e.g. 'weds daughter of …'. Up to 6.">
        <div className="space-y-2">
          {content.familyLines.map((line, i) => (
            <BilingualInput
              key={i}
              value={line}
              onChange={(v) => {
                const next = [...content.familyLines];
                next[i] = v;
                update({ familyLines: next });
              }}
              label="Family line"
            />
          ))}
          {content.familyLines.length < 6 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => update({ familyLines: [...content.familyLines, { en: "", ta: "" }] })}
                className="text-sm font-medium text-[var(--is-color-terracotta-600)] hover:underline"
              >
                + Add family line
              </button>
              {FAMILY_LINE_SUGGESTIONS.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => update({ familyLines: [...content.familyLines, { en: s.en, ta: s.ta }] })}
                  className="rounded-full border border-[var(--is-color-ink-800)]/15 bg-[var(--is-color-paper-50)] px-2.5 py-0.5 text-xs text-[var(--is-color-ink-700)] hover:bg-[var(--is-color-paper-100)]"
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </Field>
      <Field label="Guest languages" fieldPath="languages" hint="Guests can switch between these on the invitation">
        <div className="flex gap-3">
          {(["en", "ta"] as const).map((l) => (
            <label key={l} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={content.languages.includes(l)}
                onChange={(e) => {
                  const set = new Set(content.languages);
                  if (e.target.checked) set.add(l);
                  else set.delete(l);
                  if (set.size > 0) update({ languages: [...set] });
                }}
              />
              {l === "en" ? "English" : "தமிழ்"}
            </label>
          ))}
        </div>
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={content.wishesEnabled}
          onChange={(e) => update({ wishesEnabled: e.target.checked })}
        />
        Allow guests to send wishes
      </label>
    </div>
  );
}

function SchedulePanel({ content, update }: { content: InvitationContent; update: (p: Partial<InvitationContent>) => void }) {
  const max = 6;
  const chips = CEREMONY_CHIPS[content.category] ?? CEREMONY_CHIPS.wedding!;
  return (
    <div className="space-y-4 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-[var(--is-color-ink-700)]">
          All times are India Standard Time. Up to {max} ceremonies.
        </p>
      </div>

      {/* Quick-add bilingual ceremony chips */}
      {content.ceremonies.length < max && (
        <div className="flex flex-wrap items-center gap-1.5 rounded-[10px] bg-[var(--is-color-paper-100)] p-3">
          <span className="mr-1 text-[11px] font-medium text-[var(--is-color-ink-600)]">Quick-add:</span>
          {chips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={() => {
                const d = new Date(Date.now() + chip.dayOffset * 86_400_000).toISOString().slice(0, 10);
                update({
                  ceremonies: [
                    ...content.ceremonies,
                    {
                      id: uid("c"),
                      name: { en: chip.en, ta: chip.ta },
                      date: d,
                      startTime: chip.startTime,
                      endTime: chip.endTime,
                      endsNextDay: false,
                      venueId: content.venues[0]?.id ?? null,
                    },
                  ],
                });
              }}
              className="rounded-full border border-[var(--is-color-maroon-800)]/25 bg-white px-2.5 py-1 text-xs font-medium text-[var(--is-color-maroon-800)] hover:bg-[var(--is-color-paper-50)]"
            >
              {chip.label}
            </button>
          ))}
        </div>
      )}

      {content.ceremonies.map((cer, i) => {
        const setCer = (patch: Partial<typeof cer>) => {
          const next = [...content.ceremonies];
          next[i] = { ...cer, ...patch };
          update({ ceremonies: next });
        };
        return (
          <div key={cer.id} className="rounded-[10px] border border-[var(--is-color-ink-800)]/12 p-4" data-field={`ceremonies[${i}]`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium tracking-wide text-[var(--is-color-ink-600)] uppercase">Ceremony {i + 1}</span>
              <button
                onClick={() => update({ ceremonies: content.ceremonies.filter((_, j) => j !== i) })}
                className="text-xs text-[var(--is-color-semantic-danger)] hover:underline"
              >
                Remove
              </button>
            </div>
            <div className="mt-3 space-y-3">
              <Field label="Name" fieldPath={`ceremonies[${i}].name`}>
                <BilingualInput value={cer.name} onChange={(v) => setCer({ name: v })} placeholder="Muhurtham" label="Ceremony name" />
              </Field>
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label="Date" fieldPath={`ceremonies[${i}].date`}>
                  <input type="date" value={cer.date} onChange={(e) => setCer({ date: e.target.value })} className={inputCls} />
                </Field>
                <Field label="Start" fieldPath={`ceremonies[${i}].startTime`}>
                  <input
                    type="time"
                    value={cer.startTime}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCer({
                        startTime: val,
                        ...(cer.endTime ? {} : { endTime: addHoursToTime(val, 2) }),
                      });
                    }}
                    className={inputCls}
                  />
                </Field>
                <Field label="End" fieldPath={`ceremonies[${i}].endTime`}>
                  <input type="time" value={cer.endTime} onChange={(e) => setCer({ endTime: e.target.value })} className={inputCls} />
                </Field>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={cer.endsNextDay} onChange={(e) => setCer({ endsNextDay: e.target.checked })} />
                Ends next day
              </label>
              <Field label="Venue" fieldPath={`ceremonies[${i}].venueId`}>
                <select
                  value={cer.venueId ?? ""}
                  onChange={(e) => setCer({ venueId: e.target.value || null })}
                  className={inputCls}
                >
                  <option value="">
                    {content.venues.length === 0
                      ? "No venues yet — add one under Venues first"
                      : "— choose a venue —"}
                  </option>
                  {content.venues.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name.en || v.name.ta || v.address || "Venue"}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </div>
        );
      })}
      {content.ceremonies.length < max ? (
        <button
          onClick={() =>
            update({
              ceremonies: [
                ...content.ceremonies,
                { id: uid("c"), name: { en: "", ta: "" }, date: "", startTime: "", endTime: "", endsNextDay: false, venueId: null },
              ],
            })
          }
          className="rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-4 py-2 text-sm font-medium hover:bg-[var(--is-color-paper-200)]"
        >
          + Add ceremony ({content.ceremonies.length}/{max})
        </button>
      ) : (
        <p className="text-sm text-[var(--is-color-ink-600)]">Maximum of {max} ceremonies reached.</p>
      )}
    </div>
  );
}

function VenuesPanel({ content, update }: { content: InvitationContent; update: (p: Partial<InvitationContent>) => void }) {
  return (
    <div className="space-y-4 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-6">
      <div className="flex flex-wrap items-center gap-1.5 rounded-[10px] bg-[var(--is-color-paper-100)] p-3">
        <span className="mr-1 text-[11px] font-medium text-[var(--is-color-ink-600)]">Quick-add venue:</span>
        {VENUE_CHIPS.map((chip) => (
          <button
            key={chip.label}
            type="button"
            onClick={() =>
              update({
                venues: [
                  ...content.venues,
                  {
                    id: uid("v"),
                    name: { en: chip.en, ta: chip.ta },
                    address: chip.address,
                    mapLink: googleMapsSearchUrl(chip.en, chip.address),
                  },
                ],
              })
            }
            className="rounded-full border border-[var(--is-color-maroon-800)]/25 bg-white px-2.5 py-1 text-xs font-medium text-[var(--is-color-maroon-800)] hover:bg-[var(--is-color-paper-50)]"
          >
            {chip.label}
          </button>
        ))}
      </div>
      {content.venues.map((venue, i) => {
        const setVenue = (patch: Partial<typeof venue>) => {
          const next = [...content.venues];
          next[i] = { ...venue, ...patch };
          update({ venues: next });
        };
        return (
          <div key={venue.id} className="rounded-[10px] border border-[var(--is-color-ink-800)]/12 p-4" data-field={`venues[${i}]`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium tracking-wide text-[var(--is-color-ink-600)] uppercase">Venue {i + 1}</span>
              <button
                onClick={() => {
                  update({
                    venues: content.venues.filter((_, j) => j !== i),
                    ceremonies: content.ceremonies.map((c) => (c.venueId === venue.id ? { ...c, venueId: null } : c)),
                  });
                }}
                className="text-xs text-[var(--is-color-semantic-danger)] hover:underline"
              >
                Remove
              </button>
            </div>
            <div className="mt-3 space-y-3">
              <Field label="Venue name" fieldPath={`venues[${i}].name`}>
                <BilingualInput value={venue.name} onChange={(v) => setVenue({ name: v })} placeholder="Sri Krishna Mandapam" label="Venue name" />
              </Field>
              <Field label="Address" fieldPath={`venues[${i}].address`}>
                <textarea value={venue.address} onChange={(e) => setVenue({ address: e.target.value.slice(0, 300) })} className={`${inputCls} min-h-20`} maxLength={300} />
              </Field>
              <div className="flex items-end gap-2" data-field={`venues[${i}].mapLink`}>
                <div className="flex-1">
                  <Field label="Map link" hint="Google Maps link — guests tap to navigate">
                    <input
                      type="url"
                      value={venue.mapLink}
                      onChange={(e) => setVenue({ mapLink: e.target.value.slice(0, 500) })}
                      className={inputCls}
                      placeholder="https://maps.google.com/?q=…"
                    />
                  </Field>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setVenue({
                      mapLink: googleMapsSearchUrl(venue.name.en || venue.name.ta, venue.address),
                    })
                  }
                  className="mb-0.5 shrink-0 rounded-[8px] border border-[var(--is-color-ink-800)]/20 bg-[var(--is-color-paper-50)] px-3 py-2.5 text-xs font-medium text-[var(--is-color-maroon-800)] hover:bg-[var(--is-color-paper-100)]"
                >
                  📍 Auto-link map
                </button>
              </div>
            </div>
          </div>
        );
      })}
      <button
        onClick={() =>
          update({ venues: [...content.venues, { id: uid("v"), name: { en: "", ta: "" }, address: "", mapLink: "" }] })
        }
        className="rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-4 py-2 text-sm font-medium hover:bg-[var(--is-color-paper-200)]"
      >
        + Add venue
      </button>
    </div>
  );
}

function PhotosPanel({
  content,
  update,
  invitationId,
}: {
  content: InvitationContent;
  update: (p: Partial<InvitationContent>) => void;
  invitationId: string | null;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onUpload(file: File) {
    if (!invitationId) {
      setError("Save the invitation first (Save button), then add photos.");
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const { media } = await api.uploadPhoto(invitationId, file);
      const role = content.photos.length === 0 ? "hero" : content.photos.length === 1 ? "portrait" : "gallery";
      update({
        photos: [...content.photos, { id: media.id, role, storageKey: media.storageKey, widthPx: media.widthPx, heightPx: media.heightPx }],
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-4 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-6" data-field="photos">
      <p className="text-sm text-[var(--is-color-ink-700)]">Up to 3 photographs. JPEG, PNG or WebP. Images are compressed automatically.</p>
      <div className="grid grid-cols-3 gap-3">
        {content.photos.map((photo, i) => (
          <div key={photo.id} className="relative">
            <img src={`/api/media/${photo.storageKey}`} alt={`Photo ${i + 1}`} className="h-28 w-full rounded-[10px] object-cover" />
            <select
              value={photo.role}
              onChange={(e) => {
                const next = [...content.photos];
                next[i] = { ...photo, role: e.target.value };
                update({ photos: next });
              }}
              className="mt-1.5 w-full rounded border border-[var(--is-color-ink-800)]/20 bg-white px-1.5 py-1 text-xs"
              aria-label={`Role of photo ${i + 1}`}
            >
              <option value="hero">Hero</option>
              <option value="portrait">Portrait</option>
              <option value="gallery">Gallery</option>
            </select>
            <button
              onClick={() => update({ photos: content.photos.filter((_, j) => j !== i) })}
              className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--is-color-semantic-danger)] text-xs text-white"
              aria-label={`Remove photo ${i + 1}`}
            >
              ×
            </button>
          </div>
        ))}
        {content.photos.length < 3 && (
          <label className={`flex h-28 cursor-pointer items-center justify-center rounded-[10px] border-2 border-dashed border-[var(--is-color-ink-800)]/25 text-sm text-[var(--is-color-ink-600)] ${uploading ? "opacity-50" : ""}`}>
            {uploading ? "Uploading…" : "+ Add photo"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUpload(file);
                e.target.value = "";
              }}
            />
          </label>
        )}
      </div>
      {error && <p role="alert" className="text-sm text-[var(--is-color-semantic-danger)]">{error}</p>}
    </div>
  );
}

function AppearancePanel({
  content,
  update,
  templates,
  onSwitch,
}: {
  content: InvitationContent;
  update: (p: Partial<InvitationContent>) => void;
  templates: TemplateSummary[];
  onSwitch: () => void;
}) {
  const template = templates.find((t) => t.id === content.appearance.templateId) ?? templates[0];
  if (!template) return null;
  return (
    <div className="space-y-5 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-6" data-field="appearance">
      <Field label="Design" fieldPath="appearance.templateId">
        <button onClick={onSwitch} className="rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-4 py-2 text-sm font-medium hover:bg-[var(--is-color-paper-200)]">
          Switch design — keeps your content
        </button>
      </Field>
      <Field label="Palette" fieldPath="appearance.paletteId">
        <div className="flex flex-wrap gap-2">
          {template.palettes.map((p) => (
            <button
              key={p.id}
              onClick={() => update({ appearance: { ...content.appearance, paletteId: p.id } })}
              aria-pressed={content.appearance.paletteId === p.id}
              className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${
                content.appearance.paletteId === p.id ? "border-[var(--is-color-ink-900)]" : "border-[var(--is-color-ink-800)]/20"
              }`}
            >
              <span className="h-4 w-4 rounded-full" style={{ background: p.bg, border: `1px solid ${p.accent}` }} />
              {p.name}
            </button>
          ))}
        </div>
      </Field>
      <Field label="Typography" fieldPath="appearance.typographyId" hint="Curated pairings tested for Tamil + English">
        <div className="flex flex-wrap gap-2">
          {template.typographies.map((t) => (
            <button
              key={t.id}
              onClick={() => update({ appearance: { ...content.appearance, typographyId: t.id } })}
              aria-pressed={content.appearance.typographyId === t.id}
              className={`rounded-full border px-3 py-1.5 text-sm ${
                content.appearance.typographyId === t.id ? "border-[var(--is-color-ink-900)]" : "border-[var(--is-color-ink-800)]/20"
              }`}
            >
              {t.name}
            </button>
          ))}
        </div>
      </Field>
      <Field label="Opening animation" fieldPath="appearance.animationId" hint="Guests with reduced-motion settings always get a calm version">
        <div className="flex flex-wrap gap-2">
          {template.animations.map((a) => (
            <button
              key={a.id}
              onClick={() => update({ appearance: { ...content.appearance, animationId: a.id } })}
              aria-pressed={content.appearance.animationId === a.id}
              className={`rounded-full border px-3 py-1.5 text-sm ${
                content.appearance.animationId === a.id ? "border-[var(--is-color-ink-900)]" : "border-[var(--is-color-ink-800)]/20"
              }`}
            >
              {a.name}
            </button>
          ))}
        </div>
      </Field>
    </div>
  );
}

function SwitchModal({
  content,
  templates,
  invitationId,
  onClose,
  onSwitched,
}: {
  content: InvitationContent;
  templates: TemplateSummary[];
  invitationId: string | null;
  onClose: () => void;
  onSwitched: (content: InvitationContent, invitationId: string | null) => void;
}) {
  const [target, setTarget] = useState<string | null>(null);
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof api.switchPreview>>["preview"] | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!target || !invitationId) {
      setPreview(null);
      return;
    }
    let cancelled = false;
    api.switchPreview(invitationId, target)
      .then((r) => !cancelled && setPreview(r.preview))
      .catch(() => !cancelled && setPreview(null));
    return () => {
      cancelled = true;
    };
  }, [target, invitationId]);

  async function confirm() {
    if (!target || !invitationId) return;
    setBusy(true);
    try {
      const { invitation } = await api.switchTemplate(invitationId, target);
      onSwitched(invitation.content!, invitation.id);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Switch failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--is-color-ink-950)]/40 p-4" role="dialog" aria-modal="true" aria-label="Switch design">
      <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-[14px] bg-[var(--is-color-paper-50)] p-6">
        <div className="flex items-start justify-between">
          <h2 className="font-display text-2xl">Switch design</h2>
          <button onClick={onClose} aria-label="Close" className="min-h-11 min-w-11 rounded-full text-xl hover:bg-[var(--is-color-paper-200)]">×</button>
        </div>
        <p className="mt-1 text-sm text-[var(--is-color-ink-700)]">
          Your names, ceremonies, venues and photos carry over. Nothing is re-entered.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {templates.map((t) => (
            <button
              key={t.id}
              onClick={() => setTarget(t.id)}
              aria-pressed={target === t.id}
              className={`rounded-[10px] border p-4 text-left ${
                target === t.id ? "border-[var(--is-color-terracotta-600)] bg-[#fdf3ee]" : "border-[var(--is-color-ink-800)]/15 bg-white"
              }`}
            >
              <span className="font-display">{t.name}</span>
              <span className="mt-1 block text-xs text-[var(--is-color-ink-600)]">
                {t.photoSlots.length} photo slot{t.photoSlots.length === 1 ? "" : "s"}
                {t.supportsWishes ? " · wishes" : ""}
              </span>
            </button>
          ))}
        </div>
        {preview && (
          <div className="mt-5 rounded-[10px] bg-[var(--is-color-paper-200)] p-4 text-sm">
            {preview.crossCategory && (
              <p className="mb-2 font-medium text-[var(--is-color-semantic-warning)]">
                ⚠ This design is for a different occasion type. Your content is preserved, but check the preview carefully.
              </p>
            )}
            {preview.blockedPostPayment && (
              <p className="mb-2 font-medium text-[var(--is-color-semantic-danger)]">
                This invitation is already published. A different occasion category requires a new invitation (and its own payment). Duplicate the draft instead.
              </p>
            )}
            {preview.preservedPhotos.length > 0 && (
              <p className="mb-1 text-[var(--is-color-ink-700)]">
                {preview.preservedPhotos.length} photo{preview.preservedPhotos.length === 1 ? "" : "s"} will be kept but not shown in this design.
              </p>
            )}
            {preview.preservedHidden.length > 0 && (
              <p className="text-[var(--is-color-ink-700)]">
                Hidden in this design (preserved): {preview.preservedHidden.join(", ")}
              </p>
            )}
            {!preview.crossCategory && preview.preservedPhotos.length === 0 && preview.preservedHidden.length === 0 && (
              <p className="text-[var(--is-color-semantic-success)]">✓ Everything carries over cleanly.</p>
            )}
          </div>
        )}
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} className="rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-4 py-2 text-sm font-medium hover:bg-[var(--is-color-paper-200)]">
            Cancel
          </button>
          <button
            onClick={confirm}
            disabled={!target || busy || preview?.blockedPostPayment === true}
            className="rounded-[8px] bg-[var(--is-color-terracotta-600)] px-4 py-2 text-sm font-medium text-[var(--is-color-paper-50)] hover:bg-[var(--is-color-terracotta-500)] disabled:opacity-50"
          >
            {busy ? "Switching…" : "Use this design"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CreatePage() {
  return (
    <Suspense>
      <EditorInner />
    </Suspense>
  );
}
