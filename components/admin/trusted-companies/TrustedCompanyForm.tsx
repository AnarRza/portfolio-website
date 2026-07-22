/**
 * @file TrustedCompanyForm.tsx
 * @description Modal create/edit form for a single "Trusted by" logo: localized fields, light/dark logo uploads, live preview.
 *
 * WHY: Mirrors `TestimonialForm` UX (in-modal, `LocalizedInput` + `ImageUploadModal`).
 * HOW: `POST /api/admin/trusted-companies` vs `PATCH .../[id]` based on `initial`.
 *
 * @dependencies react, @/components/admin/shared/LocalizedInput, @/components/admin/shared/ImageUploadModal
 * @sideEffects POST/PATCH via `onSaved` callback
 */

"use client";

import { useEffect, useState } from "react";

import { ImageUploadModal } from "@/components/admin/shared/ImageUploadModal";
import LocalizedInput from "@/components/admin/shared/LocalizedInput";
import type { TrustedCompanyDto } from "@/lib/services/trusted-company.service";

type Localized = { az: string; en: string; ru: string };

const emptyLoc = (): Localized => ({ az: "", en: "", ru: "" });

function locToApi(l: Localized): { az: string; en: string | null; ru: string | null } {
  return {
    az: l.az.trim(),
    en: l.en.trim() ? l.en.trim() : null,
    ru: l.ru.trim() ? l.ru.trim() : null,
  };
}

export function TrustedCompanyForm({
  open,
  initial,
  onClose,
  onSaved,
}: {
  open: boolean;
  initial: TrustedCompanyDto | null;
  onClose: () => void;
  onSaved: () => Promise<void> | void;
}) {
  const [name, setName] = useState<Localized>(emptyLoc());
  const [altText, setAltText] = useState<Localized>(emptyLoc());
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [logoLight, setLogoLight] = useState("");
  const [logoDark, setLogoDark] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploadBusy, setUploadBusy] = useState<"light" | "dark" | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [libraryLightOpen, setLibraryLightOpen] = useState(false);
  const [libraryDarkOpen, setLibraryDarkOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErr(null);
    if (initial) {
      setName({
        az: initial.nameAz,
        en: initial.nameEn ?? "",
        ru: initial.nameRu ?? "",
      });
      setAltText({
        az: initial.altTextAz ?? "",
        en: initial.altTextEn ?? "",
        ru: initial.altTextRu ?? "",
      });
      setWebsiteUrl(initial.websiteUrl ?? "");
      setIsActive(initial.isActive);
      setLogoLight(initial.logoLight);
      setLogoDark(initial.logoDark ?? "");
    } else {
      setName(emptyLoc());
      setAltText(emptyLoc());
      setWebsiteUrl("");
      setIsActive(true);
      setLogoLight("");
      setLogoDark("");
    }
  }, [open, initial]);

  async function upload(which: "light" | "dark", file: File) {
    setUploadBusy(which);
    setErr(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "TRUSTED_COMPANIES");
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
      if (which === "light") setLogoLight(url);
      else setLogoDark(url);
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
      const a = locToApi(altText);
      if (!n.az) {
        setErr("AZ ad mütləqdir");
        setBusy(false);
        return;
      }
      if (!logoLight) {
        setErr("Açıq (light) loqo mütləqdir");
        setBusy(false);
        return;
      }
      const body = {
        nameAz: n.az,
        nameEn: n.en,
        nameRu: n.ru,
        altTextAz: a.az || null,
        altTextEn: a.en,
        altTextRu: a.ru,
        logoLight,
        logoDark: logoDark.trim() || null,
        websiteUrl: websiteUrl.trim() || null,
        isActive,
      };

      const url = initial
        ? `/api/admin/trusted-companies/${initial.id}`
        : "/api/admin/trusted-companies";
      const method = initial ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const j = (await res.json()) as { error?: string };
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

  const previewName = name.az || name.en || name.ru || "Şirkət adı";

  return (
    <>
      <ImageUploadModal
        open={libraryLightOpen}
        onClose={() => setLibraryLightOpen(false)}
        folder="TRUSTED_COMPANIES"
        title="Açıq (light) loqo seç"
        onSelect={(url) => {
          setLogoLight(url);
          setLibraryLightOpen(false);
        }}
      />
      <ImageUploadModal
        open={libraryDarkOpen}
        onClose={() => setLibraryDarkOpen(false)}
        folder="TRUSTED_COMPANIES"
        title="Tünd (dark) loqo seç"
        onSelect={(url) => {
          setLogoDark(url);
          setLibraryDarkOpen(false);
        }}
      />
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
        <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              {initial ? "Şirkəti redaktə et" : "Yeni şirkət"}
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
            <LocalizedInput
              label="Ad"
              value={name}
              onChange={setName}
              showEmptyIndicator
            />
            <LocalizedInput
              label="Alt mətn (SEO / a11y, boşdursa addan götürülür)"
              value={altText}
              onChange={setAltText}
              showEmptyIndicator
            />

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
                Vebsayt (opsional)
              </label>
              <input
                type="url"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              Aktiv (ana səhifədə göstər)
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="mb-1 text-sm font-medium text-gray-700 dark:text-gray-200">
                  Açıq (light) loqo *
                </p>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/svg+xml,image/avif"
                    disabled={uploadBusy !== null}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void upload("light", f);
                      e.target.value = "";
                    }}
                  />
                  <button
                    type="button"
                    className="rounded-lg border border-gray-300 px-2 py-1 text-xs dark:border-gray-600"
                    onClick={() => setLibraryLightOpen(true)}
                  >
                    Kitabxana
                  </button>
                </div>
                {logoLight ? (
                  <div className="mt-2 flex h-16 items-center justify-center rounded-lg bg-white p-2 ring-1 ring-gray-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={logoLight}
                      alt=""
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                ) : null}
              </div>
              <div>
                <p className="mb-1 text-sm font-medium text-gray-700 dark:text-gray-200">
                  Tünd (dark mode) loqo (opsional)
                </p>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/svg+xml,image/avif"
                    disabled={uploadBusy !== null}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void upload("dark", f);
                      e.target.value = "";
                    }}
                  />
                  <button
                    type="button"
                    className="rounded-lg border border-gray-300 px-2 py-1 text-xs dark:border-gray-600"
                    onClick={() => setLibraryDarkOpen(true)}
                  >
                    Kitabxana
                  </button>
                </div>
                {logoDark ? (
                  <div className="mt-2 flex h-16 items-center justify-center rounded-lg bg-gray-900 p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={logoDark}
                      alt=""
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                ) : null}
              </div>
            </div>

            <div className="rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-600">
              <p className="mb-2 text-xs font-semibold uppercase text-gray-500">
                Önizləmə (açıq / tünd fon)
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex h-20 items-center justify-center rounded-lg bg-white ring-1 ring-gray-200">
                  {logoLight ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={logoLight}
                      alt={previewName}
                      className="max-h-12 max-w-[80%] object-contain grayscale transition hover:grayscale-0"
                    />
                  ) : (
                    <span className="text-sm text-gray-400">{previewName}</span>
                  )}
                </div>
                <div className="flex h-20 items-center justify-center rounded-lg bg-gray-900">
                  {logoDark || logoLight ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={logoDark || logoLight}
                      alt={previewName}
                      className="max-h-12 max-w-[80%] object-contain grayscale transition hover:grayscale-0"
                    />
                  ) : (
                    <span className="text-sm text-gray-500">{previewName}</span>
                  )}
                </div>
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
