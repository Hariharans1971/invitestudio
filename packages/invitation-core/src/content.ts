/**
 * invitation-core: the template-independent content document.
 * Single source of truth shared by editor, template switching,
 * health check and guest rendering (FR-EDIT-002).
 */

export const EVENT_CATEGORIES = [
  "wedding",
  "engagement",
  "birthday",
  "anniversary",
  "housewarming",
  "baby-shower",
  "naming-ceremony",
  "ear-piercing",
  "half-saree",
  "reception",
  "religious",
  "festival",
  "retirement",
  "graduation",
  "college",
  "corporate",
  "inauguration",
  "reunion",
  "conference",
  "sports",
] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export const MAX_CEREMONIES = 6;
export const MAX_PHOTOS = 3;
export const MAX_FAMILY_SIZE = 12;
export const MAX_EVENT_HORIZON_MONTHS = 18;

export type Language = "en" | "ta";

/** A bilingual text value: at least one language must be non-empty (FR-EDIT-006). */
export interface BilingualText {
  en: string;
  ta: string;
}

export interface Ceremony {
  id: string;
  name: BilingualText;
  /** ISO date, yyyy-mm-dd */
  date: string;
  /** 24h HH:MM, India Standard Time */
  startTime: string;
  /** 24h HH:MM IST */
  endTime: string;
  /** For ceremonies crossing midnight (R1 / M1). */
  endsNextDay: boolean;
  venueId: string | null;
}

export interface Venue {
  id: string;
  name: BilingualText;
  address: string;
  mapLink: string;
}

export type PhotoRole = "hero" | "portrait" | "gallery";

export interface PhotoRef {
  id: string;
  role: PhotoRole;
  /** Storage key; rendered via signed URL by the API. */
  storageKey: string;
  widthPx: number;
  heightPx: number;
}

export interface Appearance {
  templateId: string;
  /** Key into the template's curated palette options (FR-EDIT-005). */
  paletteId: string;
  /** Key into the template's curated typography pairs. */
  typographyId: string;
  /** Key into the template's curated opening animations. */
  animationId: string;
}

/** The content document. Templates are renderers over this structure (FR-SWITCH-001). */
export interface InvitationContent {
  schemaVersion: 1;
  title: string;
  category: EventCategory;
  /** Host/family names being celebrated. */
  names: BilingualText;
  /** Hosts (parents/family) lines, up to 6 (F-FAMILY). */
  familyLines: BilingualText[];
  /** Optional guest wishes section. */
  wishesEnabled: boolean;
  ceremonies: Ceremony[];
  venues: Venue[];
  photos: PhotoRef[];
  appearance: Appearance;
  /** Languages the guest may view (FR-GST-002). */
  languages: Language[];
  /** Optional password gate (R2 / FR-PUB-013): 8-64 chars. */
  passwordHash: string | null;
  /** RSVP deadline override; default = final ceremony end (Q3 / R4). */
  rsvpDeadline: string | null;
}

export function emptyContent(category: EventCategory, templateId: string): InvitationContent {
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

/** Normalize text per G1/G2/G3: trim, collapse duplicate internal spaces. */
export function normalizeText(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

export function isBlank(value: string): boolean {
  return normalizeText(value).length === 0;
}

export function hasContent(text: BilingualText, languages: Language[]): boolean {
  return languages.some((lang) => !isBlank(text[lang]));
}
