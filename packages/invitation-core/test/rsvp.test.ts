import { describe, expect, it } from "vitest";
import { calculateHeadcount, RsvpValidationError, type RsvpSubmissionInput } from "../src/index";

const CEREMONIES = ["c-muhurtham", "c-reception", "c-housewarming"];

describe("family RSVP headcount (Phase 03B §7 worked example)", () => {
  const family4: RsvpSubmissionInput = {
    mode: "family",
    representativeName: "Lakshmi Subramanian",
    memberNames: [],
    attendeeCount: 4,
    attendance: [
      { ceremonyId: "c-muhurtham", count: 4 },
      { ceremonyId: "c-reception", count: 3 },
      { ceremonyId: "c-housewarming", count: 2 },
    ],
  };

  it("computes per-ceremony headcounts 4/3/2 for one family submission", () => {
    const result = calculateHeadcount(family4, CEREMONIES);
    expect(result.submissionCount).toBe(1);
    expect(result.attendeeCount).toBe(4);
    expect(result.perCeremony).toEqual({
      "c-muhurtham": 4,
      "c-reception": 3,
      "c-housewarming": 2,
    });
  });

  it("requires a representative name in family mode", () => {
    expect(() =>
      calculateHeadcount({ ...family4, representativeName: " " }, CEREMONIES),
    ).toThrow(RsvpValidationError);
  });

  it("enforces the 12-attendee maximum", () => {
    expect(() =>
      calculateHeadcount({ ...family4, attendeeCount: 13 }, CEREMONIES),
    ).toThrow(RsvpValidationError);
  });

  it("rejects attendance counts above the attendee count", () => {
    expect(() =>
      calculateHeadcount(
        { ...family4, attendance: [{ ceremonyId: "c-muhurtham", count: 5 }] },
        CEREMONIES,
      ),
    ).toThrow(RsvpValidationError);
  });

  it("requires at least one ceremony attended", () => {
    expect(() =>
      calculateHeadcount(
        { ...family4, attendance: CEREMONIES.map((id) => ({ ceremonyId: id, count: 0 })) },
        CEREMONIES,
      ),
    ).toThrow(RsvpValidationError);
  });

  it("supports individual mode with count 1", () => {
    const result = calculateHeadcount(
      {
        mode: "individual",
        representativeName: "",
        memberNames: [],
        attendeeCount: 1,
        attendance: [{ ceremonyId: "c-muhurtham", count: 1 }],
      },
      CEREMONIES,
    );
    expect(result.perCeremony["c-muhurtham"]).toBe(1);
  });

  it("rejects unknown or duplicate ceremonies", () => {
    expect(() =>
      calculateHeadcount(
        { ...family4, attendance: [{ ceremonyId: "c-unknown", count: 1 }] },
        CEREMONIES,
      ),
    ).toThrow(RsvpValidationError);
    expect(() =>
      calculateHeadcount(
        {
          ...family4,
          attendance: [
            { ceremonyId: "c-muhurtham", count: 1 },
            { ceremonyId: "c-muhurtham", count: 2 },
          ],
        },
        CEREMONIES,
      ),
    ).toThrow(RsvpValidationError);
  });
});
