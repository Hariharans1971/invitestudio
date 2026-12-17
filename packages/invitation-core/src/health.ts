/**
 * Deterministic Invitation Health Check rules (Phase 03B §5, HC-01..HC-17).
 * Severities: blocking | warning | suggestion. Publishing requires zero blocking (FR-HC-013).
 * All rules are deterministic; no AI/heuristics (FR-HC-014 honesty note is UI-level).
 */
import type { InvitationContent, Language } from "./content";
import { isBlank, MAX_CEREMONIES, MAX_PHOTOS, normalizeText } from "./content";

export type Severity = "blocking" | "warning" | "suggestion";

export interface HealthIssue {
  ruleId: string;
  severity: Severity;
  message: string;
  /** Field path the UI can deep-link to (FR-HC-011). */
  fieldPath: string;
}

export interface HealthReport {
  issues: HealthIssue[];
  blockingCount: number;
  warningCount: number;
  suggestionCount: number;
  publishEligible: boolean;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function minutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return (h as number) * 60 + (m as number);
}

export function runHealthCheck(
  content: InvitationContent,
  opts: { todayIso: string; nowIso?: string },
): HealthReport {
  const issues: HealthIssue[] = [];
  const add = (ruleId: string, severity: Severity, message: string, fieldPath: string) =>
    issues.push({ ruleId, severity, message, fieldPath });

  const langs: Language[] = content.languages.length ? content.languages : ["en"];

  // HC-01 names
  if (!langs.some((l) => !isBlank(content.names[l]))) {
    add("HC-01", "blocking", "Add the names being celebrated", "names");
  }
  // HC-02 title
  if (isBlank(content.title)) {
    add("HC-02", "blocking", "Add a short title (3-100 characters)", "title");
  } else if (normalizeText(content.title).length < 3) {
    add("HC-02", "blocking", "Add a short title (3-100 characters)", "title");
  }
  // HC-16 at least one ceremony
  if (content.ceremonies.length === 0) {
    add("HC-16", "blocking", "Add at least one ceremony", "ceremonies");
  }
  if (content.ceremonies.length > MAX_CEREMONIES) {
    add("HC-16", "blocking", `A maximum of ${MAX_CEREMONIES} ceremonies is allowed`, "ceremonies");
  }

  content.ceremonies.forEach((cer, i) => {
    const base = `ceremonies[${i}]`;
    if (!langs.some((l) => !isBlank(cer.name[l]))) {
      add("HC-01", "blocking", "Name this ceremony (e.g., Muhurtham)", `${base}.name`);
    }
    if (!DATE_RE.test(cer.date)) {
      add("HC-03", "blocking", "This ceremony is missing a date", `${base}.date`);
    } else if (cer.date < opts.todayIso) {
      add("HC-05", "blocking", "Ceremony date is in the past", `${base}.date`);
    } else {
      const daysAhead = (new Date(`${cer.date}T00:00:00Z`).getTime() - new Date(`${opts.todayIso}T00:00:00Z`).getTime()) / 86_400_000;
      if (daysAhead > 548) {
        add("HC-17", "warning", "Ceremony date is more than 18 months ahead", `${base}.date`);
      }
    }
    if (!TIME_RE.test(cer.startTime) || !TIME_RE.test(cer.endTime)) {
      add("HC-03", "blocking", "This ceremony is missing a start or end time", `${base}.startTime`);
    } else if (
      !cer.endsNextDay &&
      minutes(cer.endTime) <= minutes(cer.startTime)
    ) {
      add("HC-06", "blocking", "End time must be after start time, or mark 'Ends next day'", `${base}.endTime`);
    }
    // HC-04 venue
    if (!cer.venueId) {
      add("HC-04", "blocking", "This ceremony has no venue", `${base}.venueId`);
    } else {
      const venue = content.venues.find((v) => v.id === cer.venueId);
      if (!venue) {
        add("HC-04", "blocking", "This ceremony references a missing venue", `${base}.venueId`);
      } else {
        if (!langs.some((l) => !isBlank(venue.name[l]))) {
          add("HC-04", "blocking", "Venue name is missing", `venues.find(id=${venue.id}).name`);
        }
        if (isBlank(venue.address)) {
          add("HC-04", "blocking", "Venue address is missing", `venues.find(id=${venue.id}).address`);
        }
        // HC-08 map link
        if (isBlank(venue.mapLink)) {
          add("HC-08", "warning", "Add a Google Maps link for this venue", `venues.find(id=${venue.id}).mapLink`);
        } else if (!/^https?:\/\//i.test(venue.mapLink.trim())) {
          add("HC-08", "warning", "Map link should start with https://", `venues.find(id=${venue.id}).mapLink`);
        }
      }
    }
  });

  // HC-07 overlapping ceremonies (informational warning; overlaps may be intentional)
  const dayMinutes = (date: string, time: string): number => {
    const d = new Date(date + "T00:00:00Z");
    return Math.round(d.getTime() / 60000) + minutes(time);
  };
  const sorted = [...content.ceremonies]
    .filter((c) => DATE_RE.test(c.date) && TIME_RE.test(c.startTime) && TIME_RE.test(c.endTime))
    .sort((a, b) => dayMinutes(a.date, a.startTime) - dayMinutes(b.date, b.startTime));
  for (let i = 0; i + 1 < sorted.length; i++) {
    const a = sorted[i] as (typeof sorted)[number];
    const b = sorted[i + 1] as (typeof sorted)[number];
    const aStart = dayMinutes(a.date, a.startTime);
    const aEnd = dayMinutes(a.date, a.endTime) + (a.endsNextDay ? 24 * 60 : 0);
    const bStart = dayMinutes(b.date, b.startTime);
    if (bStart < aEnd) {
      const nameA = normalizeText(a.name.en) || normalizeText(a.name.ta) || "Ceremony";
      const nameB = normalizeText(b.name.en) || normalizeText(b.name.ta) || "Ceremony";
      add("HC-07", "warning", `${nameA} overlaps ${nameB}`, `ceremonies[${i}]`);
    }
  }

  // HC-09 bilingual whitespace-only fields in chosen languages
  const checkBilingual = (text: { en: string; ta: string }, path: string) => {
    for (const lang of langs) {
      if (content.languages.length > 1 && isBlank(text[lang]) && !isBlank(text[lang === "en" ? "ta" : "en"])) {
        add("HC-09", "warning", `${lang === "en" ? "English" : "Tamil"} text is empty at ${path}`, path);
      }
    }
  };
  checkBilingual(content.names, "names");
  content.ceremonies.forEach((c, i) => checkBilingual(c.name, `ceremonies[${i}].name`));
  content.venues.forEach((v) => checkBilingual(v.name, `venues.find(id=${v.id}).name`));

  // HC-10 long-text overflow suggestion
  if (
    normalizeText(content.names.en).length > 64 ||
    normalizeText(content.names.ta).length > 64
  ) {
    add("HC-10", "suggestion", "Long names may wrap across multiple lines on 320px phones", "names");
  }

  // HC-12/HC-13 photos
  if (content.photos.length > MAX_PHOTOS) {
    add("HC-12", "blocking", `A maximum of ${MAX_PHOTOS} photographs is allowed`, "photos");
  }
  content.photos.forEach((p, i) => {
    if (p.widthPx > 0 && (p.widthPx * p.heightPx > 40_000_000 || p.widthPx > 8000)) {
      add("HC-13", "warning", "Photo is very large; it may load slowly on mobile", `photos[${i}]`);
    }
  });

  // HC-14 empty visible sections
  if (content.wishesEnabled && content.ceremonies.length === 0) {
    add("HC-14", "suggestion", "'Wishes' section is empty", "wishesEnabled");
  }

  const blockingCount = issues.filter((i) => i.severity === "blocking").length;
  const warningCount = issues.filter((i) => i.severity === "warning").length;
  const suggestionCount = issues.filter((i) => i.severity === "suggestion").length;
  return {
    issues,
    blockingCount,
    warningCount,
    suggestionCount,
    publishEligible: blockingCount === 0,
  };
}

