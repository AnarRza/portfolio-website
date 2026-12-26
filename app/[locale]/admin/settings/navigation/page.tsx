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
