"use client";

import {
  createContext,
  type ReactNode,
  use,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/Locale";
import { LocaleStore } from "@/lib/i18n/LocaleStore";
import type { Messages } from "@/lib/i18n/Messages";
import { formatNumber, MESSAGES } from "@/lib/i18n/translations";

/** What a component needs to show the interface in the chosen language. */
export interface I18n {
  readonly locale: Locale;
  readonly messages: Messages;
  readonly setLocale: (locale: Locale) => void;
  /** Formats a number the way of the language, e.g. 1 000 or 1,000. */
  readonly formatNumber: (value: number) => string;
}

const I18nContext = createContext<I18n | null>(null);

const store = new LocaleStore(() =>
  typeof window === "undefined" ? null : window.localStorage,
);

/** The server knows nothing of the browser storage: it renders in French. */
const serverLocale = () => DEFAULT_LOCALE;

/**
 * Gives the whole interface its language. The server and the first render use French,
 * then the language stored in the browser, so that both renders match (hydration).
 */
export function I18nProvider({ children }: { readonly children: ReactNode }) {
  const locale = useSyncExternalStore(store.subscribe, store.get, serverLocale);
  const value = useMemo<I18n>(
    () => ({
      locale,
      messages: MESSAGES[locale],
      setLocale: (next) => store.set(next),
      formatNumber: (number) => formatNumber(number, locale),
    }),
    [locale],
  );

  // The language of the page, for screen readers, and the title of the tab
  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = MESSAGES[locale].page.title;
  }, [locale]);

  return <I18nContext value={value}>{children}</I18nContext>;
}

/** Messages and language of the interface; only inside I18nProvider. */
export function useI18n(): I18n {
  const i18n = use(I18nContext);
  if (i18n === null) {
    throw new Error("useI18n must be used inside an I18nProvider");
  }
  return i18n;
}
