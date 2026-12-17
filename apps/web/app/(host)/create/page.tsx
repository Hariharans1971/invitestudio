"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { api, ApiError, type HealthReport, type InvitationContent, type TemplateSummary } from "@/lib/api";
import { GuestPreview } from "@/components/editor/GuestPreview";
import { HealthPanel } from "@/components/editor/HealthPanel";
import { DetailsPanel } from "@/components/editor/DetailsPanel";
import { SchedulePanel } from "@/components/editor/SchedulePanel";
import { VenuesPanel } from "@/components/editor/VenuesPanel";
import { PhotosPanel } from "@/components/editor/PhotosPanel";
import { AppearancePanel, SwitchModal } from "@/components/editor/AppearancePanel";
import { CulturalAssistModal } from "@/components/editor/CulturalAssistModal";
import { exportInvitationImage, printInvitationPdf } from "@/lib/export-card";
import { emptyContent, uid, type PanelId } from "@/components/editor/types";
import { TemplateCardArt } from "@/components/card/TemplateCardArt";
import { CardCrest } from "@/components/card/CardOrnament";
import { smartCompleteMissing, STUDIO_PRESETS } from "@/components/editor/automation";
import { useAuth } from "@/providers/AuthProvider";

const CATEGORIES = [
  { id: "wedding", label: "Wedding", ta: "திருமணம்" },
  { id: "engagement", label: "Engagement", ta: "நிச்சயதார்த்தம்" },
  { id: "birthday", label: "Birthday", ta: "பிறந்தநாள்" },
  { id: "housewarming", label: "Housewarming", ta: "கிருகப் பிரவேசம்" },
  { id: "anniversary", label: "Anniversary", ta: "திருமண நாள்" },
  { id: "baby-shower", label: "Baby shower", ta: "வளைகாப்பு" },
  { id: "naming-ceremony", label: "Naming ceremony", ta: "பெயர் சூட்டு விழா" },
  { id: "ear-piercing", label: "Ear piercing", ta: "காது குத்து விழா" },
  { id: "half-saree", label: "Half-saree", ta: "மஞ்சள் நீராட்டு விழா" },
  { id: "reception", label: "Reception", ta: "வரவேற்பு" },
  { id: "religious", label: "Religious", ta: "பூஜை & ஆன்மீகம்" },
  { id: "festival", label: "Festivals", ta: "பண்டிகை" },
  { id: "retirement", label: "Retirement", ta: "பணி நிறைவு விழா" },
  { id: "graduation", label: "Graduation", ta: "பட்டமளிப்பு" },
  { id: "college", label: "College events", ta: "கல்லூரி விழா" },
  { id: "corporate", label: "Corporate", ta: "நிறுவன நிகழ்வு" },
  { id: "inauguration", label: "Shop inauguration", ta: "திறப்பு விழா" },
  { id: "reunion", label: "Reunion", ta: "சந்திப்பு விழா" },
  { id: "conference", label: "Conferences", ta: "மாநாடு" },
  { id: "sports", label: "Sports events", ta: "விளையாட்டு விழா" },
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
  const [assistOpen, setAssistOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [conflictDraft, setConflictDraft] = useState<{
    local: InvitationContent;
    cloud: InvitationContent;
  } | null>(null);
  const { user, status: authStatus } = useAuth();
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const contentRef = useRef<InvitationContent | null>(null);
  const past = useRef<InvitationContent[]>([]);
  const future = useRef<InvitationContent[]>([]);
  const lastPush = useRef(0);
  const [, setHistoryVersion] = useState(0);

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

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (authStatus === "loading") return;
        const tplData = await api.templates();
        if (cancelled) return;
        setTemplates(tplData.templates);

        if (invitationParam) {
          if (authStatus === "unauthenticated") {
            router.replace(`/auth?next=${encodeURIComponent(`/create?invitation=${invitationParam}`)}`);
            return;
          }
          const { invitation } = await api.getInvitation(invitationParam);
          if (cancelled) return;
          const cloudContent =
            invitation.content ?? emptyContent(invitation.category, invitation.templateId);
          setInvitationId(invitation.id);
          setCategory(invitation.category);
          setContent(cloudContent);
          resetHistory();

          // FR-DRAFT-005/006: detect differing local draft for this invitation without silent overwrite
          const raw = localStorage.getItem(LOCAL_DRAFT_KEY);
          if (raw) {
            try {
              const draft = JSON.parse(raw) as {
                content?: InvitationContent;
                invitationId?: string | null;
              };
              if (
                draft.invitationId === invitation.id &&
                draft.content?.schemaVersion === 1 &&
                JSON.stringify(draft.content) !== JSON.stringify(cloudContent)
              ) {
                setConflictDraft({ local: draft.content, cloud: cloudContent });
              }
            } catch {
              /* ignore malformed local draft */
            }
          }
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
            localStorage.setItem(`${LOCAL_DRAFT_KEY}-corrupt-${Date.now()}`, raw);
          }
        }
      } catch (err) {
        if (err instanceof ApiError && err.status === 401 && invitationParam) {
          router.replace(`/auth?next=${encodeURIComponent(`/create?invitation=${invitationParam}`)}`);
          return;
        }
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [templateParam, invitationParam, authStatus, router, resetHistory]);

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
      const target = invitationId ? `/create?invitation=${invitationId}` : "/create";
      router.push(`/auth?next=${encodeURIComponent(target)}`);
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
      await api.updateContent(invitationId, contentRef.current!);
      const { report } = await api.health(invitationId);
      setHealth(report);
      setShowHealth(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Health check failed");
    }
  }, [invitationId, saveCloud]);

  const focusField = useCallback(
    (fieldPath: string) => {
      setShowHealth(false);
      let path = fieldPath;
      const venueById = path.match(/^venues\.find\(id=([^)]+)\)\.(.+)$/);
      if (venueById) {
        const idx = contentRef.current?.venues.findIndex((v) => v.id === venueById[1]) ?? -1;
        if (idx >= 0) path = `venues[${idx}].${venueById[2]}`;
      }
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
      setTimeout(() => {
        const el = document.querySelector<HTMLElement>(`[data-field="${path}"]`);
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
        el?.querySelector<HTMLElement>("input, textarea, select, button")?.focus();
      }, 60);
    },
    [update],
  );

  const publish = useCallback(async () => {
    if (!content) return;
    setPublishing(true);
    setError(null);
    try {
      let id = invitationId;
      if (!id) {
        const created = await api.createInvitation(content.category, content.appearance.templateId);
        id = created.invitation.id;
        setInvitationId(id);
      }
      await api.updateContent(id, content);
      const { report } = await api.health(id);
      if (!report.publishEligible) {
        setHealth(report);
        setShowHealth(true);
        return;
      }
      const details = await api.invitationDetails(id);
      if (details.entitlementActive) {
        const { invitation: published } = await api.publish(id);
        router.push(`/dashboard/invitations/${published.id}`);
        return;
      }
      router.push(`/checkout/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Publish failed");
    } finally {
      setPublishing(false);
    }
  }, [invitationId, content, router]);

  if (error && !content) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <div className="max-w-md text-center">
          <p className="text-[var(--is-color-semantic-danger)]">{error}</p>
          <Link href="/dashboard" className="mt-4 inline-block underline">Back to dashboard</Link>
        </div>
      </div>
    );
  }

  if (!content) {
    return (
      <main id="main-content" className="mx-auto max-w-5xl px-5 py-10 sm:py-14">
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
    );
  }

  return (
    <div>
      <div className="sticky top-0 z-40 border-b border-[var(--is-color-ink-800)]/10 bg-[var(--is-color-paper-50)]/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4">
          <span className="font-display text-lg">Studio</span>
          <div className="flex items-center gap-2 text-sm">
            <span aria-live="polite" className="hidden text-xs text-[var(--is-color-ink-600)] sm:inline">
              {saveState === "saving" ? "Saving…" : saveState === "saved" ? "Saved" : saveState === "error" ? "Save failed" : ""}
            </span>
            <button
              type="button"
              onClick={undo}
              disabled={past.current.length === 0}
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
              className="min-h-9 rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-2.5 font-medium hover:bg-[var(--is-color-paper-200)] disabled:opacity-40"
            >
              ↶
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={future.current.length === 0}
              title="Redo (Ctrl+Shift+Z)"
              aria-label="Redo"
              className="min-h-9 rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-2.5 font-medium hover:bg-[var(--is-color-paper-200)] disabled:opacity-40"
            >
              ↷
            </button>
            <button type="button" onClick={saveCloud} className="rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-3 py-1.5 font-medium hover:bg-[var(--is-color-paper-200)]">
              Save
            </button>
            <button type="button" onClick={runHealth} className="rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-3 py-1.5 font-medium hover:bg-[var(--is-color-paper-200)]">
              Health check
            </button>
            <button
              type="button"
              onClick={publish}
              disabled={publishing}
              className="rounded-[8px] bg-[var(--is-color-terracotta-600)] px-4 py-1.5 font-medium text-[var(--is-color-paper-50)] hover:bg-[var(--is-color-terracotta-500)] disabled:opacity-50"
            >
              {publishing ? "…" : "Publish"}
            </button>
          </div>
        </div>
      </div>

      {conflictDraft && (
        <div
          role="alert"
          className="mx-auto mt-4 flex max-w-7xl flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[var(--is-color-semantic-warning)]/40 bg-[#f7edd6] px-4 py-3 text-sm"
        >
          <span>
            You have unsaved local edits in this browser that differ from the saved cloud version.
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setContent(conflictDraft.local);
                setConflictDraft(null);
                resetHistory();
              }}
              className="rounded-[8px] bg-[var(--is-color-maroon-800)] px-3 py-1.5 text-xs font-medium text-white"
            >
              Keep local edits
            </button>
            <button
              type="button"
              onClick={() => {
                setContent(conflictDraft.cloud);
                localStorage.setItem(
                  LOCAL_DRAFT_KEY,
                  JSON.stringify({ content: conflictDraft.cloud, invitationId }),
                );
                setConflictDraft(null);
                resetHistory();
              }}
              className="rounded-[8px] border border-[var(--is-color-ink-800)]/25 bg-white px-3 py-1.5 text-xs font-medium"
            >
              Use cloud version
            </button>
          </div>
        </div>
      )}

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[1fr_400px]">
        <div>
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
              <button
                type="button"
                onClick={() => setAssistOpen(true)}
                className="rounded-full border border-[var(--is-color-terracotta-600)]/35 bg-[var(--is-color-paper-0)] px-3 py-1 text-xs font-medium text-[var(--is-color-terracotta-600)] transition-colors hover:bg-[var(--is-color-paper-200)]"
              >
                ✦ Cultural assist
              </button>
            </div>
          </div>

          <nav className="flex gap-1 overflow-x-auto" aria-label="Editor panels">
            {PANELS.map((p) => (
              <button
                key={p.id}
                type="button"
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
            {panel === "details" && <DetailsPanel content={content} update={update} />}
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

        <aside className="lg:sticky lg:top-20 lg:h-fit">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex gap-1 rounded-full border border-[var(--is-color-ink-800)]/20 p-0.5" role="group" aria-label="Preview device">
              {(["mobile", "desktop"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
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
                  type="button"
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
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                const pal =
                  template?.palettes.find((p) => p.id === content.appearance.paletteId) ??
                  template?.palettes[0] ?? { bg: "#fdfbf6", fg: "#1f1a14", accent: "#5c1a20" };
                void exportInvitationImage(content, pal, "png");
              }}
              className="rounded-[8px] border border-[var(--is-color-ink-800)]/20 bg-white px-3 py-1 text-xs font-medium hover:bg-[var(--is-color-paper-100)]"
            >
              Export PNG
            </button>
            <button
              type="button"
              onClick={() => {
                const pal =
                  template?.palettes.find((p) => p.id === content.appearance.paletteId) ??
                  template?.palettes[0] ?? { bg: "#fdfbf6", fg: "#1f1a14", accent: "#5c1a20" };
                void exportInvitationImage(content, pal, "jpeg");
              }}
              className="rounded-[8px] border border-[var(--is-color-ink-800)]/20 bg-white px-3 py-1 text-xs font-medium hover:bg-[var(--is-color-paper-100)]"
            >
              Export JPG
            </button>
            <button
              type="button"
              onClick={() => printInvitationPdf()}
              className="rounded-[8px] border border-[var(--is-color-ink-800)]/20 bg-white px-3 py-1 text-xs font-medium hover:bg-[var(--is-color-paper-100)]"
            >
              Print / PDF
            </button>
          </div>
          <p className="mt-2 text-center text-xs text-[var(--is-color-ink-600)]">
            This is what your guests will see. Updates appear as you type.
          </p>
        </aside>
      </div>

      {error && (
        <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-[10px] bg-[var(--is-color-semantic-danger)] px-4 py-2 text-sm text-white" role="alert">
          {error}
          <button type="button" onClick={() => setError(null)} className="ml-3 underline" aria-label="Dismiss">×</button>
        </div>
      )}

      {showHealth && health && <HealthPanel report={health} onFix={focusField} onClose={() => setShowHealth(false)} />}
      {assistOpen && (
        <CulturalAssistModal
          content={content}
          onApply={(patch) => update(patch)}
          onClose={() => setAssistOpen(false)}
        />
      )}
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

export default function CreatePage() {
  return (
    <Suspense>
      <EditorInner />
    </Suspense>
  );
}
