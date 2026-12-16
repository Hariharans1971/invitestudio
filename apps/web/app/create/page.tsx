"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { api, type HealthReport, type InvitationContent, type TemplateSummary } from "@/lib/api";
import { GuestPreview } from "@/components/editor/GuestPreview";
import { HealthPanel } from "@/components/editor/HealthPanel";
import { emptyContent, uid, type PanelId } from "@/components/editor/types";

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
    setContent((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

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
    // Map field paths to panels
    if (fieldPath.startsWith("ceremonies") || fieldPath.includes("startTime") || fieldPath.includes("endTime") || fieldPath.includes("date")) {
      setPanel("schedule");
    } else if (fieldPath.startsWith("venues")) {
      setPanel("venues");
    } else if (fieldPath.startsWith("photos")) {
      setPanel("photos");
    } else if (fieldPath.startsWith("appearance") || fieldPath.includes("contrast") || fieldPath.includes("overflow")) {
      setPanel("appearance");
    } else {
      setPanel("details");
    }
    // Scroll to the field element by id if present
    setTimeout(() => {
      const el = document.querySelector<HTMLElement>(`[data-field="${fieldPath}"]`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.querySelector<HTMLElement>("input, textarea, select, button")?.focus();
    }, 60);
  }, []);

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
      <div className="mx-auto max-w-4xl px-5 py-12">
        <Link href="/" className="font-display text-xl">Invite<span className="text-[var(--is-color-terracotta-600)]">Studio</span></Link>
        <h1 className="font-display mt-8 text-3xl tracking-tight">What are you celebrating?</h1>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                setCategory(c.id);
                const t = templates.find((x) => x.category === c.id);
                setContent(emptyContent(c.id, t?.id ?? "wedding-01"));
              }}
              className="rounded-[14px] border border-[var(--is-color-ink-800)]/15 bg-white p-6 text-left transition-shadow hover:shadow-[0_8px_30px_rgba(20,16,12,0.10)]"
            >
              <span className="font-display text-xl">{c.label}</span>
              <span className="font-tamil mt-1 block text-sm text-[var(--is-color-ink-600)]">{c.ta}</span>
            </button>
          ))}
        </div>
        {category && (
          <div className="mt-10">
            <h2 className="font-display text-xl">Choose a design</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {templates.filter((t) => t.category === category).map((t) => (
                <button
                  key={t.id}
                  onClick={() => setContent(emptyContent(category, t.id))}
                  className="rounded-[14px] border border-[var(--is-color-ink-800)]/15 bg-white p-5 text-left hover:shadow-md"
                >
                  <span className="font-display text-lg">{t.name}</span>
                  <span className="mt-1 block text-sm text-[var(--is-color-ink-600)]">{t.description}</span>
                </button>
              ))}
            </div>
          </div>
        )}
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
      <label className="text-sm font-medium text-[var(--is-color-ink-800)]">{label}</label>
      {hint && <p className="mt-0.5 text-xs text-[var(--is-color-ink-600)]">{hint}</p>}
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

const inputCls =
  "w-full rounded-[8px] border border-[var(--is-color-ink-800)]/25 bg-white px-3 py-2.5 text-[0.95rem] focus:outline-2 focus:outline-[var(--is-color-terracotta-500)]";

function BilingualInput({
  value,
  onChange,
  placeholder,
}: {
  value: { en: string; ta: string };
  onChange: (v: { en: string; ta: string }) => void;
  placeholder?: string;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <input
        value={value.en}
        onChange={(e) => onChange({ ...value, en: e.target.value })}
        placeholder={`English${placeholder ? ` — ${placeholder}` : ""}`}
        className={inputCls}
        lang="en"
      />
      <input
        value={value.ta}
        onChange={(e) => onChange({ ...value, ta: e.target.value })}
        placeholder="தமிழ்"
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
      <Field label="Invitation title" fieldPath="title" hint="Shown in the browser tab and WhatsApp preview">
        <input value={content.title} onChange={(e) => update({ title: e.target.value.slice(0, 100) })} className={inputCls} maxLength={100} />
      </Field>
      <Field label="Names being celebrated" fieldPath="names" hint="Tamil and English — at least one is required">
        <BilingualInput value={content.names} onChange={(v) => update({ names: v })} placeholder="Karthik & Priya" />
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
            />
          ))}
          {content.familyLines.length < 6 && (
            <button
              onClick={() => update({ familyLines: [...content.familyLines, { en: "", ta: "" }] })}
              className="text-sm font-medium text-[var(--is-color-terracotta-600)] hover:underline"
            >
              + Add family line
            </button>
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
  return (
    <div className="space-y-4 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-6">
      <p className="text-sm text-[var(--is-color-ink-700)]">
        All times are India Standard Time. Up to {max} ceremonies.
      </p>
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
                <BilingualInput value={cer.name} onChange={(v) => setCer({ name: v })} placeholder="Muhurtham" />
              </Field>
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label="Date" fieldPath={`ceremonies[${i}].date`}>
                  <input type="date" value={cer.date} onChange={(e) => setCer({ date: e.target.value })} className={inputCls} />
                </Field>
                <Field label="Start" fieldPath={`ceremonies[${i}].startTime`}>
                  <input type="time" value={cer.startTime} onChange={(e) => setCer({ startTime: e.target.value })} className={inputCls} />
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
                  <option value="">— choose a venue —</option>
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
                <BilingualInput value={venue.name} onChange={(v) => setVenue({ name: v })} placeholder="Sri Krishna Mandapam" />
              </Field>
              <Field label="Address" fieldPath={`venues[${i}].address`}>
                <textarea value={venue.address} onChange={(e) => setVenue({ address: e.target.value.slice(0, 300) })} className={`${inputCls} min-h-20`} maxLength={300} />
              </Field>
              <Field label="Map link" fieldPath={`venues[${i}].mapLink`} hint="Google Maps link — guests tap to navigate">
                <input
                  type="url"
                  value={venue.mapLink}
                  onChange={(e) => setVenue({ mapLink: e.target.value.slice(0, 500) })}
                  className={inputCls}
                  placeholder="https://maps.google.com/?q=…"
                />
              </Field>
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
