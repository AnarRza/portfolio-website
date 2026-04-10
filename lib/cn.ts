import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges Tailwind classes safely (later wins) + supports conditional clsx input.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
