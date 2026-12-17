"use client";

import type { InvitationContent } from "@/lib/api";
import { addHoursToTime, CEREMONY_CHIPS } from "@/components/editor/automation";
import { BilingualInput, Field, inputCls } from "@/components/editor/EditorFields";
import { uid } from "@/components/editor/types";

export function SchedulePanel({
  content,
  update,
}: {
  content: InvitationContent;
  update: (p: Partial<InvitationContent>) => void;
}) {
  const max = 6;
  const chips = CEREMONY_CHIPS[content.category] ?? CEREMONY_CHIPS.wedding!;
  return (
    <div className="space-y-4 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-[var(--is-color-ink-700)]">
          All times are India Standard Time. Up to {max} ceremonies.
        </p>
      </div>

      {content.ceremonies.length < max && (
        <div className="flex flex-wrap items-center gap-1.5 rounded-[10px] bg-[var(--is-color-paper-100)] p-3">
          <span className="mr-1 text-[11px] font-medium text-[var(--is-color-ink-600)]">Quick-add:</span>
          {chips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={() => {
                const d = new Date(Date.now() + chip.dayOffset * 86_400_000).toISOString().slice(0, 10);
                update({
                  ceremonies: [
                    ...content.ceremonies,
                    {
                      id: uid("c"),
                      name: { en: chip.en, ta: chip.ta },
                      date: d,
                      startTime: chip.startTime,
                      endTime: chip.endTime,
                      endsNextDay: false,
                      venueId: content.venues[0]?.id ?? null,
                    },
                  ],
                });
              }}
              className="rounded-full border border-[var(--is-color-maroon-800)]/25 bg-white px-2.5 py-1 text-xs font-medium text-[var(--is-color-maroon-800)] hover:bg-[var(--is-color-paper-50)]"
            >
              {chip.label}
            </button>
          ))}
        </div>
      )}

      {content.ceremonies.map((cer, i) => {
        const setCer = (patch: Partial<typeof cer>) => {
          const next = [...content.ceremonies];
          next[i] = { ...cer, ...patch };
          update({ ceremonies: next });
        };
        return (
          <div key={cer.id} className="rounded-[10px] border border-[var(--is-color-ink-800)]/12 p-4" data-field={`ceremonies[${i}]`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium tracking-wide text-[var(--is-color-ink-600)] uppercase">Ceremony {i + 1}</span>
              <button
                type="button"
                onClick={() => update({ ceremonies: content.ceremonies.filter((_, j) => j !== i) })}
                className="text-xs text-[var(--is-color-semantic-danger)] hover:underline"
              >
                Remove
              </button>
            </div>
            <div className="mt-3 space-y-3">
              <Field label="Name" fieldPath={`ceremonies[${i}].name`}>
                <BilingualInput value={cer.name} onChange={(v) => setCer({ name: v })} placeholder="Muhurtham" label="Ceremony name" />
              </Field>
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label="Date" fieldPath={`ceremonies[${i}].date`}>
                  <input type="date" value={cer.date} onChange={(e) => setCer({ date: e.target.value })} className={inputCls} />
                </Field>
                <Field label="Start" fieldPath={`ceremonies[${i}].startTime`}>
                  <input
                    type="time"
                    value={cer.startTime}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCer({
                        startTime: val,
                        ...(cer.endTime ? {} : { endTime: addHoursToTime(val, 2) }),
                      });
                    }}
                    className={inputCls}
                  />
                </Field>
                <Field label="End" fieldPath={`ceremonies[${i}].endTime`}>
                  <input type="time" value={cer.endTime} onChange={(e) => setCer({ endTime: e.target.value })} className={inputCls} />
                </Field>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={cer.endsNextDay} onChange={(e) => setCer({ endsNextDay: e.target.checked })} />
                Ends next day
              </label>
              <Field label="Venue" fieldPath={`ceremonies[${i}].venueId`}>
                <select
                  value={cer.venueId ?? ""}
                  onChange={(e) => setCer({ venueId: e.target.value || null })}
                  className={inputCls}
                >
                  <option value="">
                    {content.venues.length === 0
                      ? "No venues yet — add one under Venues first"
                      : "— choose a venue —"}
                  </option>
                  {content.venues.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name.en || v.name.ta || v.address || "Venue"}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </div>
        );
      })}
      {content.ceremonies.length < max ? (
        <button
          type="button"
          onClick={() =>
            update({
              ceremonies: [
                ...content.ceremonies,
                { id: uid("c"), name: { en: "", ta: "" }, date: "", startTime: "", endTime: "", endsNextDay: false, venueId: null },
              ],
            })
          }
          className="rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-4 py-2 text-sm font-medium hover:bg-[var(--is-color-paper-200)]"
        >
          + Add ceremony ({content.ceremonies.length}/{max})
        </button>
      ) : (
        <p className="text-sm text-[var(--is-color-ink-600)]">Maximum of {max} ceremonies reached.</p>
      )}
    </div>
  );
}
