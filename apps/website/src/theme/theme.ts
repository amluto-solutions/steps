import { useSyncExternalStore } from "react";

/**
 * Light and dark. The site follows the device until the visitor uses the switch; their choice is
 * <html data-theme> (styles.css) and is kept in localStorage. Choosing the look the device already
 * has forgets it, so the page follows the device again. boot.js does the first paint.
 */
export type Look = "light" | "dark";

export const THEME_KEY = "steps-site-theme";
/** styles.css's --page in each look, for the browser's own bars. */
export const PAGE_COLOUR: Record<Look, string> = { light: "#f4f6f9", dark: "#08101d" };

const DARK_QUERY = "(prefers-color-scheme: dark)";
const deviceQuery = () =>
  typeof window.matchMedia === "function" ? window.matchMedia(DARK_QUERY) : null;
export const deviceLook = (): Look => (deviceQuery()?.matches ? "dark" : "light");

const asLook = (value: unknown): Look | null =>
  value === "light" || value === "dark" ? value : null;

/** What the page shows now. */
export const currentLook = (): Look =>
  asLook(document.documentElement.dataset.theme) ?? deviceLook();

/** Puts a choice (or none) on the page. */
function show(choice: Look | null) {
  const root = document.documentElement;
  if (choice) root.dataset.theme = choice;
  else delete root.dataset.theme;
  document
    .querySelector('meta[name="color-scheme"]')
    ?.setAttribute("content", choice ?? "dark light");
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    // Without a choice each of the two tags has its own look's colour, picked by its media query.
    const own: Look = meta.getAttribute("media")?.includes("dark") ? "dark" : "light";
    meta.setAttribute("content", PAGE_COLOUR[choice ?? own]);
  }
}

const listeners = new Set<() => void>();
const changed = () => listeners.forEach((listener) => listener());

export function chooseLook(look: Look) {
  const choice = look === deviceLook() ? null : look;
  try {
    if (choice) localStorage.setItem(THEME_KEY, choice);
    else localStorage.removeItem(THEME_KEY);
  } catch {
    // Storage switched off: the choice lasts for this page only.
  }
  show(choice);
  changed();
}

/** A choice made in another tab, or while this page sat in the back button's cache. */
function reread() {
  try {
    show(asLook(localStorage.getItem(THEME_KEY)));
  } catch {
    return;
  }
  changed();
}
const onStorage = (event: StorageEvent) => {
  if (event.key === THEME_KEY || event.key === null) reread();
};
const onPageShow = (event: PageTransitionEvent) => {
  if (event.persisted) reread();
};

let watched: MediaQueryList | null = null;
function subscribe(listener: () => void) {
  if (listeners.size === 0) {
    watched = deviceQuery();
    watched?.addEventListener("change", changed);
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", onPageShow);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      watched?.removeEventListener("change", changed);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", onPageShow);
    }
  };
}

/** The look on show, live. */
export const useLook = (): Look => useSyncExternalStore(subscribe, currentLook);
