import { describe, expect, it } from "vitest";
import {
  applySwitch,
  emptyContent,
  previewSwitch,
  type InvitationContent,
  type TemplateDescriptor,
} from "../src/index";

const weddingWide: TemplateDescriptor = {
  id: "wedding-01",
  category: "wedding",
  photoSlots: ["hero", "portrait", "gallery"],
  supportsWishes: true,
  supportsMultipleCeremonies: true,
};
const weddingMinimal: TemplateDescriptor = {
  id: "wedding-02",
  category: "wedding",
  photoSlots: ["hero"],
  supportsWishes: true,
  supportsMultipleCeremonies: true,
};
const birthday: TemplateDescriptor = {
  id: "birthday-01",
  category: "birthday",
  photoSlots: ["hero"],
  supportsWishes: false,
  supportsMultipleCeremonies: false,
};

function content(): InvitationContent {
  const c = emptyContent("wedding", "wedding-01");
  c.title = "Karthik & Priya";
  c.names = { en: "Karthik & Priya", ta: "" };
  c.ceremonies = [
    { id: "c1", name: { en: "Muhurtham", ta: "" }, date: "2027-01-10", startTime: "06:30", endTime: "07:30", endsNextDay: false, venueId: null },
    { id: "c2", name: { en: "Reception", ta: "" }, date: "2027-01-10", startTime: "19:00", endTime: "22:00", endsNextDay: false, venueId: null },
  ];
  c.photos = [
    { id: "p1", role: "hero", storageKey: "k1", widthPx: 1200, heightPx: 800 },
    { id: "p2", role: "gallery", storageKey: "k2", widthPx: 1200, heightPx: 800 },
  ];
  return c;
}

describe("smart template switching", () => {
  it("preserves content when switching within category (FR-SWITCH-001)", () => {
    const c = content();
    const next = applySwitch(c, weddingMinimal);
    expect(next.title).toBe(c.title);
    expect(next.names).toEqual(c.names);
    expect(next.ceremonies).toEqual(c.ceremonies);
    expect(next.appearance.templateId).toBe("wedding-02");
  });

  it("preserves surplus photos hidden and reports them (FR-SWITCH-003)", () => {
    const preview = previewSwitch(content(), weddingMinimal, { published: false });
    expect(preview.preservedPhotos).toEqual(["p2"]);
    expect(preview.preservedHidden).toEqual([]);
  });

  it("flags cross-category switches with a warning (K3)", () => {
    const preview = previewSwitch(content(), birthday, { published: false });
    expect(preview.crossCategory).toBe(true);
    expect(preview.blockedPostPayment).toBe(false);
  });

  it("blocks post-payment cross-category switching (FR-SWITCH-009)", () => {
    const preview = previewSwitch(content(), birthday, { published: true });
    expect(preview.blockedPostPayment).toBe(true);
  });

  it("reports hidden wishes section when target lacks support (FR-SWITCH-002)", () => {
    const preview = previewSwitch(content(), birthday, { published: false });
    expect(preview.preservedHidden).toContain("wishes");
  });

  it("applySwitch never deletes content", () => {
    const c = content();
    const next = applySwitch(c, birthday);
    expect(next.ceremonies).toHaveLength(2);
    expect(next.photos).toHaveLength(2);
    expect(next.wishesEnabled).toBe(true);
  });
});
