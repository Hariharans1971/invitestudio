"use client";

import type { InvitationContent } from "@/lib/api";

/**
 * Client-side PNG/JPG invitation card export using Canvas 2D.
 * Renders clean Canva-style proportions with loaded webfonts and triggers download.
 */
export async function exportInvitationImage(
  content: InvitationContent,
  palette: { bg: string; fg: string; accent: string },
  format: "png" | "jpeg" = "png",
  language: "en" | "ta" = "en",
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

  const bg = palette.bg || "#ffffff";
  const fg = palette.fg || "#0f172a";
  const accent = palette.accent || "#4f46e5";

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Clean architectural border
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, width - 96, height - 96);

  ctx.textAlign = "center";
  ctx.fillStyle = accent;
  ctx.font = "700 26px Inter, 'Noto Sans Tamil', sans-serif";
  ctx.fillText(content.category.replace("-", " ").toUpperCase(), width / 2, 175);

  ctx.fillStyle = fg;
  ctx.font = "700 66px 'Plus Jakarta Sans', Inter, 'Noto Sans Tamil', sans-serif";
  const primaryNames =
    (language === "ta" ? content.names.ta || content.names.en : content.names.en || content.names.ta) ||
    content.title ||
    "You're Invited";
  ctx.fillText(primaryNames.slice(0, 32), width / 2, 310);

  let y = 410;
  if (content.familyLines.length > 0) {
    ctx.fillStyle = fg;
    ctx.font = "400 28px Inter, 'Noto Sans Tamil', sans-serif";
    for (const line of content.familyLines.slice(0, 2)) {
      const txt = language === "ta" ? line.ta || line.en : line.en || line.ta;
      if (txt) {
        ctx.fillText(txt.slice(0, 56), width / 2, y);
        y += 44;
      }
    }
    y += 32;
  }

  // Divider
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 140, y);
  ctx.lineTo(width / 2 + 140, y);
  ctx.stroke();
  y += 72;

  for (const cer of content.ceremonies.slice(0, 3)) {
    const venue = content.venues.find((v) => v.id === cer.venueId);
    const cerName = (language === "ta" ? cer.name.ta || cer.name.en : cer.name.en || cer.name.ta) || "Event";
    ctx.fillStyle = accent;
    ctx.font = "700 34px 'Plus Jakarta Sans', Inter, 'Noto Sans Tamil', sans-serif";
    ctx.fillText(cerName.slice(0, 40), width / 2, y);
    y += 44;

    ctx.fillStyle = fg;
    ctx.font = "500 26px Inter, sans-serif";
    ctx.fillText(`${cer.date} - ${cer.startTime}${cer.endTime ? ` to ${cer.endTime}` : ""}`, width / 2, y);
    y += 38;

    if (venue) {
      const vText =
        (language === "ta" ? venue.name.ta || venue.name.en : venue.name.en || venue.name.ta) ||
        venue.address;
      if (vText) {
        ctx.font = "400 24px Inter, 'Noto Sans Tamil', sans-serif";
        ctx.fillText(vText.slice(0, 52), width / 2, y);
        y += 38;
      }
    }
    y += 36;
  }

  ctx.fillStyle = accent;
  ctx.font = "600 22px Inter, sans-serif";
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
