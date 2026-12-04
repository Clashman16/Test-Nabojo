import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  LOCALE_STORAGE_KEY,
  type LocaleStorage,
  LocaleStore,
} from "@/lib/i18n/LocaleStore";

/** In-memory browser storage. */
class MemoryStorage implements LocaleStorage {
  readonly values = new Map<string, string>();
  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }
}

/** Storage the browser refuses (private browsing). */
class RefusingStorage implements LocaleStorage {
  getItem(): string | null {
    throw new Error("refused");
  }
  setItem(): void {
    throw new Error("refused");
  }
}

describe("LocaleStore", () => {
  let storage: MemoryStorage;
  let store: LocaleStore;

  beforeEach(() => {
    storage = new MemoryStorage();
    store = new LocaleStore(() => storage);
  });

  it("uses French on a first visit", () => {
    expect(store.get()).toBe("fr");
  });

  it("uses French on the server, without storage", () => {
    expect(new LocaleStore(() => null).get()).toBe("fr");
  });

  it("keeps the chosen language for the next visit", () => {
    store.set("en");
    expect(storage.getItem(LOCALE_STORAGE_KEY)).toBe("en");
    expect(new LocaleStore(() => storage).get()).toBe("en");
  });

  it("ignores an unknown stored value", () => {
    storage.setItem(LOCALE_STORAGE_KEY, "de");
    expect(store.get()).toBe("fr");
  });

  it("tells its subscribers, until they unsubscribe", () => {
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    store.set("en");
    unsubscribe();
    store.set("fr");
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("still uses the chosen language when the storage is refused", () => {
    const refused = new LocaleStore(() => new RefusingStorage());
    expect(refused.get()).toBe("fr");
    refused.set("en");
    expect(refused.get()).toBe("en");
  });
});
