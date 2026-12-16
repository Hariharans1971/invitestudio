/**
 * Family RSVP headcount calculation (Phase 03B §7).
 * One submission = one individual or family record.
 * Per-ceremony attendance is expressed as a count of attendees (0..attendeeCount),
 * e.g. a 4-member family attending 4 / 3 / 2 across three ceremonies.
 */
import { MAX_FAMILY_SIZE } from "./content";

export interface RsvpCeremonyAttendance {
  ceremonyId: string;
  /** Number of people from this submission attending this ceremony (0 = not attending). */
  count: number;
}

export interface RsvpSubmissionInput {
  mode: "individual" | "family";
  representativeName: string;
  memberNames: string[]; // optional, max MAX_FAMILY_SIZE - 1
  attendeeCount: number; // total people in this submission (1..12)
  attendance: RsvpCeremonyAttendance[];
  message?: string;
}

export interface HeadcountResult {
  submissionCount: 1;
  attendeeCount: number;
  perCeremony: Record<string, number>;
}

export class RsvpValidationError extends Error {}

export function calculateHeadcount(input: RsvpSubmissionInput, ceremonyIds: string[]): HeadcountResult {
  if (input.mode === "family" && input.representativeName.trim().length < 2) {
    throw new RsvpValidationError("Who is responding for the family?");
  }
  if (!Number.isInteger(input.attendeeCount) || input.attendeeCount < 1 || input.attendeeCount > MAX_FAMILY_SIZE) {
    throw new RsvpValidationError(`Families are limited to ${MAX_FAMILY_SIZE} attendees`);
  }
  if (input.mode === "family" && input.memberNames.length > MAX_FAMILY_SIZE - 1) {
    throw new RsvpValidationError("Too many member names");
  }
  const validIds = new Set(ceremonyIds);
  const seen = new Set<string>();
  for (const row of input.attendance) {
    if (!validIds.has(row.ceremonyId)) throw new RsvpValidationError("Unknown ceremony in attendance");
    if (seen.has(row.ceremonyId)) throw new RsvpValidationError("Duplicate ceremony in attendance");
    if (!Number.isInteger(row.count) || row.count < 0 || row.count > input.attendeeCount) {
      throw new RsvpValidationError("Attendance count must be between 0 and the attendee count");
    }
    seen.add(row.ceremonyId);
  }
  const anyAttending = input.attendance.some((a) => a.count > 0);
  if (!anyAttending) {
    throw new RsvpValidationError("Choose at least one ceremony");
  }
  const perCeremony: Record<string, number> = {};
  for (const id of ceremonyIds) {
    perCeremony[id] = input.attendance.find((a) => a.ceremonyId === id)?.count ?? 0;
  }
  return { submissionCount: 1, attendeeCount: input.attendeeCount, perCeremony };
}
