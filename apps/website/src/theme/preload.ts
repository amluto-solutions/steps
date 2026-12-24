/** The longest a click waits for the other look's pictures before changing anyway. */
const WAIT_MS = 600;

/**
 * Fetches the other version of every themed picture on screen, so the circle that spreads over
 * the page uncovers the new pictures, not the old ones changing a moment later.
 */
export function preloadOtherLook(): Promise<unknown> {
  const wanted = new Set<string>();
  for (const image of document.querySelectorAll<HTMLImageElement>("img[data-other]")) {
    const box = image.getBoundingClientRect();
    const onScreen =
      box.width > 0 &&
      box.bottom > 0 &&
      box.right > 0 &&
      box.top < window.innerHeight &&
      box.left < window.innerWidth;
    if (onScreen && image.dataset.other) wanted.add(image.dataset.other);
  }
  if (wanted.size === 0) return Promise.resolve();
  const loads = [...wanted].map((src) => {
    const image = new Image();
    image.src = src;
    return image.decode?.().catch(() => undefined);
  });
  return Promise.race([
    Promise.all(loads),
    new Promise((done) => window.setTimeout(done, WAIT_MS)),
  ]);
}
