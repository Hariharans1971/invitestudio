"use client";

import { useState } from "react";
import { api, type InvitationContent } from "@/lib/api";

export function PhotosPanel({
  content,
  update,
  invitationId,
}: {
  content: InvitationContent;
  update: (p: Partial<InvitationContent>) => void;
  invitationId: string | null;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onUpload(file: File) {
    if (!invitationId) {
      setError("Save the invitation first (Save button), then add photos.");
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const { media } = await api.uploadPhoto(invitationId, file);
      const role = content.photos.length === 0 ? "hero" : content.photos.length === 1 ? "portrait" : "gallery";
      update({
        photos: [...content.photos, { id: media.id, role, storageKey: media.storageKey, widthPx: media.widthPx, heightPx: media.heightPx }],
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-4 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-6" data-field="photos">
      <p className="text-sm text-[var(--is-color-ink-700)]">Up to 3 photographs. JPEG, PNG or WebP. Images are compressed automatically.</p>
      <div className="grid grid-cols-3 gap-3">
        {content.photos.map((photo, i) => (
          <div key={photo.id} className="relative">
            <img src={`/api/media/${photo.storageKey}`} alt={`Photo ${i + 1}`} className="h-28 w-full rounded-[10px] object-cover" />
            <select
              value={photo.role}
              onChange={(e) => {
                const next = [...content.photos];
                next[i] = { ...photo, role: e.target.value };
                update({ photos: next });
              }}
              className="mt-1.5 w-full rounded border border-[var(--is-color-ink-800)]/20 bg-white px-1.5 py-1 text-xs"
              aria-label={`Role of photo ${i + 1}`}
            >
              <option value="hero">Hero</option>
              <option value="portrait">Portrait</option>
              <option value="gallery">Gallery</option>
            </select>
            <button
              type="button"
              onClick={() => update({ photos: content.photos.filter((_, j) => j !== i) })}
              className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--is-color-semantic-danger)] text-xs text-white"
              aria-label={`Remove photo ${i + 1}`}
            >
              ×
            </button>
          </div>
        ))}
        {content.photos.length < 3 && (
          <label className={`flex h-28 cursor-pointer items-center justify-center rounded-[10px] border-2 border-dashed border-[var(--is-color-ink-800)]/25 text-sm text-[var(--is-color-ink-600)] ${uploading ? "opacity-50" : ""}`}>
            {uploading ? "Uploading…" : "+ Add photo"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUpload(file);
                e.target.value = "";
              }}
            />
          </label>
        )}
      </div>
      {error && <p role="alert" className="text-sm text-[var(--is-color-semantic-danger)]">{error}</p>}
    </div>
  );
}
