import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import { locales } from "@/i18n/routing";
import { getEnv } from "@/lib/env";
import { randomBytes } from "crypto";

export class NewsletterValidationError extends Error {
  constructor(public readonly zodError: ZodError) {
    super("Newsletter validation failed");
    this.name = "NewsletterValidationError";
  }
}

export function siteBaseUrl(): string {
  return getEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
}

export function confirmExpiresMs(): number {
  const raw = getEnv().NEWSLETTER_CONFIRM_EXPIRES_HOURS;
  const hours = typeof raw === "number" && !Number.isNaN(raw) ? raw : 24;
  return hours * 60 * 60 * 1000;
}

export function revalidateNewsletterAdmin(): void {
  for (const loc of locales) {
    revalidatePath(`/${loc}/admin/newsletter`);
  }
}

export function newToken(): string {
  return randomBytes(24).toString("hex");
}
