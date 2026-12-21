"use client";

import type { InvitationContent } from "@/lib/api";
import { addHoursToTime } from "@/components/editor/automation";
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
  return (
    <div className="space-y-4 rounded-[14px] border border-[var(--is-color-paper-200)] bg-white p-6">
      <p className="text-sm text-[var(--is-color-ink-700)]">
        Add a time and place for each event. Guests can save up to {max} events.
      </p>

      {content.ceremonies.map((cer, i) => {
        const setCer = (patch: Partial<typeof cer>) => {
          const next = [...content.ceremonies];
          next[i] = { ...cer, ...patch };
          update({ ceremonies: next });
        };
        return (
          <div key={cer.id} className="rounded-[12px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-50)] p-4" data-field={`ceremonies[${i}]`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-[var(--is-color-ink-600)] uppercase">Event {i + 1}</span>
              <button
                type="button"
                onClick={() => update({ ceremonies: content.ceremonies.filter((_, j) => j !== i) })}
                className="text-xs font-semibold text-[var(--is-color-semantic-danger)] hover:underline"
              >
                Remove
              </button>
            </div>
            <div className="mt-3 space-y-3">
              <Field label="Event type" hint="Use a short label such as Dinner. Leave the person’s name in the headline." fieldPath={`ceremonies[${i}].name`}>
                <BilingualInput
                  value={cer.name}
                  onChange={(v) => setCer({ name: v })}
                  placeholder={content.category==="birthday"?"Birthday party":"Ceremony or dinner"}
                  label="Ceremony name"
                  languages={content.languages}
                />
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
              <label className="flex items-center gap-2 text-sm text-[var(--is-color-ink-800)]">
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
                      : "Choose a venue"}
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
                { id: uid("c"), name: { en: content.category==="birthday"&&content.ceremonies.length===0&&content.languages.includes("en")?"Birthday party":"", ta: "" }, date: "", startTime: "", endTime: "", endsNextDay: false, venueId: content.venues.length===1?content.venues[0]!.id:null },
              ],
            })
          }
          className="rounded-[8px] border border-[var(--is-color-paper-300)] bg-[var(--is-color-paper-50)] px-4 py-2 text-sm font-semibold text-[var(--is-color-ink-900)] hover:bg-[var(--is-color-paper-100)]"
        >
          + Add event ({content.ceremonies.length}/{max})
        </button>
      ) : (
        <p className="text-sm text-[var(--is-color-ink-600)]">Maximum of {max} events reached.</p>
      )}
    </div>
  );
}
