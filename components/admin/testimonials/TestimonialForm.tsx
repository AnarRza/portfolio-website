/**
 * @file TestimonialForm.tsx
 * @description Modal create/edit form: localized fields, stars, uploads, live card preview.
 *
 * WHY: Keeps admin UX consistent with other CMS drawers (LocalizedInput + toasts upstream).
 * HOW: `POST /api/admin/testimonials` vs `PATCH` without `action` based on `initial`.
 * ALTERNATIVES: Dedicated `/edit` route (rejected: faster in-modal iteration).
 *
 * @dependencies react, @/components/admin/shared/LocalizedInput, ./StarRatingInput
 * @sideEffects POST/PATCH via `onSaved` callback performing `fetch` (parent may own toast)
 */

"use client";

import { useEffect, useState } from "react";

import { ImageUploadModal } from "@/components/admin/shared/ImageUploadModal";
import LocalizedInput from "@/components/admin/shared/LocalizedInput";
import type { TestimonialAdminRow } from "@/lib/services/testimonial.service";

import { StarRatingInput } from "./StarRatingInput";

type Localized = { az: string; en: string; ru: string };

const emptyLoc = (): Localized => ({ az: "", en: "", ru: "" });

function locToApi(l: Localized): { az: string; en: string | null; ru: string | null } {
  return {
    az: l.az.trim(),
    en: l.en.trim() ? l.en.trim() : null,
    ru: l.ru.trim() ? l.ru.trim() : null,
  };
}

export function TestimonialForm({
  open,
  initial,
  onClose,
  onSaved,
}: {
  open: boolean;
  initial: TestimonialAdminRow | null;
  onClose: () => void;
  onSaved: () => Promise<void> | void;
}) {
  const [name, setName] = useState<Localized>(emptyLoc());
  const [company, setCompany] = useState<Localized>(emptyLoc());
  const [position, setPosition] = useState<Localized>(emptyLoc());
  const [text, setText] = useState<Localized>(emptyLoc());
  const [email, setEmail] = useState("");
  const [rating, setRating] = useState(5);
  const [featured, setFeatured] = useState(false);
  const [status, setStatus] = useState<"PENDING" | "APPROVED" | "REJECTED">(
    "APPROVED",
  );
  const [avatarUrl, setAvatarUrl] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploadBusy, setUploadBusy] = useState<"avatar" | "logo" | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [libraryAvatarOpen, setLibraryAvatarOpen] = useState(false);
  const [libraryLogoOpen, setLibraryLogoOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErr(null);
    if (initial) {
      setName({
        az: initial.nameAz,
        en: initial.nameEn ?? "",
        ru: initial.nameRu ?? "",
      });
      setCompany({
        az: initial.companyAz ?? "",
        en: initial.companyEn ?? "",
        ru: initial.companyRu ?? "",
      });
      setPosition({
        az: initial.positionAz ?? "",
        en: initial.positionEn ?? "",
        ru: initial.positionRu ?? "",
      });
      setText({
        az: initial.textAz,
        en: initial.textEn ?? "",
        ru: initial.textRu ?? "",
      });
      setEmail(initial.email ?? "");
      setRating(initial.rating);
      setFeatured(initial.featured);
      setStatus(initial.status);
      setAvatarUrl(initial.avatarUrl ?? "");
      setLogoUrl(initial.logoUrl ?? "");
    } else {
      setName(emptyLoc());
      setCompany(emptyLoc());
      setPosition(emptyLoc());
      setText(emptyLoc());
      setEmail("");
      setRating(5);
      setFeatured(false);
      setStatus("APPROVED");
      setAvatarUrl("");
      setLogoUrl("");
    }
  }, [open, initial]);

  async function upload(which: "avatar" | "logo", file: File) {
    setUploadBusy(which);
    setErr(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "TESTIMONIALS");
      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: fd,
        credentials: "include",
      });
      const data = (await res.json()) as {
        data?: { publicUrl?: string };
        error?: string;
        message?: string;
      };
      if (!res.ok) {
        throw new Error(
          typeof data.message === "string"
            ? data.message
            : typeof data.error === "string"
              ? data.error
              : "Upload failed",
        );
      }
      const url = data.data?.publicUrl;
      if (typeof url !== "string" || !url) {
        throw new Error("Server did not return image URL");
      }
      if (which === "avatar") setAvatarUrl(url);
      else setLogoUrl(url);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Upload error");
    } finally {
      setUploadBusy(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const n = locToApi(name);
      const c = locToApi(company);
      const p = locToApi(position);
      const t = locToApi(text);
      if (!n.az || !t.az) {
        setErr("AZ ad və mətn mütləqdir");
        setBusy(false);
        return;
      }
      const body = {
        nameAz: n.az,
        nameEn: n.en,
        nameRu: n.ru,
        companyAz: c.az || null,
        companyEn: c.en,
        companyRu: c.ru,
        positionAz: p.az || null,
        positionEn: p.en,
        positionRu: p.ru,
        textAz: t.az,
        textEn: t.en,
        textRu: t.ru,
        email: email.trim() ? email.trim() : null,
        rating,
        featured,
        avatarUrl: avatarUrl.trim() || null,
        logoUrl: logoUrl.trim() || null,
        ...(initial ? {} : { status }),
      };

      const url = initial
        ? `/api/admin/testimonials/${initial.id}`
        : "/api/admin/testimonials";
      const method = initial ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const j = (await res.json()) as { error?: string; issues?: unknown };
      if (!res.ok) {
        throw new Error(typeof j.error === "string" ? j.error : "Save failed");
      }
      await onSaved();
      onClose();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Save error");
    } finally {
      setBusy(false);
    }
  }

  if (!open) return null;

  const previewName = name.az || name.en || name.ru || "Ad";
  const previewText = text.az || text.en || text.ru || "Mətn…";

  return (
    <>
    <ImageUploadModal
      open={libraryAvatarOpen}
      onClose={() => setLibraryAvatarOpen(false)}
      folder="TESTIMONIALS"
      title="Avatar seç"
      onSelect={(url) => {
        setAvatarUrl(url);
        setLibraryAvatarOpen(false);
      }}
    />
    <ImageUploadModal
      open={libraryLogoOpen}
      onClose={() => setLibraryLogoOpen(false)}
      folder="TESTIMONIALS"
      title="Loqo seç"
      onSelect={(url) => {
        setLogoUrl(url);
        setLibraryLogoOpen(false);
      }}
    />
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            {initial ? "Rəyi redaktə et" : "Yeni rəy"}
          </h2>
          <button
            type="button"
            className="text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        {err ? (
          <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-200">
            {err}
          </p>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <LocalizedInput label="Ad" value={name} onChange={setName} />
          <LocalizedInput
            label="Şirkət"
            value={company}
            onChange={setCompany}
          />
          <LocalizedInput label="Vəzifə" value={position} onChange={setPosition} />
          <LocalizedInput
            label="Mətn"
            value={text}
            onChange={setText}
            multiline
            rows={6}
          />

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
              Email (yalnız admin)
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
            />
          </div>

          <StarRatingInput value={rating} onChange={setRating} />

          {!initial ? (
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
                Status
              </label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as typeof status)
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              >
                <option value="APPROVED">APPROVED</option>
                <option value="PENDING">PENDING</option>
                <option value="REJECTED">REJECTED</option>
              </select>
            </div>
          ) : null}

          <label className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
            />
            Ana səhifədə göstər (featured)
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-1 text-sm font-medium text-gray-700 dark:text-gray-200">
                Avatar
              </p>
              <div className="flex flex-wrap gap-2">
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadBusy !== null}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void upload("avatar", f);
                    e.target.value = "";
                  }}
                />
                <button
                  type="button"
                  className="rounded-lg border border-gray-300 px-2 py-1 text-xs dark:border-gray-600"
                  onClick={() => setLibraryAvatarOpen(true)}
                >
                  Kitabxana
                </button>
              </div>
              {avatarUrl ? (
                <p className="mt-1 truncate text-xs text-gray-500">{avatarUrl}</p>
              ) : null}
            </div>
            <div>
              <p className="mb-1 text-sm font-medium text-gray-700 dark:text-gray-200">
                Şirkət loqosu (optional)
              </p>
              <div className="flex flex-wrap gap-2">
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadBusy !== null}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void upload("logo", f);
                    e.target.value = "";
                  }}
                />
                <button
                  type="button"
                  className="rounded-lg border border-gray-300 px-2 py-1 text-xs dark:border-gray-600"
                  onClick={() => setLibraryLogoOpen(true)}
                >
                  Kitabxana
                </button>
              </div>
              {logoUrl ? (
                <p className="mt-1 truncate text-xs text-gray-500">{logoUrl}</p>
              ) : null}
            </div>
          </div>

          <div className="rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-600">
            <p className="mb-2 text-xs font-semibold uppercase text-gray-500">
              Önizləmə
            </p>
            <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
              <div className="font-semibold">{previewName}</div>
              <div className="text-xs text-gray-500">★ {rating}</div>
              <p className="mt-2 line-clamp-3 text-sm text-gray-700 dark:text-gray-200">
                {previewText}
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm dark:border-gray-600"
              onClick={onClose}
            >
              Ləğv
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {busy ? "Saxlanılır…" : "Saxla"}
            </button>
          </div>
        </form>
      </div>
    </div>
    </>
  );
}
