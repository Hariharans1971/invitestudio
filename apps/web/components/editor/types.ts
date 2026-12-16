import type { InvitationContent, TemplateSummary } from "@/lib/api";

export type PanelId = "details" | "schedule" | "venues" | "photos" | "appearance";

export interface EditorState {
  invitationId: string | null;
  content: InvitationContent;
  template: TemplateSummary | null;
  templates: TemplateSummary[];
  dirty: boolean;
  saving: "idle" | "saving" | "saved" | "error";
}

export function emptyContent(category: string, templateId: string): InvitationContent {
  return {
    schemaVersion: 1,
    title: "",
    category,
    names: { en: "", ta: "" },
    familyLines: [],
    wishesEnabled: true,
    ceremonies: [],
    venues: [],
    photos: [],
    appearance: { templateId, paletteId: "default", typographyId: "default", animationId: "default" },
    languages: ["en", "ta"],
    passwordHash: null,
    rsvpDeadline: null,
  };
}

export function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;
}
