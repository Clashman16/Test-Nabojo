import type { Locale } from "@/lib/i18n/Locale";
import type { Messages } from "@/lib/i18n/Messages";
import { en } from "@/lib/i18n/translations/en";
import { fr } from "@/lib/i18n/translations/fr";

/** Texts of the interface, by language. */
export const MESSAGES: Readonly<Record<Locale, Messages>> = { fr, en };

/** Formats a number for a language, e.g. 1000 → "1 000" (fr) or "1,000" (en). */
export function formatNumber(value: number, locale: Locale): string {
  return value.toLocaleString(locale === "fr" ? "fr-FR" : "en-US");
}
