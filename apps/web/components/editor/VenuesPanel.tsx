"use client";

import type { InvitationContent } from "@/lib/api";
import { googleMapsSearchUrl } from "@/components/editor/automation";
import { BilingualInput, Field, inputCls } from "@/components/editor/EditorFields";
import { uid } from "@/components/editor/types";

export function VenuesPanel({
  content,
  update,
}: {
  content: InvitationContent;
  update: (p: Partial<InvitationContent>) => void;
}) {
  return (
    <div className="space-y-4 rounded-[14px] border border-[var(--is-color-paper-200)] bg-white p-6">
      <p className="text-sm text-[var(--is-color-ink-700)]">
        Add your venue name, street address, and optional Google Maps link for guest directions.
      </p>

      {content.venues.map((venue, i) => {
        const setVenue = (patch: Partial<typeof venue>) => {
          const next = [...content.venues];
          next[i] = { ...venue, ...patch };
          update({ venues: next });
        };
        return (
          <div key={venue.id} className="rounded-[12px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-50)] p-4" data-field={`venues[${i}]`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-[var(--is-color-ink-600)] uppercase">Venue {i + 1}</span>
              <button
                type="button"
                onClick={() => {
                  update({
                    venues: content.venues.filter((_, j) => j !== i),
                    ceremonies: content.ceremonies.map((c) => (c.venueId === venue.id ? { ...c, venueId: null } : c)),
                  });
                }}
                className="text-xs font-semibold text-[var(--is-color-semantic-danger)] hover:underline"
              >
                Remove
              </button>
            </div>
            <div className="mt-3 space-y-3">
              <Field label="Venue name" fieldPath={`venues[${i}].name`}>
                <BilingualInput
                  value={venue.name}
                  onChange={(v) => setVenue({ name: v })}
                  placeholder="e.g., Glasshouse Pavilion"
                  label="Venue name"
                  languages={content.languages}
                />
              </Field>
              <Field label="Address" fieldPath={`venues[${i}].address`}>
                <textarea
                  value={venue.address}
                  onChange={(e) => setVenue({ address: e.target.value.slice(0, 300) })}
                  placeholder="Street address, landmark, city"
                  className={`${inputCls} min-h-20`}
                  maxLength={300}
                />
              </Field>
              <div className="flex items-end gap-2" data-field={`venues[${i}].mapLink`}>
                <div className="flex-1">
                  <Field label="Google Maps link" hint="Optional — guests tap to open directions">
                    <input
                      type="url"
                      value={venue.mapLink}
                      onChange={(e) => setVenue({ mapLink: e.target.value.slice(0, 500) })}
                      className={inputCls}
                      placeholder="https://maps.google.com/?q=…"
                    />
                  </Field>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setVenue({
                      mapLink: googleMapsSearchUrl(venue.name.en || venue.name.ta, venue.address),
                    })
                  }
                  className="mb-0.5 shrink-0 rounded-[8px] border border-[var(--is-color-paper-300)] bg-white px-3 py-2.5 text-xs font-semibold text-[var(--is-color-terracotta-600)] hover:bg-[var(--is-color-paper-100)]"
                >
                  Generate map link
                </button>
              </div>
            </div>
          </div>
        );
      })}
      <button
        type="button"
        onClick={() =>
          update({ venues: [...content.venues, { id: uid("v"), name: { en: "", ta: "" }, address: "", mapLink: "" }] })
        }
        className="rounded-[8px] border border-[var(--is-color-paper-300)] bg-[var(--is-color-paper-50)] px-4 py-2 text-sm font-semibold text-[var(--is-color-ink-900)] hover:bg-[var(--is-color-paper-100)]"
      >
        + Add venue
      </button>
    </div>
  );
}
