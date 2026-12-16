import { describe, expect, it } from "vitest";
import { computeEntitlementEnd, isWithinEventHorizon } from "../src/index";

describe("publishing entitlement (FR-PUB-003 / FR-PUB-011)", () => {
  it("uses 12 months from first publication as the floor", () => {
    expect(computeEntitlementEnd("2026-12-16", "2027-01-10")).toBe("2027-12-16");
  });

  it("extends to final event + 60 days when later than the floor", () => {
    // floor = 2027-12-16; event 2027-11-01 + 60d = 2027-12-31 (later)
    expect(computeEntitlementEnd("2026-12-16", "2027-11-01")).toBe("2027-12-31");
  });

  it("never shortens the 12-month floor", () => {
    const floor = computeEntitlementEnd("2026-12-16", "2026-12-20");
    expect(floor).toBe("2027-12-16");
  });

  it("blocks event dates beyond 18 months (F-CER-DATE)", () => {
    // 2026-12-16 + 18 months = 2028-06-16
    expect(isWithinEventHorizon("2028-07-01", "2026-12-16", 18)).toBe(false);
    expect(isWithinEventHorizon("2028-06-16", "2026-12-16", 18)).toBe(true);
    expect(isWithinEventHorizon("2027-12-16", "2026-12-16", 18)).toBe(true);
  });

  it("rejects past event dates", () => {
    expect(isWithinEventHorizon("2026-01-01", "2026-12-16")).toBe(false);
  });
});
