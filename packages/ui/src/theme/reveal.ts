/**
 * Changing light and dark with the new look spreading out in a circle from the switch (the View
 * Transition API; the animation is in sky-switch.css). Shared by the app's ThemeSwitch and the
 * website's; each decides for itself what reduced motion means.
 */

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => {
    finished: Promise<void>;
    skipTransition?: () => void;
  };
};

/** The reveal takes 700 ms; past this it is skipped. */
const REVEAL_LIMIT_MS = 1_500;

/**
 * Runs `update`, which must change the page before it returns, spreading the change from the
 * middle of `from`. Without the View Transition API it just runs.
 */
export function revealTheme(from: HTMLElement, update: () => void): void {
  const root = document.documentElement;
  const transitions = document as ViewTransitionDocument;
  if (!transitions.startViewTransition) {
    update();
    return;
  }
  const rect = from.getBoundingClientRect();
  root.style.setProperty(
    "--theme-reveal-origin",
    `${rect.left + rect.width / 2}px ${rect.top + rect.height / 2}px`,
  );
  root.dataset.themeReveal = "";
  const transition = transitions.startViewTransition(update);
  // The animation only moves while the window draws; if it's hidden part-way (say, minimised),
  // the reveal is dropped rather than left frozen over the page.
  const timer = window.setTimeout(() => transition.skipTransition?.(), REVEAL_LIMIT_MS);
  void transition.finished.finally(() => {
    window.clearTimeout(timer);
    delete root.dataset.themeReveal;
  });
}
