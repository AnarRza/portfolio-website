/**
 * @file page.tsx — /admin/settings/navigation
 * @description Server entry: loads navbar + footer singleton rows for the navigation admin workspace.
 *
 * WHY: Keeps Prisma reads on the server; client bundle stays smaller.
 * HOW: `Promise.all` → pass plain JSON clones to `NavigationWorkspace`.
 * ALTERNATIVES: Client-side fetch (rejected: slower first paint + flash).
 *
 * @dependencies @/lib/services/nav-footer.service
 * @sideEffects none
 */

import NavigationWorkspace from "./NavigationWorkspace";
import { navFooterService } from "@/lib/services/nav-footer.service";

export const dynamic = "force-dynamic";

export default async function AdminNavigationSettingsPage() {
  const [navbar, footer] = await Promise.all([
    navFooterService.getNavbarConfig(),
    navFooterService.getFooterConfig(),
  ]);

  return (
    <NavigationWorkspace
      initialNavbar={JSON.parse(JSON.stringify(navbar)) as typeof navbar}
      initialFooter={JSON.parse(JSON.stringify(footer)) as typeof footer}
    />
  );
}
