"use client";

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Admin blog index — stats, search, status filter, table, bulk actions, pagination (10/page).
// ⚡ WHY THIS APPROACH: GET `/api/admin/blog` with query params; global stats + server-sliced rows (portfolio-scale OK today).
// 🔄 ALTERNATIVES: Prisma `count`/`aggregate` in DB (better at very large scale); client-side slice (rejected: double payload).
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FaChevronLeft,
  FaChevronRight,
  FaEdit,
  FaEye,
  FaPlus,
  FaSearch,
  FaTrash,
} from "react-icons/fa";

import { useToast } from "@/components/ToastProvider";
import { cn } from "@/lib/cn";

const PAGE_SIZE = 10;

export type AdminBlogListRow = {
  id: string;
  slug: { az: string; en: string; ru: string };
  title: Record<string, unknown>;
  excerpt: Record<string, unknown>;
  coverImage: string;
  published?: boolean;
  publishedAt: string;
  createdAt?: string;
  updatedAt?: string;
  viewCount?: number;
  category: string;
};

type StatusFilter = "all" | "published" | "draft";

type ListApiResponse = {
  posts?: AdminBlogListRow[];
  total?: number;
  page?: number;
  limit?: number;
  stats?: {
    total: number;
    published: number;
    drafts: number;
    views: number;
  };
};

function pickLocalized(blob: unknown, loc: string): string {
  if (typeof blob === "string") return blob;
  if (blob && typeof blob === "object" && !Array.isArray(blob)) {
    const o = blob as Record<string, unknown>;
    const v = o[loc] ?? o.az ?? o.en ?? o.ru;
    return typeof v === "string" ? v : "";
  }
  return "";
}

function rowStatus(post: AdminBlogListRow): "published" | "draft" {
  return post.published === true ? "published" : "draft";
}

function statusLabel(s: ReturnType<typeof rowStatus>): string {
  return s === "published" ? "Dərc olundu" : "Qaralama";
}

type Props = {
  locale: string;
};

export default function BlogAdminListTab({ locale }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [posts, setPosts] = useState<AdminBlogListRow[]>([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState<ListApiResponse["stats"]>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === "") {
      setDebouncedSearch("");
      setPage(1);
      return;
    }
    const t = setTimeout(() => {
      setDebouncedSearch(trimmed);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_SIZE),
        status: statusFilter,
        search: debouncedSearch,
      });
      const res = await fetch(`/api/admin/blog?${params.toString()}`, {
        credentials: "include",
      });
      if (!res.ok) {
        toast("Məqalələr yüklənmədi", "error");
        setPosts([]);
        setTotal(0);
        return;
      }
      const data = (await res.json()) as ListApiResponse;
      setPosts(data.posts ?? []);
      setTotal(typeof data.total === "number" ? data.total : 0);
      setStats(data.stats ?? null);
    } catch {
      toast("Şəbəkə xətası", "error");
      setPosts([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, debouncedSearch, toast]);

  useEffect(() => {
    void fetchList();
  }, [fetchList]);

  useEffect(() => {
    setSelected(new Set());
  }, [page, statusFilter, debouncedSearch]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  useEffect(() => {
    setPage((p) => Math.min(Math.max(1, p), totalPages));
  }, [totalPages]);

  const effectivePage = Math.min(Math.max(1, page), totalPages);

  const pageRows = posts;
  const pageIds = pageRows.map((r) => r.id);
  const allPageSelected =
    pageIds.length > 0 && pageIds.every((id) => selected.has(id));

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  };

  const toggleSelectAllPage = () => {
    setSelected((prev) => {
      const n = new Set(prev);
      if (allPageSelected) {
        for (const id of pageIds) n.delete(id);
      } else {
        for (const id of pageIds) n.add(id);
      }
      return n;
    });
  };

  const runBulk = useCallback(
    async (action: "publish" | "unpublish" | "delete") => {
      const ids = [...selected];
      if (!ids.length) {
        toast("Heç bir sətir seçilməyib", "info");
        return;
      }
      if (action === "delete") {
        if (
          !confirm(
            `${ids.length} məqaləni silmək istədiyinizə əminsiniz? Bu əməliyyat geri qaytarılmır.`,
          )
        ) {
          return;
        }
      }
      setBusy(true);
      try {
        const res = await fetch("/api/admin/blog", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ action, ids }),
        });
        if (!res.ok) {
          toast("Əməliyyat alınmadı", "error");
          return;
        }
        toast("Əməliyyat tamamlandı", "success");
        setSelected(new Set());
        await fetchList();
      } catch {
        toast("Şəbəkə xətası", "error");
      } finally {
        setBusy(false);
      }
    },
    [fetchList, selected, toast],
  );

  const deleteOne = async (id: string) => {
    if (!confirm("Bu məqaləni silmək istədiyinizə əminsiniz?")) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/blog/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) {
        toast("Silinmədi", "error");
        return;
      }
      toast("Silindi", "success");
      setSelected((p) => {
        const n = new Set(p);
        n.delete(id);
        return n;
      });
      await fetchList();
    } catch {
      toast("Şəbəkə xətası", "error");
    } finally {
      setBusy(false);
    }
  };

  const slugFor = (post: AdminBlogListRow) =>
    post.slug[locale as keyof typeof post.slug] ?? post.slug.az;

  const rowDate = (post: AdminBlogListRow) =>
    post.updatedAt ?? post.createdAt ?? post.publishedAt;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Blog Məqalələri
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Məqalələri idarə edin, süzün və dərc edin
          </p>
        </div>
        <button
          type="button"
          onClick={() => router.push(`/${locale}/admin/blog/new`)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <FaPlus className="h-3.5 w-3.5" aria-hidden />
          + Yeni məqalə
        </button>
      </div>

      <div
        className={cn(
          "grid grid-cols-2 gap-3 sm:grid-cols-4",
          loading && !stats && "animate-pulse opacity-70",
        )}
      >
        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <p className="text-xs font-medium uppercase text-gray-500">Ümumi</p>
          <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
            {stats?.total ?? "—"}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <p className="text-xs font-medium uppercase text-gray-500">
            Dərc olunub
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">
            {stats?.published ?? "—"}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <p className="text-xs font-medium uppercase text-gray-500">Qaralama</p>
          <p className="mt-1 text-2xl font-bold text-amber-600">
            {stats?.drafts ?? "—"}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <p className="text-xs font-medium uppercase text-gray-500">Baxış</p>
          <p className="mt-1 text-2xl font-bold text-blue-600">
            {stats?.views != null
              ? new Intl.NumberFormat("az-AZ").format(stats.views)
              : "—"}
          </p>
        </div>
      </div>

      {selected.size > 0 ? (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 dark:border-blue-900 dark:bg-blue-950/40">
          <span className="text-sm font-medium text-gray-800 dark:text-gray-100">
            Seçilib: {selected.size}
          </span>
          <button
            type="button"
            disabled={busy}
            onClick={() => runBulk("publish")}
            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            Seçilənləri dərc et
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => runBulk("unpublish")}
            className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-800 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700 disabled:opacity-50"
          >
            Dərcdən çıxar
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => runBulk("delete")}
            className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            Seçilənləri sil
          </button>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
        <div className="relative min-w-0 flex-1">
          <FaSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            placeholder="Başlıq və ya xülasəyə görə axtar..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as StatusFilter);
              setPage(1);
            }}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
          >
            <option value="all">Hamısı</option>
            <option value="published">Dərc olunub</option>
            <option value="draft">Qaralama</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow dark:border-gray-700 dark:bg-gray-800">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-gray-50 text-xs font-semibold uppercase text-gray-600 dark:bg-gray-900 dark:text-gray-300">
              <tr>
                <th className="w-10 px-3 py-3">
                  <input
                    type="checkbox"
                    checked={allPageSelected}
                    onChange={toggleSelectAllPage}
                    disabled={loading || pageRows.length === 0}
                    aria-label="Cari səhifədə hamısını seç"
                  />
                </th>
                <th className="w-14 px-2 py-3">Örtük</th>
                <th className="px-3 py-3">Başlıq</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Baxış</th>
                <th className="px-3 py-3">Tarix</th>
                <th className="px-3 py-3 text-right">Əməliyyat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-gray-500 dark:text-gray-400"
                  >
                    Yüklənir...
                  </td>
                </tr>
              ) : pageRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-gray-500 dark:text-gray-400"
                  >
                    Məqalə tapılmadı
                  </td>
                </tr>
              ) : (
                pageRows.map((post) => {
                  const st = rowStatus(post);
                  return (
                    <tr
                      key={post.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-900/50"
                    >
                      <td className="px-3 py-3 align-middle">
                        <input
                          type="checkbox"
                          checked={selected.has(post.id)}
                          onChange={() => toggleSelect(post.id)}
                          aria-label="Sətir seç"
                        />
                      </td>
                      <td className="px-2 py-3 align-middle">
                        <div className="relative h-10 w-10 overflow-hidden rounded-md bg-gray-100 dark:bg-gray-700">
                          {post.coverImage ? (
                            <Image
                              src={post.coverImage}
                              alt=""
                              fill
                              className="object-cover"
                              sizes="40px"
                              unoptimized
                            />
                          ) : null}
                        </div>
                      </td>
                      <td className="max-w-xs px-3 py-3 align-middle">
                        <p className="line-clamp-2 font-medium text-gray-900 dark:text-white">
                          {pickLocalized(post.title, locale) || "—"}
                        </p>
                      </td>
                      <td className="px-3 py-3 align-middle">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
                            st === "published" &&
                              "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
                            st === "draft" &&
                              "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200",
                          )}
                        >
                          {statusLabel(st)}
                        </span>
                      </td>
                      <td className="px-3 py-3 align-middle tabular-nums text-gray-700 dark:text-gray-200">
                        {new Intl.NumberFormat("az-AZ").format(
                          post.viewCount ?? 0,
                        )}
                      </td>
                      <td className="px-3 py-3 align-middle text-gray-600 dark:text-gray-300">
                        {new Date(rowDate(post)).toLocaleDateString("az-AZ")}
                      </td>
                      <td className="px-3 py-3 align-middle text-right">
                        <button
                          type="button"
                          onClick={() =>
                            router.push(
                              `/${locale}/admin/blog/${post.id}/edit`,
                            )
                          }
                          className="mr-2 inline-flex rounded p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30"
                          title="Redaktə"
                        >
                          <FaEdit className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            window.open(
                              `/${locale}/blog/${encodeURIComponent(slugFor(post))}?preview=true`,
                              "_blank",
                              "noopener,noreferrer",
                            )
                          }
                          className="mr-2 inline-flex rounded p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30"
                          title="Önizləmə"
                        >
                          <FaEye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteOne(post.id)}
                          disabled={busy}
                          className="inline-flex rounded p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-50 dark:hover:bg-red-900/30"
                          title="Sil"
                        >
                          <FaTrash className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 px-4 py-3 text-sm dark:border-gray-700">
          <p className="text-gray-600 dark:text-gray-300">
            {total === 0
              ? "0 nəticə"
              : `${(effectivePage - 1) * PAGE_SIZE + 1}–${Math.min(
                  effectivePage * PAGE_SIZE,
                  total,
                )} / ${total}`}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={effectivePage <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 disabled:opacity-40 dark:border-gray-600"
            >
              <FaChevronLeft className="h-3 w-3" />
              Əvvəl
            </button>
            <span className="tabular-nums text-gray-700 dark:text-gray-200">
              {effectivePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={effectivePage >= totalPages || loading}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 disabled:opacity-40 dark:border-gray-600"
            >
              Sonra
              <FaChevronRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
