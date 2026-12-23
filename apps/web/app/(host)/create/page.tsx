"use client";

import {StoryButton} from "@/components/Story";
import {editCard,labelTemplate} from "@/lib/wording";
import {readTransfer,writeTransfer} from "@/lib/transfer";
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
import { exportInvitationImage, printInvitationPdf } from "@/lib/export-card";
import { enrichTemplatePalettes } from "@/lib/palettes";
import { emptyContent, uid, type PanelId } from "@/components/editor/types";
import { TemplateCardArt } from "@/components/card/TemplateCardArt";
import { CardCrest } from "@/components/card/CardOrnament";
import { useAuth } from "@/providers/AuthProvider";

const CATEGORIES = [
  { id: "wedding", label: "Wedding" },
  { id: "engagement", label: "Engagement" },
  { id: "birthday", label: "Birthday" },
  { id: "housewarming", label: "Housewarming" },
  { id: "anniversary", label: "Anniversary" },
  { id: "baby-shower", label: "Baby shower" },
  { id: "naming-ceremony", label: "Naming ceremony" },
  { id: "ear-piercing", label: "Ear piercing" },
  { id: "half-saree", label: "Half-saree" },
  { id: "reception", label: "Reception" },
  { id: "religious", label: "Religious" },
  { id: "festival", label: "Festivals" },
  { id: "retirement", label: "Retirement" },
  { id: "graduation", label: "Graduation" },
  { id: "college", label: "College events" },
  { id: "corporate", label: "Corporate" },
  { id: "inauguration", label: "Shop inauguration" },
  { id: "reunion", label: "Reunion" },
  { id: "conference", label: "Conferences" },
  { id: "sports", label: "Sports events" },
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
  const transfer=searchParams.get("transfer");
  const [picture,setPicture]=useState<string>();
  const savedSnapshot=useRef<InvitationContent|null>(null);
  const pending=useRef(false);
  const templateParam = searchParams.get("template");
  const invitationParam = searchParams.get("invitation");

  const [templates, setTemplates] = useState<TemplateSummary[]>([]);
  const [category, setCategory] = useState<string | null>(null);
  const [content, setContent] = useState<InvitationContent | null>(null);
  const [invitationId, setInvitationId] = useState<string | null>(invitationParam);
  const [panel, setPanel] = useState<PanelId>("details");
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");
  const [cardPage,setCardPage]=useState(0);
  const exportIndex=content?.ceremonies[cardPage]?cardPage:0;
  const [lang, setLang] = useState<"en" | "ta">("en");
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [health, setHealth] = useState<HealthReport | null>(null);
  const [showHealth, setShowHealth] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [switchOpen, setSwitchOpen] = useState(false);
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
        setTemplates(tplData.templates.map(labelTemplate).map(enrichTemplatePalettes));

        if(transfer&&!invitationParam){
          const draft=readTransfer(transfer);
          setContent(draft.content);setCategory(draft.content.category);
          setInvitationId(draft.id??null);setPicture(draft.image);resetHistory();return;
        }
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
  }, [transfer, templateParam, invitationParam, authStatus, router, resetHistory]);

  useEffect(() => {
    if (!content) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try {
        if(transfer&&!invitationParam){
          writeTransfer(transfer,{content,image:picture,id:invitationId??undefined,created:Date.now()});
        }else localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify({ content, invitationId }));
      } catch {
        /* storage full */
      }
    }, 1500);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [content, invitationId, picture, transfer, invitationParam]);

  const update = useCallback((patch: Partial<InvitationContent>) => {
    const prev = contentRef.current;
    if (!prev) return;
    const now = Date.now();
    if (now - lastPush.current > 700) {
      past.current = [...past.current.slice(-49), prev];
      future.current = [];
      lastPush.current = now;
    }
    setSaveState("idle");
    const next = editCard(prev,patch);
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

  const persist = useCallback(async()=>{
    if(!content||pending.current)return;
    if(!user){
      const next=location.pathname+location.search;
      router.push("/auth?next="+encodeURIComponent(next));return;
    }
    pending.current=true;setSaveState("saving");setError(null);
    try{
      let id=invitationId;
      if(!id){
        id=(await api.createInvitation(content.category,content.appearance.templateId)).invitation.id;
        setInvitationId(id);
      }
      let value=contentRef.current??content;
      if(picture){
        if(value.photos.length>=3)throw Error("Remove a photo before attaching your studio image");
        if(!picture.startsWith("data:image/jpeg;base64,"))throw Error("Invalid studio photo");
        const bytes=Uint8Array.from(atob(picture.split(",")[1]!),c=>c.charCodeAt(0));
        const {media}=await api.uploadPhoto(id,new File([bytes],"card.jpg",{type:"image/jpeg"}));
        value=contentRef.current??value;
        value={...value,photos:[{id:media.id,role:"hero",storageKey:media.storageKey,widthPx:media.widthPx,heightPx:media.heightPx},...value.photos]};
        contentRef.current=value;setContent(value);setPicture(undefined);resetHistory();
      }
      await api.updateContent(id,value);
      const latest=contentRef.current??value;
      if(transfer&&!invitationParam)writeTransfer(transfer,{content:latest,id,created:Date.now()});
      else localStorage.setItem(LOCAL_DRAFT_KEY,JSON.stringify({content:latest,invitationId:id}));
      if(latest!==value)throw Error("You made changes during saving. Save again to include them.");
      savedSnapshot.current=value;setSaveState("saved");
      return id;
    }catch(err){setSaveState("error");setError(err instanceof Error?err.message:"Save failed")}
    finally{pending.current=false}
  },[content,user,invitationId,picture,transfer,invitationParam,router,resetHistory]);
  const autoSaved=useRef(false);
  const saveOnEntry=searchParams.get("save")==="1";
  useEffect(()=>{
    if(!saveOnEntry||!transfer||!content||!user||autoSaved.current||invitationId||invitationParam)return;
    autoSaved.current=true;
    void persist().then(id=>{if(id)router.replace("/create?invitation="+id)});
  },[saveOnEntry,transfer,content,user,invitationId,invitationParam,persist,router]);
  const saveCloud=async()=>{await persist()};
  const runHealth=async()=>{
    const id=await persist();if(!id)return;
    try{const {report}=await api.health(id);setHealth(report);setShowHealth(true)}
    catch(err){setError(err instanceof Error?err.message:"Health check failed")}
  };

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
        const group=el?.closest("details");if(group)group.open=true;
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
      const id=await persist();if(!id)return;
      const { report } = await api.health(id);
      if(contentRef.current!==savedSnapshot.current)throw Error("Your card changed. Review it before continuing.");
      if (!report.publishEligible) {
        setHealth(report);
        setShowHealth(true);
        return;
      }
      const details = await api.invitationDetails(id);
      if(contentRef.current!==savedSnapshot.current)throw Error("Your card changed. Review it before continuing.");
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
  }, [persist, content, router]);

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
      <main id="main-content" className="mx-auto w-full px-4 py-8 sm:px-6 lg:px-8">
        <p className="eyebrow">Choose your occasion</p>
        <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-[var(--is-color-ink-950)] sm:text-4xl">
          What are you celebrating?
        </h1>
        <p className="mt-2 text-base text-[var(--is-color-ink-700)]">
          Pick an occasion to browse templates, edit directly on the card, and download free.
        </p>

        <div className="mt-6 grid gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
          {CATEGORIES.map((c) => {
            const selected = category === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                aria-pressed={selected}
                className={`group rounded-[14px] border p-4 text-left transition-all ${
                  selected
                    ? "border-[var(--is-color-terracotta-600)] bg-white shadow-md ring-1 ring-[var(--is-color-terracotta-600)]"
                    : "border-[var(--is-color-paper-200)] bg-white hover:-translate-y-0.5 hover:border-[var(--is-color-terracotta-600)]/50 hover:shadow-sm"
                }`}
              >
                <div className="mb-2 text-[var(--is-color-terracotta-600)]">
                  <CardCrest layout="editorial" className="h-5 w-14" />
                </div>
                <span className="font-display block text-lg font-bold text-[var(--is-color-ink-950)]">{c.label}</span>
              </button>
            );
          })}
        </div>

        {category && (
          <div className="mt-10">
            <p className="eyebrow">Pick a template</p>
            <h2 className="font-display mt-1 text-2xl font-bold text-[var(--is-color-ink-950)]">
              Choose a starting card
            </h2>
            <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {templates
                .filter((t) => t.category === category)
                .map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setContent(emptyContent(category, t.id))}
                    className="group flex flex-col rounded-[16px] border border-[var(--is-color-paper-200)] bg-white p-4 text-left transition-all hover:-translate-y-0.5 hover:border-[var(--is-color-terracotta-600)] hover:shadow-md"
                  >
                    <TemplateCardArt template={t} heightClass="h-44" />
                    <span className="font-display mt-3 block text-lg font-bold text-[var(--is-color-ink-950)] group-hover:text-[var(--is-color-terracotta-600)]">
                      {t.name}
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-[var(--is-color-ink-600)]">
                      {t.description}
                    </span>
                  </button>
                ))}
            </div>
          </div>
        )}
      </main>
    );
  }

  return (
    <div>
      <div className="sticky top-0 z-40 border-b border-[var(--is-color-paper-200)] bg-white/95 backdrop-blur">
        <div className="mx-auto flex min-h-14 flex-wrap py-2 w-full items-center justify-between gap-3 px-4 sm:px-6">
          <span className="font-display text-lg font-bold text-[var(--is-color-ink-950)]">Card Studio</span>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span aria-live="polite" className="hidden text-xs font-medium text-[var(--is-color-ink-600)] sm:inline">
              {saveState === "saving" ? "Saving…" : saveState === "saved" ? "Saved" : saveState === "error" ? "Save failed" : ""}
            </span>
            <button
              type="button"
              onClick={undo}
              disabled={past.current.length === 0}
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
              className="min-h-9 rounded-[8px] border border-[var(--is-color-paper-300)] px-2.5 font-medium hover:bg-[var(--is-color-paper-100)] disabled:opacity-40"
            >
              ↶
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={future.current.length === 0}
              title="Redo (Ctrl+Shift+Z)"
              aria-label="Redo"
              className="min-h-9 rounded-[8px] border border-[var(--is-color-paper-300)] px-2.5 font-medium hover:bg-[var(--is-color-paper-100)] disabled:opacity-40"
            >
              ↷
            </button>
            <button type="button" disabled={publishing||saveState==="saving"} onClick={saveCloud} className="rounded-[8px] border border-[var(--is-color-paper-300)] px-3 py-1.5 font-semibold hover:bg-[var(--is-color-paper-100)]">
              Save
            </button>
            <button type="button" disabled={publishing||saveState==="saving"} onClick={runHealth} className="rounded-[8px] border border-[var(--is-color-paper-300)] px-3 py-1.5 font-semibold hover:bg-[var(--is-color-paper-100)]">
              Health check
            </button>
            <button
              type="button"
              onClick={publish}
              disabled={publishing||saveState==="saving"}
              className="rounded-[8px] bg-[var(--is-color-terracotta-600)] px-4 py-1.5 font-semibold text-white hover:bg-[var(--is-color-terracotta-500)] disabled:opacity-50"
            >
              {publishing ? "…" : "Publish"}
            </button>
          </div>
        </div>
      </div>

      {conflictDraft && (
        <div
          role="alert"
          className="mx-auto mt-4 flex w-full flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[var(--is-color-semantic-warning)]/40 bg-[#fef3c7] px-4 py-3 text-sm"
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
              className="rounded-[8px] bg-[var(--is-color-terracotta-600)] px-3 py-1.5 text-xs font-semibold text-white"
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
              className="rounded-[8px] border border-[var(--is-color-paper-300)] bg-white px-3 py-1.5 text-xs font-semibold"
            >
              Use cloud version
            </button>
          </div>
        </div>
      )}

      <div className="mx-auto grid w-full gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_480px]">
        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-[var(--is-color-paper-200)] bg-white px-4 py-2.5 text-sm">
            <p className="text-[var(--is-color-ink-700)]">
              <strong className="text-[var(--is-color-ink-950)]">Tip:</strong> Click directly on text in the card preview to edit inline, or use the tabs below.
            </p>
          </div>

          <nav className="flex gap-1.5 overflow-x-auto" aria-label="Editor panels">
            {PANELS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPanel(p.id)}
                aria-current={panel === p.id}
                className={`rounded-full px-4 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors ${
                  panel === p.id
                    ? "bg-[var(--is-color-terracotta-600)] text-white"
                    : "border border-[var(--is-color-paper-300)] bg-white text-[var(--is-color-ink-800)] hover:bg-[var(--is-color-paper-100)]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </nav>

          {picture&&<div className="suite-note">Your cropped picture is ready. Save, check or publish to upload it with this invitation. <button className="underline" onClick={()=>setPicture(undefined)}>Remove picture</button></div>}
          <div className="mt-5 space-y-5" data-panel={panel}>
            {panel === "details" && <DetailsPanel content={content} update={update} />}
            {panel === "schedule" && <SchedulePanel content={content} update={update} />}
            {panel === "venues" && <VenuesPanel content={content} update={update} />}
            {panel === "photos" && !picture && <PhotosPanel content={content} update={update} invitationId={invitationId} />}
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
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex gap-1 rounded-full border border-[var(--is-color-paper-300)] bg-white p-0.5" role="group" aria-label="Preview device">
              {(["mobile", "desktop"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDevice(d)}
                  aria-pressed={device === d}
                  className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${device === d ? "bg-[var(--is-color-terracotta-600)] text-white" : "text-[var(--is-color-ink-700)]"}`}
                >
                  {d}
                </button>
              ))}
            </div>
            {content.languages.length > 1 && (
              <div className="flex gap-1 rounded-full border border-[var(--is-color-paper-300)] bg-white p-0.5" role="group" aria-label="Preview language">
                {(["en", "ta"] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setLang(l)}
                    aria-pressed={lang === l}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${lang === l ? "bg-[var(--is-color-ink-950)] text-white" : "text-[var(--is-color-ink-700)]"}`}
                  >
                    {l === "en" ? "English" : "தமிழ்"}
                  </button>
                ))}
              </div>
            )}
          </div>
          <StoryButton content={content} local={picture} lang={lang}/>
          <GuestPreview localPhoto={picture} page={exportIndex} onPage={setCardPage}
            content={content}
            template={template}
            device={device}
            language={content.languages.includes("ta") && !content.languages.includes("en") ? "ta" : lang}
            editable
            onEditContent={update}
          />
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                const pal =
                  template?.palettes.find((p) => p.id === content.appearance.paletteId) ??
                  template?.palettes[0] ?? { bg: "#ffffff", fg: "#111111", accent: "#0f5132" };
                void exportInvitationImage(content, pal, "png", lang, exportIndex, picture);
              }}
              className="rounded-[8px] border border-[var(--is-color-paper-300)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--is-color-ink-900)] hover:bg-[var(--is-color-paper-100)]"
            >
              Download PNG (Free)
            </button>
            <button
              type="button"
              onClick={() => {
                const pal =
                  template?.palettes.find((p) => p.id === content.appearance.paletteId) ??
                  template?.palettes[0] ?? { bg: "#ffffff", fg: "#111111", accent: "#0f5132" };
                void exportInvitationImage(content, pal, "jpeg", lang, exportIndex, picture);
              }}
              className="rounded-[8px] border border-[var(--is-color-paper-300)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--is-color-ink-900)] hover:bg-[var(--is-color-paper-100)]"
            >
              Download JPG (Free)
            </button>
            <button
              type="button"
              onClick={() => printInvitationPdf(content,lang,exportIndex,picture)}
              className="rounded-[8px] border border-[var(--is-color-paper-300)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--is-color-ink-900)] hover:bg-[var(--is-color-paper-100)]"
            >
              Print / PDF
            </button>
          </div>
          <p className="mt-2 text-center text-xs text-[var(--is-color-ink-600)]">
            Publish once to share the card, 3D video and RSVP together. You can choose which opens first.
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
