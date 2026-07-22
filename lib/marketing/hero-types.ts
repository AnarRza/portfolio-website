export type HeroLocalized = { az: string; en: string; ru: string };

export type HeroData = {
  roles?: string[] | Partial<Record<"az" | "en" | "ru", string[]>>;
  profile?: {
    name: string | HeroLocalized;
    avatar?: string;
    image?: string;
    yearsExperience?: number;
    projectsCompleted?: number;
  };
  content?: {
    title?: HeroLocalized | string;
    subtitle?: HeroLocalized | string;
    bio?: HeroLocalized | string;
    ctaPrimary?: HeroLocalized | string;
    ctaSecondary?: HeroLocalized | string;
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
  floatingCards?: {
    icon: string;
    value: string | HeroLocalized;
    label: string | HeroLocalized;
  }[];
};
