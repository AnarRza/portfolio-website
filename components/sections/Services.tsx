import React from "react";
import { cn } from "@/lib/utils/cn";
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
  
  const gridClass = `grid grid-cols-1 md:grid-cols-${tabletCols} lg:grid-cols-${desktopCols} gap-6 md:gap-8`;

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

        {/* Grid - auto-rows: 1fr ensures equal height */}
        <div className={cn(gridClass, "auto-rows-[1fr]")}>
          {activeServices.map((service, idx) => {
            const isFeatured = settings.featuredEnabled && service.isFeatured;
            const Icon = serviceIcons[service.iconKey as ServiceIconKey] || FallbackIcon;
            
            // Layout logic
            const featuredClass = isFeatured ? "md:col-span-2 bg-gradient-to-br from-[color-mix(in_srgb,var(--color-accent)_5%,transparent)] to-transparent border-[color-mix(in_srgb,var(--color-accent)_20%,transparent)]" : "";
            
            // If featured, we override some base styles but keep structure
            const baseCardClass = cn(
              "group relative flex flex-col rounded-ds-2xl border transition-all duration-200 ease-out",
              "p-6 md:p-8 hover:-translate-y-[3px] hover:shadow-ds hover:border-[color-mix(in_srgb,var(--color-primary)_30%,transparent)]",
              isFeatured ? featuredClass : getStyleClass(settings.cardStyle)
            );

            const badgeText = loc(service, locale, 'badgeLabel');
            
            const cardInner = (
              <>
                {/* Top: Icon + Optional Badge */}
                <div className="flex items-start justify-between mb-6">
                  <div 
                    className={cn(
                      "flex size-11 items-center justify-center rounded-ds-2xl shrink-0",
                      service.iconAccent === 'primary' 
                        ? "bg-[color-mix(in_srgb,var(--color-primary)_8%,transparent)] text-[var(--color-primary)] dark:bg-zinc-800 dark:text-white" 
                        : "bg-[var(--ds-color-bg-elevated)] text-[var(--color-text-muted)] border dark:border-zinc-700"
                    )}
                    aria-hidden="true"
                  >
                    <Icon className="size-[22px]" strokeWidth={1.75} />
                  </div>
                  
                  {settings.showBadges && badgeText && (
                    <span className="inline-flex items-center rounded-full bg-[color-mix(in_srgb,var(--color-accent)_12%,transparent)] px-3 py-1 text-xs font-medium text-[var(--color-accent)]">
                      {badgeText}
                    </span>
                  )}
                </div>

                {/* Content */}
                <h3 className={cn(
                  "font-sans font-semibold leading-[1.35] text-[var(--color-primary)] dark:text-white mb-3",
                  isFeatured ? "text-[20px] md:text-[22px]" : "text-[17px] md:text-[18px]"
                )}>
                  {loc(service, locale, 'title')}
                </h3>
                
                <p className={cn(
                  "font-sans text-[14px] md:text-[15px] leading-[1.6] text-slate-600 dark:text-slate-300 mb-6",
                  // ensure 4.5:1 contrast - slate-600 on white is 5.2:1, slate-300 on zinc-900 is ~9:1
                )}>
                  {loc(service, locale, 'description')}
                </p>

                {/* Metric Block for Featured */}
                {isFeatured && service.metricValue && (
                  <div className="mb-6 mt-auto">
                    <div className="text-[28px] md:text-[32px] font-bold text-[var(--color-primary)] dark:text-white leading-none mb-1">
                      {service.metricValue}
                    </div>
                    {loc(service, locale, 'metricLabel') && (
                      <div className="text-[13px] text-slate-500 dark:text-slate-400">
                        {loc(service, locale, 'metricLabel')}
                      </div>
                    )}
                  </div>
                )}

                {/* Link at the bottom */}
                {(service.linkUrl || isFeatured) && (
                  <div className={cn("flex items-center text-[14px] font-medium text-[var(--color-primary)] dark:text-white group-hover:text-[var(--color-accent)] transition-colors", !isFeatured && "mt-auto")}>
                    {loc(service, locale, 'linkLabel') || t("readMore", { fallback: "Ətraflı" })}
                    <span className="ml-1 transition-transform duration-200 group-hover:translate-x-[3px]">→</span>
                  </div>
                )}
              </>
            );

            // Wrap in A tag if link exists
            if (service.linkUrl) {
              const isExternal = service.linkUrl.startsWith('http');
              return (
                <div 
                  key={service.id} 
                  className={cn(
                    "animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-both @media(prefers-reduced-motion:reduce):animate-none @media(prefers-reduced-motion:reduce):opacity-100 @media(prefers-reduced-motion:reduce):translate-y-0", 
                    isFeatured && "md:col-span-2"
                  )}
                  style={{ animationDelay: `${idx * 60}ms` }}
                >
                  {isExternal ? (
                    <a 
                      href={service.linkUrl} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className={cn(baseCardClass, "h-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 cursor-pointer")}
                    >
                      {cardInner}
                    </a>
                  ) : (
                    <Link 
                      href={service.linkUrl}
                      className={cn(baseCardClass, "h-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 cursor-pointer")}
                    >
                      {cardInner}
                    </Link>
                  )}
                </div>
              );
            }

            return (
              <div 
                key={service.id}
                className={cn(
                  baseCardClass,
                  "animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-both @media(prefers-reduced-motion:reduce):animate-none @media(prefers-reduced-motion:reduce):opacity-100 @media(prefers-reduced-motion:reduce):translate-y-0"
                )}
                style={{ animationDelay: `${idx * 60}ms` }}
              >
                {cardInner}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
