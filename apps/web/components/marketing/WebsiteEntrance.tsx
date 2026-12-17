"use client";

import { useEffect, useState } from "react";
import { Kolam } from "./Kolam";
import { WaxSeal } from "@/components/card/CardOrnament";
import { FloatingPetals } from "@/components/card/CardAtmosphere";

type Phase = "idle" | "sealed" | "opening" | "done";

/**
 * In-memory flag (per JS page load) so client-side navigation back to `/`
 * doesn't re-close the doors, while refreshing or opening `http://localhost:3000`
 * always greets the visitor with the sealed palace doors.
 */
let enteredOnPageLoad = false;

/**
 * Grand ceremonial twin-door entrance when entering InviteStudio.
 * - Stays sealed until the visitor explicitly clicks the center seal / button.
 * - Client-only after mount so no-JS & SSR content are never obscured.
 * - Automatically skipped on initial load under `prefers-reduced-motion: reduce`,
 *   or can be opened manually via the header/footer replay button.
 */
export function WebsiteEntrance() {
  const [phase, setPhase] = useState<Phase>("idle");

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || enteredOnPageLoad) {
      setPhase("done");
    } else {
      setPhase("sealed");
    }

    const onReplay = () => {
      enteredOnPageLoad = false;
      setPhase("sealed");
    };
    window.addEventListener("invitestudio:replay-entrance", onReplay);
    return () => window.removeEventListener("invitestudio:replay-entrance", onReplay);
  }, []);

  // Unmount cleanly after the 3D doors finish swinging open slowly (4.2s)
  useEffect(() => {
    if (phase !== "opening") return;
    enteredOnPageLoad = true;
    const t = window.setTimeout(() => {
      setPhase("done");
    }, 4250);
    return () => window.clearTimeout(t);
  }, [phase]);

  if (phase === "idle" || phase === "done") return null;

  const isOpening = phase === "opening";

  function openFromCenter() {
    if (isOpening) return;
    setPhase("opening");
  }

  return (
    <div
      className={`is-entrance-stage fixed inset-0 z-50 flex overflow-hidden ${
        isOpening ? "is-entrance-opening pointer-events-none" : ""
      }`}
      role={isOpening ? undefined : "dialog"}
      aria-modal={isOpening ? undefined : true}
      aria-label={isOpening ? undefined : "Welcome to InviteStudio"}
    >
      {/* Left ornate palace door */}
      <div
        className="is-entrance-door-left relative h-full w-1/2 overflow-hidden border-r border-[#c99a3c]/55"
        style={{
          background:
            "radial-gradient(circle at 100% 50%, #6d2027 0%, #52161b 55%, #3a0d12 100%)",
          boxShadow: "inset -18px 0 40px rgba(0,0,0,0.38)",
        }}
        aria-hidden="true"
      >
        {/* Subtle carved temple silhouette relief */}
        <img
          src="/images/temple-gopuram.jpg"
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15 mix-blend-luminosity"
        />
        <div className="is-card-grain pointer-events-none absolute inset-0 opacity-45" />
        <div className="pointer-events-none absolute inset-4 rounded-tl-[160px] border border-[#c99a3c]/45 sm:inset-8" />
        <div className="pointer-events-none absolute inset-6 rounded-tl-[148px] border border-[#c99a3c]/25 sm:inset-11" />
        <div className="pointer-events-none absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/2 text-[#ddb55f]/30">
          <Kolam className="h-[340px] w-[340px] sm:h-[460px] sm:w-[460px]" />
        </div>
      </div>

      {/* Right ornate palace door */}
      <div
        className="is-entrance-door-right relative h-full w-1/2 overflow-hidden border-l border-[#c99a3c]/55"
        style={{
          background:
            "radial-gradient(circle at 0% 50%, #6d2027 0%, #52161b 55%, #3a0d12 100%)",
          boxShadow: "inset 18px 0 40px rgba(0,0,0,0.38)",
        }}
        aria-hidden="true"
      >
        <img
          src="/images/temple-lamps.jpg"
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15 mix-blend-luminosity"
        />
        <div className="is-card-grain pointer-events-none absolute inset-0 opacity-45" />
        <div className="pointer-events-none absolute inset-4 rounded-tr-[160px] border border-[#c99a3c]/45 sm:inset-8" />
        <div className="pointer-events-none absolute inset-6 rounded-tr-[148px] border border-[#c99a3c]/25 sm:inset-11" />
        <div className="pointer-events-none absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 text-[#ddb55f]/30">
          <Kolam className="h-[340px] w-[340px] sm:h-[460px] sm:w-[460px]" />
        </div>
      </div>

      {/* Golden seam light beam when doors part */}
      <div
        className="is-entrance-seam pointer-events-none absolute inset-y-0 left-1/2 w-2 -translate-x-1/2 opacity-25"
        style={{
          background:
            "linear-gradient(180deg, transparent, #fff3cc 35%, #ddb55f 50%, #fff3cc 65%, transparent)",
          boxShadow: "0 0 45px 14px rgba(221, 181, 95, 0.55)",
        }}
        aria-hidden="true"
      />

      {/* Drifting golden petals */}
      <FloatingPetals color="#ddb55f" secondary="#fdfbf6" density="normal" />

      {/* Center seal & enter button — ONLY clicking this center opens the doors */}
      <div className="is-entrance-centerpiece absolute top-1/2 left-1/2 z-20 flex w-full max-w-md -translate-x-1/2 -translate-y-1/2 flex-col items-center px-6 text-center">
        <button
          type="button"
          onClick={openFromCenter}
          className="group flex cursor-pointer flex-col items-center rounded-[28px] px-6 py-6 focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#ddb55f]"
        >
          <WaxSeal label="IS" bg="#c99a3c" fg="#2e0a0e" size="lg" />
          <p
            lang="ta"
            className="font-tamil mt-6 text-xs tracking-[0.12em] text-[#fdfbf6]"
          >
            அன்புடன் வரவேற்கிறோம் · INVITESTUDIO
          </p>
          <p className="font-display mt-2 text-3xl text-[#fdfbf6] sm:text-4xl">
            You’re invited inside.
          </p>
          <span className="is-foil-shine relative mt-6 inline-flex items-center gap-2 overflow-hidden rounded-full border border-[#ddb55f]/75 bg-[#2e0a0e]/85 px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-[#fdfbf6] uppercase shadow-lg transition-transform duration-300 group-hover:scale-105">
            <span>Open the doors</span>
            <span aria-hidden="true">↗</span>
          </span>
          <span className="mt-3 text-[11px] tracking-wide text-[#f8f3e9]/80">
            Click center seal to enter
          </span>
        </button>
      </div>
    </div>
  );
}
