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
