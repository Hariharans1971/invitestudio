"use client";

import {invitationUrl,shareLink} from "@/lib/invite-link";
import {Story} from "@/components/Story";
import {folios} from "@/lib/folio";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { pickTextColor } from "@/lib/contrast";
import { enrichTemplatePalettes } from "@/lib/palettes";
import { api, type GuestInvitation } from "@/lib/api";
import { TripPlan } from "@/components/TripPlan";
import {LetterModal} from "@/components/unbox/Letter";
import {ScrollEntranceDoors} from "@/components/marketing/ScrollEntranceDoors";
import { GreetingCard, bestContrastOn } from "@/components/card/GreetingCard";
import { InvitationEnvelope } from "@/components/card/InvitationEnvelope";
import { LiveCountdown } from "@/components/card/LiveCountdown";
import { CalendarActions } from "@/components/card/CalendarActions";

/**
 * Guest invitation — lightweight, accessible, mobile-first (NFR-PERF-001).
 * Pure CSS + SVG greeting card & sealed envelope opening; no Three.js or GSAP.
 * Includes optional Elder Mode (larger text, high contrast, voice playback) & Guestbook wishes.
 */
export function GuestInvitationClient() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [data, setData] = useState<GuestInvitation | null>(null);
  const [wishes, setWishes] = useState<Array<{ name: string; message: string; submittedAt: string }>>([]);
  const [status, setStatus] = useState<"loading" | "ok" | "password" | "inactive" | "notfound">("loading");
  const [password, setPassword] = useState("");
  const [pwError, setPwError] = useState<string | null>(null);
  const [lang, setLang] = useState<"en" | "ta">("en");
  const [letter,setLetter]=useState(false);
  const [palace,setPalace]=useState<"palace"|"dusk"|null>(null);
  const [opened, setOpened] = useState(false);
  const [watch,setWatch]=useState(false);
  const [origin,setOrigin]=useState("");
  const [notice,setNotice]=useState("");
  const [justOpened, setJustOpened] = useState(false);
  const [textFirst, setTextFirst] = useState(false);
  const [elderMode, setElderMode] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const view=new URLSearchParams(window.location.search).get("view");
    setOrigin(window.location.origin);
    if(reduced||view==="card"||view==="video"||view==="palace"||view==="dusk"||view==="envelope")setOpened(true);
    if(view==="envelope"&&!reduced)setLetter(true);
    if((view==="palace"||view==="dusk")&&!reduced)setPalace(view);
    if(view==="video"&&!reduced)setWatch(true);
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const load = async (pw?: string) => {
    try {
      const res = await api.guestInvitation(slug, pw);
      setData(res.invitation);
      setStatus("ok");
      setPwError(null);
      if (res.invitation.content.languages.includes("ta")) setLang("ta");
      if (res.invitation.content.wishesEnabled) {
        api
          .guestWishes(slug, pw)
          .then((w) => setWishes(w.wishes))
          .catch(() => {});
      }
    } catch (err) {
      const errStatus = err && typeof err === "object" && "status" in err ? (err as { status: number }).status : 0;
      if (errStatus === 401) {
        if (pw) setPwError("Incorrect password — please check with the host.");
        setStatus("password");
      } else if (errStatus === 410) setStatus("inactive");
      else setStatus("notfound");
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const content = data?.content;
  const template = data?.template ? enrichTemplatePalettes(data.template) : undefined;
  const palette = useMemo(
    () => template?.palettes.find((p) => p.id === content?.appearance.paletteId) ?? template?.palettes[0],
    [template, content],
  );

  function toggleVoicePlayback() {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || !content) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const nameStr = lang === "ta" ? content.names.ta || content.names.en : content.names.en || content.names.ta;
    const cerStr = content.ceremonies
      .map((c) => {
        const cName = lang === "ta" ? c.name.ta || c.name.en : c.name.en || c.name.ta;
        return `${cName} on ${c.date} at ${c.startTime}`;
      })
      .join(". ");
    const utterance = new SpeechSynthesisUtterance(`${nameStr || content.title}. ${cerStr}`);
    utterance.lang = lang === "ta" ? "ta-IN" : "en-IN";
    utterance.rate = 0.9;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--is-color-paper-100)]">
        <div
          className="h-9 w-9 animate-spin rounded-full border-2 border-[var(--is-color-maroon-800)] border-t-transparent"
          aria-label="Loading invitation"
        />
      </div>
    );
  }

  if (status === "password") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--is-color-paper-100)] px-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void load(password);
          }}
          className="auth-paper w-full max-w-sm"
        >
          <p className="eyebrow">Private invitation</p>
          <h1 className="font-display mt-2 text-2xl">This invitation is protected</h1>
          <p className="mt-1.5 text-sm text-[var(--is-color-ink-600)]">Enter the password your host shared.</p>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-label="Invitation password"
            className="mt-4 min-h-11 w-full rounded-[8px] border border-[var(--is-color-ink-800)]/25 bg-white px-3"
            autoFocus
          />
          {pwError && <p className="mt-2 text-sm text-[var(--is-color-semantic-danger)]">{pwError}</p>}
          <button className="mt-4 min-h-11 w-full rounded-[8px] bg-[var(--is-color-terracotta-600)] font-medium text-white hover:bg-[var(--is-color-terracotta-500)]">
            Open invitation
          </button>
        </form>
      </div>
    );
  }

  if (status === "inactive" || status === "notfound") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--is-color-paper-50)] px-5 text-center">
        <p className="font-display text-2xl">
          Invite<span className="text-[var(--is-color-terracotta-600)]">Studio</span>
        </p>
        <h1 className="font-display mt-4 text-3xl">
          {status === "inactive" ? "This invitation is no longer active" : "Invitation not found"}
        </h1>
        <p className="mt-2 max-w-sm text-sm text-[var(--is-color-ink-600)]">
          {status === "inactive"
            ? "The host may have unpublished it, or the event has ended. If you believe this is a mistake, contact the host."
            : "Check the link, or ask your host to share it again."}
        </p>
      </div>
    );
  }

  if (!data || !content) return null;

  const highContrast = textFirst || elderMode;
  const bg = highContrast ? "#ffffff" : (palette?.bg ?? "#0f3d2e");
  const fg = highContrast ? "#111111" : (palette?.fg ?? "#ffffff");
  const accent = highContrast ? "#0f5132" : (palette?.accent ?? "#e5c158");
  const onAccent = highContrast ? "#ffffff" : bestContrastOn(accent, bg, fg);
  const controlBg = "#ffffff";
  const controlFg = "#111111";

  const ceremonies = [...content.ceremonies].sort((a, b) =>
    `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`),
  );
  const bilingual = content.languages.length > 1;
  const direct=content.appearance.animationId==="simple";
  const videoLink=origin?invitationUrl(slug,"video",origin):"";
  const cardLink=origin?invitationUrl(slug,"card",origin):"";
  const illustrated=folios.includes(content.appearance.templateId);
  const outerBackdrop = highContrast
    ? "#ffffff"
    : "#f5f4f6";

  const speechAvailable = typeof window !== "undefined" && "speechSynthesis" in window;

  const invitation=(
    <div
      className={`min-h-screen overflow-x-clip transition-colors duration-300 ${elderMode ? "text-lg leading-relaxed" : ""}`}
      style={{ background: outerBackdrop, color: controlFg }}
    >
      {letter&&<LetterModal guest content={content} lang={lang} close={()=>setLetter(false)}/>}
      <div className="mx-auto flex max-w-[1000px] flex-wrap items-center justify-between gap-2 px-5 pt-5">
        {bilingual ? (
          <div
            className="flex gap-1 rounded-full border border-slate-300 p-0.5 text-xs shadow-xs"
            style={{ background: controlBg }}
          >
            {content.languages.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`rounded-full px-3 py-1 transition-colors ${lang === l ? "font-semibold" : ""}`}
                style={lang === l ? { background: "#0f5132", color: "#ffffff" } : { color: controlFg }}
              >
                {l === "en" ? "English" : "தமிழ்"}
              </button>
            ))}
          </div>
        ) : (
          <span className="text-xs font-semibold tracking-wider text-slate-600 uppercase">
            Digital Invitation
          </span>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {opened && !highContrast && !direct && !illustrated && (
            <button
              type="button"
              onClick={() => setOpened(false)}
              className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-900 shadow-xs hover:bg-slate-50"
            >
              Seal card
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              const next = !elderMode;
              setElderMode(next);
              if (next) setOpened(true);
            }}
            aria-pressed={elderMode}
            className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-900 shadow-xs hover:bg-slate-50"
          >
            {elderMode ? "Standard view" : "Elder view"}
          </button>
          <button
            type="button"
            onClick={() => setTextFirst((v) => !v)}
            aria-pressed={textFirst}
            className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-900 shadow-xs hover:bg-slate-50"
          >
            {textFirst ? "Show design" : "Simple text"}
          </button>
          {speechAvailable && (
            <button
              type="button"
              onClick={toggleVoicePlayback}
              aria-pressed={speaking}
              className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-900 shadow-xs hover:bg-slate-50"
            >
              {speaking ? "Stop audio" : "Listen"}
            </button>
          )}
        </div>
      </div>

      {!opened && !highContrast && !direct ? (
        illustrated?<Story guest shareUrl={videoLink} content={content} lang={lang} close={()=>setOpened(true)}/>:
        <InvitationEnvelope
          content={content}
          template={template ?? null}
          language={lang}
          onOpen={() => {
            setJustOpened(true);
            setOpened(true);
          }}
        />
      ) : (
        <main className={`suite-guest mx-auto px-4 py-6 sm:px-5 sm:py-8 ${elderMode ? "space-y-6" : ""}`}>
          <div>
          <div className="invite-actions guest-formats">
            <button className="invite-primary" onClick={()=>setWatch(true)}>▶ Watch 3D video</button>
            <button onClick={()=>void shareLink(cardLink,content.names.en||"Invitation").then(setNotice)}>Share card link</button>
            {notice&&<span role="status">{notice}</span>}
          </div>
          {watch&&<Story guest auto shareUrl={videoLink} content={content} lang={lang} close={()=>{setWatch(false);if(new URLSearchParams(window.location.search).get("view")==="video")window.history.replaceState(window.history.state,"",window.location.pathname+"?view=card")}}/>}
          <GreetingCard
            content={content}
            template={template ?? null}
            language={lang}
            textFirst={highContrast}
            animateReveal={!highContrast}
            showGate={justOpened && !highContrast}
            headingTag="h1"
            rsvpHref={`/i/${slug}/rsvp`}
            countdownNode={
              ceremonies[0] ? (
                <LiveCountdown
                  targetIso={`${ceremonies[0].date}T${ceremonies[0].startTime || "00:00"}:00+05:30`}
                  accent={highContrast ? fg : pickTextColor(bg, accent, fg)}
                  fg={fg}
                  language={lang}
                />
              ) : null
            }
          />

          </div><div><TripPlan content={content} lang={lang} scope={String(Array.from(slug).reduce((v,ch)=>Math.imul(v^ch.charCodeAt(0),16777619),2166136261)>>>0)}/>
          {/* Compact Guest Utility Bar below the card (Maps + Calendar Sync without stretching the card) */}
          {ceremonies.length > 0 && (
            <section
              className="mx-auto mt-5 max-w-full rounded-[14px] border border-slate-200 bg-white p-4 shadow-sm"
              aria-label="Directions and calendar sync"
            >
              <details><summary className="cursor-pointer font-bold">Maps and individual calendars</summary>
              <div className="mt-2.5 space-y-2.5">
                {ceremonies.map((cer) => {
                  const venue = content.venues.find((v) => v.id === cer.venueId);
                  const cerName = (lang === "ta" ? cer.name.ta || cer.name.en : cer.name.en || cer.name.ta) || "Event";
                  const locationStr = venue
                    ? `${lang === "ta" ? venue.name.ta || venue.name.en : venue.name.en || venue.name.ta}${venue.address ? `, ${venue.address}` : ""}`
                    : "";
                  const invTitle = (lang === "ta" ? content.names.ta || content.names.en : content.names.en || content.names.ta) || content.title || "Event";
                  return (
                    <div key={cer.id} className="rounded-[10px] border border-slate-200 bg-slate-50 px-3 py-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="break-words text-xs font-semibold text-slate-900">{cerName}</span>
                        {venue?.mapLink && /^https?:\/\//i.test(venue.mapLink) && (
                          <a
                            href={venue.mapLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="shrink-0 rounded-full bg-[#0f5132] px-2.5 py-0.5 text-[11px] font-semibold text-white hover:bg-[#0b3d26]"
                          >
                            Open Map ↗
                          </a>
                        )}
                      </div>
                      <p className="py-1 text-sm">{cer.date} - {cer.startTime} {cer.endTime && "to "+cer.endTime}</p><p className="break-words">{locationStr}</p>
                      <CalendarActions
                        title={invTitle}
                        ceremonyName={cerName}
                        date={cer.date}
                        startTime={cer.startTime}
                        endTime={cer.endTime}
                        endsNextDay={cer.endsNextDay}
                        location={locationStr}
                        accent="#0f5132"
                        fg="#111111"
                        language={lang}
                      />
                    </div>
                  );
                })}
              </div></details>
            </section>
          )}

          {/* Digital Guestbook / Wishes */}
          {content.wishesEnabled && wishes.length > 0 && (
            <section
              className="mx-auto mt-5 max-w-full rounded-[14px] border border-slate-200 bg-white p-4 shadow-sm"
              aria-label="Guest wishes"
            >
              <h2 className="font-display text-lg font-bold text-slate-900">Warm wishes</h2>
              <ul className="mt-2.5 space-y-2">
                {wishes.slice(0, 8).map((w, idx) => (
                  <li
                    key={idx}
                    className="rounded-[10px] border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800"
                  >
                    <p>“{w.message}”</p>
                    <p className="mt-1 text-xs font-medium text-slate-600">- {w.name}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
          </div>
        </main>
      )}
    </div>
  );
  return palace?<ScrollEntranceDoors night={palace==="dusk"} guest={content.names[lang]||content.names.en||content.names.ta||""} ta={lang==="ta"}>{invitation}</ScrollEntranceDoors>:invitation;
}
