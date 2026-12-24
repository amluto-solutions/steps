/* global document, localStorage */
// Before the first paint: the visitor's own choice of light or dark, if they made one (without
// one, the CSS follows the device). Put inline in each page's <head> by vite.config.ts, which
// hashes it for the CSP. The key and the colours are theme.ts's; theme.test.tsx holds them equal.
(function () {
  try {
    var choice = localStorage.getItem("steps-site-theme");
    if (choice !== "light" && choice !== "dark") return;
    document.documentElement.setAttribute("data-theme", choice);
    document.querySelector('meta[name="color-scheme"]').setAttribute("content", choice);
    var colour = choice === "dark" ? "#08101d" : "#f4f6f9";
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (meta) {
      meta.setAttribute("content", colour);
    });
  } catch {
    // Storage switched off: the page follows the device.
  }
})();
