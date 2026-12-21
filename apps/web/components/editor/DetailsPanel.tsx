"use client";

import {PartyWords} from "./PartyWords";
import {autoTitle} from "@/lib/wording";
import type { InvitationContent } from "@/lib/api";
import { BilingualInput, Field, inputCls } from "@/components/editor/EditorFields";

export function DetailsPanel({
  content,
  update,
}: {
  content: InvitationContent;
  update: (p: Partial<InvitationContent>) => void;
}) {
  return (
    <div className="space-y-5 rounded-[14px] border border-[var(--is-color-paper-200)] bg-white p-6">


      <Field label={content.category==="birthday"?"Birthday name or headline":"Card headline"} fieldPath="names" hint="Enter once - this also names the invitation when you share it">
        <BilingualInput
          value={content.names}
          onChange={(v) => update({ names: v })}
          placeholder={content.category==="birthday"?"Name or birthday headline":"Your headline"}
          label="Card headline"
          languages={content.languages}
        />
      </Field>

      <details open={!!content.title&&content.title!==autoTitle(content.names)}>
        <summary className="cursor-pointer font-semibold">Custom link title (optional)</summary>
        <Field label="Link title" fieldPath="title" hint="Used for sharing and your dashboard only">
          <input aria-label="Link title" value={content.title} onChange={e=>update({title:e.target.value})}
            onBlur={()=>{if(!content.title.trim())update({title:autoTitle(content.names)})}}
            placeholder="Defaults to card headline" className={inputCls} maxLength={100}/>
        </Field>
        <button type="button" className="underline" onClick={()=>update({title:autoTitle(content.names)})}>Use card headline</button>
      </details>
      <PartyWords key={content.category} content={content} update={update}/>
      <Field label="Message" fieldPath="familyLines" hint="The first line prints on the card. Extra lines appear below the live invitation.">
        <div className="space-y-2">
          {content.familyLines.map((line, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="flex-1">
                <BilingualInput
                  value={line}
                  onChange={(v) => {
                    const next = [...content.familyLines];
                    next[i] = v;
                    update({ familyLines: next });
                  }}
                  placeholder="Your message"
                  label="Family line"
                  languages={content.languages}
                />
              </div>
              <button
                type="button"
                onClick={() => update({ familyLines: content.familyLines.filter((_, j) => j !== i) })}
                className="text-xs font-semibold text-[var(--is-color-semantic-danger)] hover:underline"
              >
                Remove
              </button>
            </div>
          ))}
          {content.familyLines.length < 3 && (
            <button
              type="button"
              onClick={() => update({ familyLines: [...content.familyLines, { en: "", ta: "" }] })}
              className="text-sm font-semibold text-[var(--is-color-terracotta-600)] hover:underline"
            >
              + Add message
            </button>
          )}
        </div>
      </Field>

      <label className="flex items-center gap-2.5 text-sm font-medium text-[var(--is-color-ink-800)]">
        <input
          type="checkbox"
          checked={content.wishesEnabled}
          onChange={(e) => update({ wishesEnabled: e.target.checked })}
        />
        Allow guests to leave wishes on the invitation
      </label>
    </div>
  );
}
