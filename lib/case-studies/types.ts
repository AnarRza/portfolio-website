export type CaseStudyRecord = {
  slug: string;
  featured?: boolean;
  filter?: string;
  clientName?: Record<string, string>;
  industry?: Record<string, string>;
  challenge?: Record<string, string>;
  solution?: Record<string, string>;
  results?: Array<Record<string, string>>;
  tools?: string[];
  coverImage?: string;
  excerpt?: Record<string, string>;
};

export type CaseStudiesFile = {
  cases: CaseStudyRecord[];
  title?: Record<string, string>;
  subtitle?: Record<string, string>;
  overline?: Record<string, string>;
};
