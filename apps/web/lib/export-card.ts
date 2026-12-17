"use client";

import type { InvitationContent } from "@/lib/api";

/**
 * Client-side PNG/JPG invitation card export using Canvas 2D (Phase 13).
 * Renders Tamil and English text with loaded webfonts and triggers download.
 */
export async function exportInvitationImage(
  content: InvitationContent,
  palette: { bg: string; fg: string; accent: string },
  format: "png" | "jpeg" = "png",
): Promise<void> {
  if (typeof document === "undefined") return;
  await document.fonts?.ready;

  const width = 1080;
  const height = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.fillStyle = palette.bg || "#fdfbf6";
  ctx.fillRect(0, 0, width, height);

  // Ornamental border
  ctx.strokeStyle = palette.accent || "#c99a3c";
  ctx.lineWidth = 4;
  ctx.strokeRect(44, 44, width - 88, height - 88);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(60, 60, width - 120, height - 120);

  ctx.textAlign = "center";
  ctx.fillStyle = palette.accent || "#5c1a20";
  ctx.font = "600 26px Inter, 'Noto Sans Tamil', sans-serif";
  ctx.fillText(content.category.replace("-", " ").toUpperCase(), width / 2, 160);

  ctx.fillStyle = palette.fg || "#1f1a14";
  ctx.font = "600 60px Fraunces, Georgia, serif";
  const primaryNames = content.names.en || content.title || "You're Invited";
  ctx.fillText(primaryNames.slice(0, 34), width / 2, 290);

  if (content.names.ta) {
    ctx.font = "500 40px 'Noto Sans Tamil', sans-serif";
    ctx.fillStyle = palette.accent || "#5c1a20";
    ctx.fillText(content.names.ta.slice(0, 38), width / 2, 370);
  }

  let y = 460;
  if (content.familyLines.length > 0) {
    ctx.fillStyle = palette.fg || "#1f1a14";
    ctx.font = "400 26px Inter, 'Noto Sans Tamil', sans-serif";
    for (const line of content.familyLines.slice(0, 3)) {
      const txt = line.en || line.ta;
      if (txt) {
        ctx.fillText(txt.slice(0, 56), width / 2, y);
        y += 42;
      }
    }
    y += 30;
  }

  // Ceremonies
  for (const cer of content.ceremonies.slice(0, 4)) {
    const venue = content.venues.find((v) => v.id === cer.venueId);
    const cerName = cer.name.en || cer.name.ta || "Ceremony";
    ctx.fillStyle = palette.accent || "#5c1a20";
    ctx.font = "600 32px Fraunces, 'Noto Sans Tamil', serif";
    ctx.fillText(cerName.slice(0, 40), width / 2, y);
    y += 42;

    ctx.fillStyle = palette.fg || "#1f1a14";
    ctx.font = "400 24px Inter, sans-serif";
    ctx.fillText(`${cer.date} · ${cer.startTime}${cer.endTime ? ` – ${cer.endTime}` : ""}`, width / 2, y);
    y += 34;

    if (venue) {
      const vText = venue.name.en || venue.name.ta || venue.address;
      if (vText) {
        ctx.font = "400 22px Inter, 'Noto Sans Tamil', sans-serif";
        ctx.fillText(vText.slice(0, 52), width / 2, y);
        y += 34;
      }
    }
    y += 28;
  }

  ctx.fillStyle = palette.accent || "#5c1a20";
  ctx.font = "500 22px Inter, sans-serif";
  ctx.fillText("Created with InviteStudio", width / 2, height - 105);

  const mime = format === "jpeg" ? "image/jpeg" : "image/png";
  const url = canvas.toDataURL(mime, 0.94);
  const a = document.createElement("a");
  a.href = url;
  a.download = `invitestudio-card.${format === "jpeg" ? "jpg" : "png"}`;
  a.click();
}

export function printInvitationPdf(): void {
  if (typeof window !== "undefined") {
    window.print();
  }
}
