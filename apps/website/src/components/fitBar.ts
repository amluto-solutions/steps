import { useLayoutEffect, type RefObject } from "react";

/**
 * What doesn't fit in the header leaves it: everything that can is also in the "⋮" menu. Measured,
 * not set by screen width, as the words differ in length across 38 languages. Elements marked
 * data-fit="n" leave in that order, lowest first, until the bar stops overflowing.
 */
export function fitBar(bar: HTMLElement) {
  const items = [...bar.querySelectorAll<HTMLElement>("[data-fit]")].sort(
    (a, b) => Number(a.dataset.fit) - Number(b.dataset.fit),
  );
  for (const item of items) delete item.dataset.fitOut;
  for (const item of items) {
    if (bar.scrollWidth <= bar.clientWidth) return;
    item.dataset.fitOut = "";
  }
}

/** Fits the bar before the first paint, on every change of width, and once the fonts are in. */
export function useFitBar(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const bar = ref.current;
    if (!bar) return undefined;
    const fit = () => fitBar(bar);
    fit();
    void document.fonts?.ready.then(fit);
    if (typeof ResizeObserver !== "function") return undefined;
    const observer = new ResizeObserver(fit);
    observer.observe(bar);
    return () => observer.disconnect();
  }, [ref]);
}
