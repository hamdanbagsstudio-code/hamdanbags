"use client";

import React, { useState } from "react";
import Image from "next/image";
import { getUploadSignature } from "@/app/admin/actions";

const MAX_MB = 10;

async function upload(file: File): Promise<string> {
  if (file.size > MAX_MB * 1024 * 1024) {
    throw new Error(`${file.name} is over ${MAX_MB} MB. Use a smaller photo.`);
  }
  const { url, fields } = await getUploadSignature();
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.append(k, v);
  form.append("file", file);
  const res = await fetch(url, { method: "POST", body: form });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.secure_url) {
    throw new Error(
      body?.error?.message ?? `${file.name} didn't upload. Please try again.`,
    );
  }
  return body.secure_url;
}

/**
 * Photos go straight from the browser to Cloudinary. The form gets their URLs:
 * one plain value, or a JSON list when `multiple` is set.
 */
export default function PhotoPicker({
  name,
  label,
  initial,
  multiple = false,
}: {
  name: string;
  label: string;
  initial: string[];
  multiple?: boolean;
}) {
  const [photos, setPhotos] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const add = async (input: HTMLInputElement) => {
    const files = [...(input.files ?? [])];
    if (files.length === 0) return;
    setBusy(true);
    setError("");
    const results = await Promise.allSettled(files.map(upload));
    const added = results.flatMap((r) =>
      r.status === "fulfilled" ? [r.value] : [],
    );
    setPhotos((prev) =>
      multiple ? [...prev, ...added] : added[0] ? [added[0]] : prev,
    );
    const failed = results.find((r) => r.status === "rejected");
    if (failed) setError(String(failed.reason?.message ?? "Upload failed."));
    input.value = "";
    setBusy(false);
  };

  return (
    <fieldset>
      <legend className="font-medium">{label}</legend>
      <input
        type="hidden"
        name={name}
        value={multiple ? JSON.stringify(photos) : (photos[0] ?? "")}
      />
      {photos.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-4">
          {photos.map((src, i) => (
            <li key={src} className="w-28 text-sm">
              <span className="relative block w-28 h-28 bg-brand-100 rounded-b-2xl overflow-hidden">
                <Image
                  src={src}
                  alt=""
                  fill
                  sizes="112px"
                  className="object-cover"
                />
              </span>
              {multiple &&
                (i === 0 ? (
                  <span className="block py-1.5">Main photo</span>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      setPhotos([src, ...photos.filter((p) => p !== src)])
                    }
                    className="link block py-1.5"
                  >
                    Make main
                  </button>
                ))}
              {multiple && (
                <button
                  type="button"
                  onClick={() => setPhotos(photos.filter((p) => p !== src))}
                  aria-label={`Remove photo ${i + 1}`}
                  className="link block py-1.5"
                >
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      <label className="btn btn-line mt-3 cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-600">
        {busy
          ? "Uploading..."
          : multiple || photos.length === 0
            ? "Add photo"
            : "Change photo"}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/heic"
          multiple={multiple}
          disabled={busy}
          onChange={(e) => add(e.currentTarget)}
          className="sr-only"
        />
      </label>
      <p role="alert" className="mt-2 text-[#b3261e] empty:hidden">
        {error}
      </p>
    </fieldset>
  );
}
