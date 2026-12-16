/**
 * Smart Template Switching (FR-SWITCH-001..009, Phase 03B §6).
 * Content lives in the template-independent document; switching re-renders.
 * Incompatible fields are preserved hidden, never deleted (FR-SWITCH-002).
 */
import type { EventCategory, InvitationContent, PhotoRef } from "./content";

export interface TemplateDescriptor {
  id: string;
  category: EventCategory;
  /** Photo roles the template renders, in priority order. */
  photoSlots: Array<"hero" | "portrait" | "gallery">;
  /** Whether the template renders a wishes section. */
  supportsWishes: boolean;
  supportsMultipleCeremonies: boolean;
}

export interface SwitchPreview {
  fromTemplateId: string;
  toTemplateId: string;
  /** Content elements that will not render in the target template but are preserved. */
  preservedHidden: string[];
  /** Photos that will not render in the target template but are preserved. */
  preservedPhotos: string[];
  /** Cross-category switch requires a compatibility warning (K3). */
  crossCategory: boolean;
  /** Post-payment cross-category switch is blocked; creates a new draft instead (FR-SWITCH-009). */
  blockedPostPayment: boolean;
}

export function previewSwitch(
  content: InvitationContent,
  target: TemplateDescriptor,
  context: { published: boolean },
): SwitchPreview {
  const preservedHidden: string[] = [];
  const preservedPhotos: string[] = [];

  if (!target.supportsWishes && content.wishesEnabled) {
    preservedHidden.push("wishes");
  }
  if (!target.supportsMultipleCeremonies && content.ceremonies.length > 1) {
    preservedHidden.push("ceremonies[1..]");
  }

  const slots = new Set(target.photoSlots);
  for (const photo of content.photos) {
    if (!slots.has(photo.role)) preservedPhotos.push(photo.id);
  }

  const crossCategory = target.category !== content.category;
  return {
    fromTemplateId: content.appearance.templateId,
    toTemplateId: target.id,
    preservedHidden,
    preservedPhotos,
    crossCategory,
    blockedPostPayment: context.published && crossCategory,
  };
}

/** Apply a switch: content is preserved; only appearance + photo roles are remapped. */
export function applySwitch(content: InvitationContent, target: TemplateDescriptor): InvitationContent {
  const slots = target.photoSlots;
  const photos: PhotoRef[] = content.photos.map((p, i) => ({
    ...p,
    role: slots[Math.min(i, slots.length - 1)] ?? p.role,
  }));
  return {
    ...content,
    photos,
    appearance: {
      ...content.appearance,
      templateId: target.id,
      paletteId: "default",
      typographyId: "default",
      animationId: "default",
    },
  };
}
