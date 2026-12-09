import { useSyncExternalStore } from "react";

/**
 * Whether pronunciation guides are shown (SPEC.md §5, "Pronunciation
 * guides"). Off by default, the owner's call in the Dec 2026 pass: cards lead
 * with the words, and the sound-it-out spelling is one switch away in the nav
 * drawer.
 *
 * A display preference for this device, kept in localStorage like the
 * onboarding flag (onboarding.ts) rather than synced: it says how this screen
 * should look, not something about the traveller. Signing out leaves it alone.
 */

/** Fixed internal key, deliberately not derived from `brand.name`. */
const KEY = "show-pronunciation-v1";

const listeners = new Set<() => void>();

/** The value to use when storage is blocked (private mode, policy). */
let memory = false;

function read(): boolean {
  try {
    return localStorage.getItem(KEY) === "on";
  } catch {
    return memory;
  }
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  // The switch flipped in another tab.
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null) onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/**
 * The server can't see the preference, so it renders the default (off). A
 * device that turned the guides on shows them right after hydration.
 */
export function useShowPronunciation(): boolean {
  return useSyncExternalStore(subscribe, read, () => false);
}

export function setShowPronunciation(on: boolean) {
  memory = on;
  try {
    if (on) localStorage.setItem(KEY, "on");
    else localStorage.removeItem(KEY);
  } catch {
    // Storage blocked: the in-memory value lasts until the page reloads.
  }
  for (const listener of listeners) listener();
}
