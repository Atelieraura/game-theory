import { Store } from "./Store";

/** A Store mirrored to localStorage. Storage failures (private mode, quota) never throw. */
export abstract class PersistentStore<S extends object> extends Store<S> {
  constructor(private readonly storageKey: string, defaults: S) {
    super(PersistentStore.load(storageKey, defaults));
  }

  private static load<T extends object>(key: string, defaults: T): T {
    try {
      const raw = localStorage.getItem(key);
      return raw ? { ...defaults, ...(JSON.parse(raw) as Partial<T>) } : defaults;
    } catch { return defaults; }
  }

  protected override onChange(next: S): void {
    try { localStorage.setItem(this.storageKey, JSON.stringify(next)); } catch { /* ignore */ }
  }
}
