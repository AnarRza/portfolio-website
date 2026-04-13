/**
 * @file gdpr-public.ts
 * @description DTO for localized GDPR banner payload consumed by the client banner.
 *
 * WHY: Keeps server→client contract explicit and locale-resolved in one place.
 * HOW: Built in `gdprService.getGdprConfigForPublic`.
 * ALTERNATIVES: Inline types in layout (rejected: reuse in tests).
 *
 * @dependencies none
 * @sideEffects none
 */

export type GdprBannerPosition = "bottom" | "bottom-left" | "bottom-right";

export type PublicGdprBannerDto = {
  bannerActive: boolean;
  bannerPosition: GdprBannerPosition;
  title: string;
  description: string;
  necessaryLabel: string;
  necessaryDesc: string;
  analyticsLabel: string;
  analyticsDesc: string;
  marketingLabel: string;
  marketingDesc: string;
  updatedAt: string;
};
