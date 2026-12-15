import { useSyncExternalStore } from "react";

/** Minimal observable state container compatible with React's useSyncExternalStore. */
export abstract class Store<S> {
  private listeners = new Set<() => void>();
  constructor(protected state: S) {}

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  getSnapshot = (): S => this.state;

  protected set(next: S): void {
    if (Object.is(next, this.state)) return;
    this.state = next;
    this.onChange(next);
    this.listeners.forEach((l) => l());
  }
  protected patch(partial: Partial<S>): void { this.set({ ...this.state, ...partial }); }
  protected onChange(_next: S): void {}
}

export function useStore<S>(store: Store<S>): S {
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
}
