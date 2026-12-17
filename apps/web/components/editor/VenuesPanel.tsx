"use client";

import type { InvitationContent } from "@/lib/api";
import { googleMapsSearchUrl, VENUE_CHIPS } from "@/components/editor/automation";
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
    <div className="space-y-4 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-6">
      <div className="flex flex-wrap items-center gap-1.5 rounded-[10px] bg-[var(--is-color-paper-100)] p-3">
        <span className="mr-1 text-[11px] font-medium text-[var(--is-color-ink-600)]">Quick-add venue:</span>
        {VENUE_CHIPS.map((chip) => (
          <button
            key={chip.label}
            type="button"
            onClick={() =>
              update({
                venues: [
                  ...content.venues,
                  {
                    id: uid("v"),
                    name: { en: chip.en, ta: chip.ta },
                    address: chip.address,
                    mapLink: googleMapsSearchUrl(chip.en, chip.address),
                  },
                ],
              })
            }
            className="rounded-full border border-[var(--is-color-maroon-800)]/25 bg-white px-2.5 py-1 text-xs font-medium text-[var(--is-color-maroon-800)] hover:bg-[var(--is-color-paper-50)]"
          >
            {chip.label}
          </button>
        ))}
      </div>
      {content.venues.map((venue, i) => {
        const setVenue = (patch: Partial<typeof venue>) => {
          const next = [...content.venues];
          next[i] = { ...venue, ...patch };
          update({ venues: next });
        };
        return (
          <div key={venue.id} className="rounded-[10px] border border-[var(--is-color-ink-800)]/12 p-4" data-field={`venues[${i}]`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium tracking-wide text-[var(--is-color-ink-600)] uppercase">Venue {i + 1}</span>
              <button
                type="button"
                onClick={() => {
                  update({
                    venues: content.venues.filter((_, j) => j !== i),
                    ceremonies: content.ceremonies.map((c) => (c.venueId === venue.id ? { ...c, venueId: null } : c)),
                  });
                }}
                className="text-xs text-[var(--is-color-semantic-danger)] hover:underline"
              >
                Remove
              </button>
            </div>
            <div className="mt-3 space-y-3">
              <Field label="Venue name" fieldPath={`venues[${i}].name`}>
                <BilingualInput value={venue.name} onChange={(v) => setVenue({ name: v })} placeholder="Sri Krishna Mandapam" label="Venue name" />
              </Field>
              <Field label="Address" fieldPath={`venues[${i}].address`}>
                <textarea value={venue.address} onChange={(e) => setVenue({ address: e.target.value.slice(0, 300) })} className={`${inputCls} min-h-20`} maxLength={300} />
              </Field>
              <div className="flex items-end gap-2" data-field={`venues[${i}].mapLink`}>
                <div className="flex-1">
                  <Field label="Map link" hint="Google Maps link — guests tap to navigate">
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
                  className="mb-0.5 shrink-0 rounded-[8px] border border-[var(--is-color-ink-800)]/20 bg-[var(--is-color-paper-50)] px-3 py-2.5 text-xs font-medium text-[var(--is-color-maroon-800)] hover:bg-[var(--is-color-paper-100)]"
                >
                  📍 Auto-link map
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
        className="rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-4 py-2 text-sm font-medium hover:bg-[var(--is-color-paper-200)]"
      >
        + Add venue
      </button>
    </div>
  );
}
