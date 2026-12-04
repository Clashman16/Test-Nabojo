import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/Locale";

/** The part of the browser storage (localStorage) the store needs. */
export interface LocaleStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** Key of the language in the browser storage. */
export const LOCALE_STORAGE_KEY = "interface-language";

/**
 * Language chosen by the author, kept in the browser between visits.
 * Its subscribers are told when it changes (React reads it with useSyncExternalStore).
 * The storage is read on each call: it does not exist on the server,
 * and the browser may refuse it (private browsing): French is then used.
 */
export class LocaleStore {
  private readonly listeners = new Set<() => void>();
  /** Chosen during this visit: used even if the storage refused it. */
  private chosen: Locale | null = null;

  constructor(private readonly storage: () => LocaleStorage | null) {}

  readonly get = (): Locale => {
    if (this.chosen !== null) {
      return this.chosen;
    }
    try {
      const stored = this.storage()?.getItem(LOCALE_STORAGE_KEY);
      return isLocale(stored) ? stored : DEFAULT_LOCALE;
    } catch {
      return DEFAULT_LOCALE;
    }
  };

  set(locale: Locale): void {
    this.chosen = locale;
    try {
      this.storage()?.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // Not kept for the next visit, but still used now
    }
    this.listeners.forEach((listener) => listener());
  }

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
}
