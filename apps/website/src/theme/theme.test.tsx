// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ThemedImg } from "./ThemedImg";
import { ThemeToggle } from "./ThemeToggle";
import { PAGE_COLOUR, THEME_KEY } from "./theme";

const read = (path: string) => readFileSync(join(import.meta.dirname, path), "utf8");
const BOOT = read("boot.js");
const root = document.documentElement;

/** The device's light or dark, which a test can change under the page. */
let deviceDark = false;
let reducedMotion = false;
const watchers = new Set<() => void>();
function setDevice(dark: boolean) {
  deviceDark = dark;
  watchers.forEach((watcher) => watcher());
}

const head = `
  <meta name="color-scheme" content="dark light">
  <meta name="theme-color" content="#f4f6f9" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#08101d" media="(prefers-color-scheme: dark)">`;
const colourScheme = () =>
  document.querySelector('meta[name="color-scheme"]')?.getAttribute("content");
const barColours = () =>
  [...document.querySelectorAll('meta[name="theme-color"]')].map((meta) =>
    meta.getAttribute("content"),
  );

beforeEach(() => {
  deviceDark = false;
  reducedMotion = false;
  watchers.clear();
  localStorage.clear();
  delete root.dataset.theme;
  document.head.innerHTML = head;
  vi.stubGlobal("matchMedia", (query: string) => ({
    get matches() {
      return query.includes("reduced-motion") ? reducedMotion : deviceDark;
    },
    addEventListener: (_: string, watcher: () => void) => watchers.add(watcher),
    removeEventListener: (_: string, watcher: () => void) => watchers.delete(watcher),
  }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  Reflect.deleteProperty(document, "startViewTransition");
});

const Page = () => (
  <>
    <ThemeToggle />
    <ThemedImg light="/light.webp" dark="/dark.webp" alt="The editor" />
  </>
);
const toggle = () => screen.getByRole("switch", { name: "Dark mode" });
const picture = () => screen.getByAltText("The editor").getAttribute("src");
const click = () =>
  act(async () => {
    fireEvent.click(toggle());
  });

describe("the header's light and dark switch", () => {
  it("follows the device, live, until it is used", () => {
    render(<Page />);
    expect(toggle().getAttribute("aria-checked")).toBe("false");
    expect(picture()).toBe("/light.webp");
    act(() => setDevice(true));
    expect(toggle().getAttribute("aria-checked")).toBe("true");
    expect(picture()).toBe("/dark.webp");
    expect(root.hasAttribute("data-theme")).toBe(false);
    expect(localStorage.getItem(THEME_KEY)).toBeNull();
  });

  it("keeps a choice against the device, and forgets one that matches it", async () => {
    render(<Page />);
    await click();
    expect(root.dataset.theme).toBe("dark");
    expect(localStorage.getItem(THEME_KEY)).toBe("dark");
    expect(picture()).toBe("/dark.webp");
    expect(colourScheme()).toBe("dark");
    expect(barColours()).toEqual([PAGE_COLOUR.dark, PAGE_COLOUR.dark]);
    await click();
    expect(root.hasAttribute("data-theme")).toBe(false);
    expect(localStorage.getItem(THEME_KEY)).toBeNull();
    expect(picture()).toBe("/light.webp");
    expect(colourScheme()).toBe("dark light");
    expect(barColours()).toEqual([PAGE_COLOUR.light, PAGE_COLOUR.dark]);
  });

  it("spreads the change from the switch, with reduced motion on too", async () => {
    reducedMotion = true;
    const start = vi.fn((update: () => void) => {
      update();
      return { finished: Promise.resolve() };
    });
    Object.assign(document, { startViewTransition: start });
    render(<Page />);
    await click();
    expect(start).toHaveBeenCalledOnce();
    expect(root.style.getPropertyValue("--theme-reveal-origin")).toBe("0px 0px");
    expect(root.dataset.themeReveal).toBeUndefined();
    expect(root.dataset.theme).toBe("dark");
  });

  it("still changes when storage is switched off", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("off");
    });
    render(<Page />);
    await click();
    expect(root.dataset.theme).toBe("dark");
  });

  it("takes up a choice made in another tab", () => {
    render(<Page />);
    localStorage.setItem(THEME_KEY, "dark");
    act(() => {
      window.dispatchEvent(new StorageEvent("storage", { key: THEME_KEY }));
    });
    expect(toggle().getAttribute("aria-checked")).toBe("true");
  });
});

describe("the script before the first paint", () => {
  const boot = () => new Function(BOOT)();

  it("puts a stored choice on the page", () => {
    localStorage.setItem(THEME_KEY, "light");
    boot();
    expect(root.dataset.theme).toBe("light");
    expect(colourScheme()).toBe("light");
    expect(barColours()).toEqual([PAGE_COLOUR.light, PAGE_COLOUR.light]);
  });

  it("leaves the page to the device with no choice, or a stored value it doesn't know", () => {
    boot();
    localStorage.setItem(THEME_KEY, "sepia");
    boot();
    expect(root.hasAttribute("data-theme")).toBe(false);
    expect(colourScheme()).toBe("dark light");
  });

  it("is in every page's head", () => {
    for (const page of ["index.html", "help/index.html", "it/index.html"])
      expect(read(`../../${page}`), page).toContain("<!-- theme-boot:");
  });
});

describe("the colours", () => {
  const css = read("../styles.css").replace(/\r\n/g, "\n");
  const values = (start: string) => {
    const from = css.indexOf(start);
    expect(from, start).toBeGreaterThan(-1);
    const block = css.slice(from + start.length, css.indexOf("}", from));
    return block
      .split(";")
      .map((line) => line.trim())
      .filter(Boolean);
  };

  it("are the same for a chosen dark as for the device's", () => {
    expect(values(':root[data-theme="dark"] {')).toEqual(
      values(':root:not([data-theme="light"]) {'),
    );
  });

  it("match the browser bar's colour", () => {
    expect(values(":root {")).toContain(`--page: ${PAGE_COLOUR.light}`);
    expect(values(':root[data-theme="dark"] {')).toContain(`--page: ${PAGE_COLOUR.dark}`);
  });
});
