/**
 * Publishing entitlement computation (FR-PUB-003 / K4 / FR-PUB-011 / R4-era decisions).
 * Entitlement end = max(firstPublication + 12 months, finalEventDate + 60 days).
 * Event dates are capped at 18 months ahead (F-CER-DATE).
 * Ordinary content edits that do not change event dates never change the entitlement.
 */

const MONTHS_12 = 12;
const DAYS_AFTER_EVENT = 60;

function addMonths(iso: string, months: number): string {
  const d = new Date(iso + "T00:00:00Z");
  const day = d.getUTCDate();
  d.setUTCMonth(d.getUTCMonth() + months);
  if (d.getUTCDate() < day) d.setUTCDate(0); // clamp month overflow
  return d.toISOString().slice(0, 10);
}

function addDays(iso: string, days: number): string {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function computeEntitlementEnd(firstPublishedOn: string, finalEventDate: string): string {
  const floor = addMonths(firstPublishedOn, MONTHS_12);
  const eventTerm = addDays(finalEventDate, DAYS_AFTER_EVENT);
  return floor >= eventTerm ? floor : eventTerm;
}

export function isWithinEventHorizon(eventDate: string, todayIso: string, horizonMonths = 18): boolean {
  if (eventDate < todayIso) return false;
  return eventDate <= addMonths(todayIso, horizonMonths);
}
