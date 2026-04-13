/**
 * @file page.tsx — /[locale]/admin/media
 * @description Server entry for Media Library: auth gate + initial stats/list via `mediaService`.
 *
 * WHY: First paint gets real counts + first grid page without client-side waterfall.
 * HOW: `getSession` redirect; `Promise.all` stats + list query defaults.
 * ALTERNATIVES: Client-only first fetch (rejected: slower TTFB for admins).
 *
 * @dependencies next/navigation, @/lib/auth/session, @/lib/services/media.service
 * @sideEffects none (read-only)
 */

import { redirect } from "next/navigation";

import { hasPermission } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";
import { mediaService } from "@/lib/services/media.service";

import MediaClient from "./MediaClient";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage({
  params,
}: {
  params: { locale: string };
}) {
  const session = await getSession();
  if (!session?.adminId || !hasPermission(session.role, "media", "read")) {
    redirect(`/${params.locale}/admin/login`);
  }

  const listRaw = {
    limit: 24,
    sortBy: "createdAt",
    sortDir: "desc",
  };

  const [stats, list] = await Promise.all([
    mediaService.getMediaStats(),
    mediaService.getMediaFiles(listRaw),
  ]);

  if (list.ok === false) {
    throw new Error(list.error);
  }

  return (
    <MediaClient
      locale={params.locale}
      initialStats={{
        totalCount: stats.totalCount,
        totalSize: stats.totalSize,
        thisMonth: stats.thisMonth,
        folderCounts: stats.folderCounts,
      }}
      initialItems={list.data}
      initialNextCursor={list.nextCursor}
      initialHasMore={list.hasMore}
    />
  );
}
