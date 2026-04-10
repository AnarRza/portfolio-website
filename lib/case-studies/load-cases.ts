import { getCaseStudiesResolved } from "@/lib/marketing/site-config-marketing";
import { DEFAULT_CASE_STUDIES } from "@/lib/marketing/default-home-data";

export type { CaseStudiesFile, CaseStudyRecord } from "./types";

export async function loadCaseStudiesDoc() {
  return getCaseStudiesResolved();
}

export function loadCaseStudiesDocSync() {
  return DEFAULT_CASE_STUDIES;
}

export function getCaseBySlug(
  doc: import("./types").CaseStudiesFile,
  slug: string,
): import("./types").CaseStudyRecord | undefined {
  return doc.cases?.find((c) => c.slug === slug);
}
