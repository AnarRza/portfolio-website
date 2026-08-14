import React from "react";
import { cn } from "@/lib/cn";
import { serviceIcons, FallbackIcon, type ServiceIconKey } from "@/lib/icons/service-icons";
import Link from "next/link";
import { useTranslations } from "next-intl";

type ServicesProps = {
  services: any[];
  settings: any;
  locale: string;
};

export default function Services({ services, settings, locale }: ServicesProps) {
  const t = useTranslations("Common");
  
  if (!settings?.isSectionVisible || !services || services.length === 0) {
    return null;
  }

  const activeServices = services.filter((s) => s.isActive).sort((a, b) => a.order - b.order);
  
  if (activeServices.length === 0) {
    return null;
  }

  // Loc helper
  const loc = (obj: any, locStr: string, field: string) => {
    if (!obj) return null;
    const val = obj[`${field}${locStr.charAt(0).toUpperCase() + locStr.slice(1)}`];
    return val || obj[`${field}Az`] || null;
  };

  const getStyleClass = (style: string) => {
    switch (style) {
      case "elevated":
        return "bg-white dark:bg-zinc-900 shadow-ds-md border-transparent";
      case "soft":
        return "bg-[color-mix(in_srgb,var(--color-primary)_4%,transparent)] dark:bg-zinc-800/50 border-transparent";
      case "bordered":
      default:
        return "bg-transparent border-[var(--ds-color-border)] dark:border-zinc-800";
    }
  };

  const desktopCols = settings.columnsDesktop || 3;
  const tabletCols = settings.columnsTablet || 2;
  
  // grid items-start allows cards to size by content rather than stretching to the tallest row
  const gridClass = `grid grid-cols-1 md:grid-cols-${tabletCols} lg:grid-cols-${desktopCols} gap-6 md:gap-8 items-start`;

  return (
    <section aria-labelledby="services-heading" className="w-full py-20 md:py-32">
      <div className="container mx-auto px-4 md:px-6">
        {/* Header Block - Left aligned */}
        <div className="mb-12 md:mb-16 text-left max-w-3xl">
          {loc(settings, locale, 'eyebrow') && (
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)] mb-3">
              {loc(settings, locale, 'eyebrow')}
            </p>
          )}
          <h2 id="services-heading" className="font-sans text-3xl md:text-5xl font-bold leading-tight text-[var(--color-primary)] dark:text-white mb-6">
            {loc(settings, locale, 'heading')}
          </h2>
          {loc(settings, locale, 'subheading') && (
            <p className="font-sans text-lg md:text-xl text-[var(--color-text-muted)] leading-relaxed">
              {loc(settings, locale, 'subheading')}
            </p>
          )}
        </div>

        {/* Bento Grid */}
        <div className={gridClass}>
          {activeServices.map((service, idx) => {
            // Respect the emphasis setting instead of a standalone boolean
            const emphasis = service.emphasis || "standard";
            // In case DB wasn't fully synced or featuredEnabled is false globally:
            const isFeatured = settings.featuredEnabled && emphasis === "featured";
            const isHighlighted = emphasis === "highlighted";

            const Icon = serviceIcons[service.iconKey as ServiceIconKey] || FallbackIcon;
            
            // Highlighted variant: border primary/20
            const highlightedClass = isHighlighted ? "border-[color-mix(in_srgb,var(--color-primary)_20%,transparent)] dark:border-[color-mix(in_srgb,var(--color-primary)_30%,transparent)]" : "";
            
            // Featured variant: span 2, gradient background
            const featuredClass = isFeatured ? "md:col-span-2 bg-gradient-to-br from-[color-mix(in_srgb,var(--color-accent)_5%,transparent)] to-transparent border-[color-mix(in_srgb,var(--color-accent)_20%,transparent)]" : "";
            
            const baseCardClass = cn(
              "group relative flex flex-col rounded-ds-2xl border transition-all duration-200 ease-out h-full",
              "p-6 md:p-8 hover:-translate-y-[3px] hover:shadow-ds hover:border-[color-mix(in_srgb,var(--color-primary)_30%,transparent)]",
              isFeatured ? featuredClass : getStyleClass(settings.cardStyle),
              isHighlighted && !isFeatured && highlightedClass
            );

            const categoryBadge = loc(service, locale, 'category');
            // old fallback badge
            const legacyBadge = loc(service, locale, 'badgeLabel');
            const finalBadge = categoryBadge || legacyBadge;
            
            // Determine icon background:
            // Highlighted: "bir pillə doymuş" -> e.g. primary/15 instead of primary/8
            // Featured: accent/15
            let iconBgClass = "bg-[var(--ds-color-bg-elevated)] text-[var(--color-text-muted)] border dark:border-zinc-700";
            if (service.iconAccent === 'primary' || isHighlighted || isFeatured) {
              if (isFeatured) {
                iconBgClass = "bg-[color-mix(in_srgb,var(--color-accent)_15%,transparent)] text-[var(--color-accent)]";
              } else if (isHighlighted) {
                iconBgClass = "bg-[color-mix(in_srgb,var(--color-primary)_15%,transparent)] text-[var(--color-primary)] dark:bg-zinc-800 dark:text-white border-transparent";
              } else {
                iconBgClass = "bg-[color-mix(in_srgb,var(--color-primary)_8%,transparent)] text-[var(--color-primary)] dark:bg-zinc-800 dark:text-white border-transparent";
              }
            }
            
            const bulletsLocStr = `${locale.charAt(0).toUpperCase()}${locale.slice(1)}`;
            const bulletsArray = service[`bullets${bulletsLocStr}`] || service.bulletsAz || [];

            // 1) All cards must have linkUrl (fallback to general contact page)
            const resolvedLinkUrl = service.linkUrl || `/${locale}/contact`;

            const cardInner = (
              <>
                {/* Top: Icon + Optional Category Badge */}
                <div className="flex items-start justify-between mb-6">
                  <div 
                    className={cn(
                      "flex size-10 items-center justify-center rounded-xl shrink-0",
                      iconBgClass
                    )}
                    aria-hidden="true"
                  >
                    <Icon className="size-[20px]" strokeWidth={1.75} />
                  </div>
                  
                  {settings.showBadges && finalBadge && (
                    <span className="inline-flex items-center rounded-sm bg-gray-100 dark:bg-zinc-800 px-2 py-1 text-[11.5px] uppercase tracking-[0.08em] font-medium text-gray-600 dark:text-gray-300">
                      {finalBadge}
                    </span>
                  )}
                </div>

                {/* Content */}
                <h3 className={cn(
                  "font-sans font-[650] leading-[1.3] text-[var(--color-primary)] dark:text-white mb-3",
                  isFeatured ? "text-[22px] md:text-[24px]" : "text-[19px] md:text-[20px]"
                )}>
                  {loc(service, locale, 'title')}
                </h3>
                
                <p className="font-sans text-[14.5px] leading-[1.65] text-slate-600 dark:text-slate-300 mb-5">
                  {loc(service, locale, 'description')}
                </p>

                {/* Bullets */}
                {settings.showBullets && bulletsArray.length > 0 && (
                  <ul className="mb-6 space-y-[6px]">
                    {bulletsArray.map((b: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-[13.5px] text-slate-600 dark:text-slate-300">
                        <span className="mt-[6px] block h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-primary)] opacity-60" />
                        <span className="leading-snug">{b}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Metric Block for Featured/Highlighted */}
                {(isFeatured || (isHighlighted && service.metricValue)) && service.metricValue && (
                  <div className="mb-6 mt-auto">
                    <div className="text-[30px] md:text-[32px] font-bold text-[var(--color-primary)] dark:text-white leading-none mb-1">
                      {service.metricValue}
                    </div>
                    {loc(service, locale, 'metricLabel') && (
                      <div className="text-[13px] text-slate-500 dark:text-slate-400">
                        {loc(service, locale, 'metricLabel')}
                      </div>
                    )}
                  </div>
                )}

                {/* Always render link footer to fix empty gap */}
                <div className={cn("flex items-center text-[14px] font-medium text-[var(--color-primary)] dark:text-white group-hover:text-[var(--color-accent)] transition-colors mt-auto pt-2")}>
                  {loc(service, locale, 'linkLabel') || t("readMore", { fallback: "Ətraflı →" }).replace("→", "").trim()}
                  <span className="ml-1 transition-transform duration-200 group-hover:translate-x-[3px]">→</span>
                </div>
              </>
            );

            const isExternal = resolvedLinkUrl.startsWith('http');
            return (
              <div 
                key={service.id} 
                className={cn(
                  "animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-both @media(prefers-reduced-motion:reduce):animate-none @media(prefers-reduced-motion:reduce):opacity-100 @media(prefers-reduced-motion:reduce):translate-y-0", 
                  isFeatured && "md:col-span-2 h-full"
                )}
                style={{ animationDelay: `${idx * 60}ms` }}
              >
                {isExternal ? (
                  <a 
                    href={resolvedLinkUrl} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className={cn(baseCardClass, "outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 cursor-pointer")}
                  >
                    {cardInner}
                  </a>
                ) : (
                  <Link 
                    href={resolvedLinkUrl}
                    className={cn(baseCardClass, "outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 cursor-pointer")}
                  >
                    {cardInner}
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
