export type HeroLocalized = { az: string; en: string; ru: string };

export type HeroData = {
  profile?: {
    name: string;
    avatar?: string;
    image?: string;
    yearsExperience?: number;
    projectsCompleted?: number;
  };
  content?: {
    title?: HeroLocalized;
    subtitle?: HeroLocalized;
    bio?: HeroLocalized;
    ctaPrimary?: HeroLocalized;
    ctaSecondary?: HeroLocalized;
    ctaPrimaryUrl?: string;
    ctaSecondaryUrl?: string;
  };
  socialMedia?:
    | {
        github?: string;
        linkedin?: string;
        twitter?: string;
        instagram?: string;
      }
    | Record<string, unknown>[];
};
