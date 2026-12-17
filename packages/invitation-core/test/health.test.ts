import { describe, expect, it } from "vitest";
import {
  emptyContent,
  runHealthCheck,
  type InvitationContent,
} from "../src/index";

const TODAY = "2026-12-16";

function validContent(): InvitationContent {
  const c = emptyContent("wedding", "wedding-01");
  c.title = "Karthik & Priya";
  c.names = { en: "Karthik & Priya", ta: "கார்த்திக் & பிரியா" };
  c.venues = [
    { id: "v1", name: { en: "Sri Krishna Mandapam", ta: "" }, address: "1 Anna Salai, Chennai", mapLink: "https://maps.google.com/?q=x" },
  ];
  c.ceremonies = [
    { id: "c1", name: { en: "Muhurtham", ta: "முகூர்த்தம்" }, date: "2027-01-10", startTime: "06:30", endTime: "07:30", endsNextDay: false, venueId: "v1" },
  ];
  return c;
}

describe("health check", () => {
  it("passes a complete invitation", () => {
    const report = runHealthCheck(validContent(), { todayIso: TODAY });
    expect(report.blockingCount).toBe(0);
    expect(report.publishEligible).toBe(true);
  });

  it("blocks missing names (HC-01)", () => {
    const c = validContent();
    c.names = { en: "", ta: "" };
    const report = runHealthCheck(c, { todayIso: TODAY });
    expect(report.issues.some((i) => i.ruleId === "HC-01" && i.severity === "blocking")).toBe(true);
    expect(report.publishEligible).toBe(false);
  });

  it("blocks missing ceremony date (HC-03) and venue (HC-04)", () => {
    const c = validContent();
    c.ceremonies[0]!.date = "";
    c.ceremonies[0]!.venueId = null;
    const report = runHealthCheck(c, { todayIso: TODAY });
    expect(report.issues.some((i) => i.ruleId === "HC-03")).toBe(true);
    expect(report.issues.some((i) => i.ruleId === "HC-04")).toBe(true);
  });

  it("blocks past dates (HC-05) but only for the offending ceremony", () => {
    const c = validContent();
    c.ceremonies[0]!.date = "2026-01-01";
    const report = runHealthCheck(c, { todayIso: TODAY });
    expect(report.issues.some((i) => i.ruleId === "HC-05")).toBe(true);
  });

  it("warns on overlapping ceremonies (HC-07) without blocking", () => {
    const c = validContent();
    c.ceremonies.push({ id: "c2", name: { en: "Seemantham", ta: "" }, date: "2027-01-10", startTime: "07:00", endTime: "08:00", endsNextDay: false, venueId: "v1" });
    const report = runHealthCheck(c, { todayIso: TODAY });
    expect(report.issues.some((i) => i.ruleId === "HC-07" && i.severity === "warning")).toBe(true);
    expect(report.publishEligible).toBe(true);
  });

  it("allows overnight ceremonies when flagged (R1)", () => {
    const c = validContent();
    c.ceremonies[0] = { ...c.ceremonies[0]!, startTime: "22:00", endTime: "01:00", endsNextDay: true };
    const report = runHealthCheck(c, { todayIso: TODAY });
    expect(report.issues.some((i) => i.ruleId === "HC-06")).toBe(false);
  });

  it("blocks end<=start without next-day flag (HC-06)", () => {
    const c = validContent();
    c.ceremonies[0] = { ...c.ceremonies[0]!, startTime: "10:00", endTime: "09:00", endsNextDay: false };
    const report = runHealthCheck(c, { todayIso: TODAY });
    expect(report.issues.some((i) => i.ruleId === "HC-06" && i.severity === "blocking")).toBe(true);
  });

  it("warns on missing map link (HC-08)", () => {
    const c = validContent();
    c.venues[0]!.mapLink = "";
    const report = runHealthCheck(c, { todayIso: TODAY });
    expect(report.issues.some((i) => i.ruleId === "HC-08" && i.severity === "warning")).toBe(true);
    expect(report.publishEligible).toBe(true);
  });

  it("accepts Tamil-only content (no English-only validation)", () => {
    const c = validContent();
    c.names = { en: "", ta: "கார்த்திக் & பிரியா" };
    c.title = "திருமணம்";
    const report = runHealthCheck(c, { todayIso: TODAY });
    expect(report.blockingCount).toBe(0);
  });

  it("reports issues with field paths for deep-linking (FR-HC-011)", () => {
    const c = validContent();
    c.title = "";
    const report = runHealthCheck(c, { todayIso: TODAY });
    const issue = report.issues.find((i) => i.ruleId === "HC-02");
    expect(issue?.fieldPath).toBe("title");
  });

  it("warns on invalid map link scheme (HC-08) and >18 month date (HC-17)", () => {
    const c = validContent();
    c.venues[0]!.mapLink = "not-a-url";
    c.ceremonies[0]!.date = "2029-06-01";
    const report = runHealthCheck(c, { todayIso: TODAY });
    expect(report.issues.some((i) => i.ruleId === "HC-08" && i.severity === "warning")).toBe(true);
    expect(report.issues.some((i) => i.ruleId === "HC-17" && i.severity === "warning")).toBe(true);
  });
});
