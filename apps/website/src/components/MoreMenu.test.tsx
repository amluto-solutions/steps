// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { fitBar } from "./fitBar";
import { MoreMenu } from "./MoreMenu";
import { ThemeToggle } from "../theme/ThemeToggle";

const root = document.documentElement;
beforeEach(() => {
  localStorage.clear();
  delete root.dataset.theme;
  delete root.dataset.themeReveal;
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const more = () => screen.getByRole("button", { name: "More" });
const menu = () => document.getElementById("more-menu") as HTMLElement;
const open = () => fireEvent.click(more());
const press = (key: string) => fireEvent.keyDown(document.activeElement ?? document.body, { key });
const rows = () => [...menu().querySelectorAll<HTMLElement>("[data-row]")];

describe("the header's ⋮ menu", () => {
  it("is closed until asked, and says which way it is", () => {
    render(<MoreMenu />);
    expect(more().getAttribute("aria-expanded")).toBe("false");
    expect(more().getAttribute("aria-controls")).toBe("more-menu");
    expect(menu().hidden).toBe(true);
    open();
    expect(more().getAttribute("aria-expanded")).toBe("true");
    expect(menu().hidden).toBe(false);
  });

  it("holds everything the bar does, in order", () => {
    render(<MoreMenu />);
    open();
    expect(rows()).toHaveLength(11);
    expect(rows().map((row) => row.getAttribute("aria-label") ?? row.textContent)).toEqual([
      "Download",
      "Support Steps",
      "How it works",
      "Features",
      "Exports",
      "New in 1.0",
      "Help",
      "For IT",
      "Dark mode",
      "Language",
      "GitHub",
    ]);
  });

  it("moves with the arrows, Home and End, without changing the language", () => {
    render(<MoreMenu />);
    more().focus();
    press("ArrowDown");
    expect(menu().hidden).toBe(false);
    expect(document.activeElement).toBe(rows()[0]);
    press("ArrowUp");
    expect(document.activeElement).toBe(rows().at(-1));
    press("Home");
    expect(document.activeElement).toBe(rows()[0]);
    press("End");
    expect(document.activeElement).toBe(rows().at(-1));
    press("ArrowUp");
    const list = rows().at(-2) as HTMLElement;
    expect(document.activeElement).toBe(list);
    // Prevented, so the browser doesn't move the list's own choice (which leaves the page).
    expect(fireEvent.keyDown(list, { key: "ArrowDown" })).toBe(false);
  });

  it("closes on Escape and gives the focus back", () => {
    render(<MoreMenu />);
    more().focus();
    press("ArrowDown");
    press("Escape");
    expect(menu().hidden).toBe(true);
    expect(document.activeElement).toBe(more());
  });

  it("closes on a press outside and on choosing a link, not while light turns to dark", () => {
    render(<MoreMenu />);
    open();
    root.dataset.themeReveal = "";
    fireEvent.pointerDown(root);
    expect(menu().hidden).toBe(false);
    delete root.dataset.themeReveal;
    fireEvent.pointerDown(root);
    expect(menu().hidden).toBe(true);
    open();
    fireEvent.click(within(menu()).getByRole("link", { name: "Help" }));
    expect(menu().hidden).toBe(true);
  });

  it("has the light and dark switch, in step with the bar's, and stays open", async () => {
    render(
      <>
        <ThemeToggle />
        <MoreMenu />
      </>,
    );
    open();
    const [bar, row] = screen.getAllByRole("switch", { name: "Dark mode" }) as HTMLElement[];
    await act(async () => {
      fireEvent.click(row as HTMLElement);
    });
    expect(bar?.getAttribute("aria-checked")).toBe("true");
    expect(row?.getAttribute("aria-checked")).toBe("true");
    expect(menu().hidden).toBe(false);
  });
});

describe("fitting the bar", () => {
  /** A bar 300 wide whose marked items are 100 wide each, beside 150 that always shows. */
  function bar(width: number) {
    const element = document.createElement("nav");
    element.innerHTML = '<i data-fit="2">b</i><i data-fit="1">a</i><i data-fit="3">c</i>';
    Object.defineProperty(element, "clientWidth", { get: () => width });
    Object.defineProperty(element, "scrollWidth", {
      get: () => 150 + 100 * element.querySelectorAll("i:not([data-fit-out])").length,
    });
    return element;
  }
  const gone = (element: Element) =>
    [...element.querySelectorAll("[data-fit-out]")].map((item) => item.textContent).sort();

  it("takes out the lowest numbers first, only as many as needed", () => {
    for (const [width, out] of [
      [450, []],
      [350, ["a"]],
      [300, ["a", "b"]],
      [100, ["a", "b", "c"]],
    ] as const) {
      const element = bar(width);
      fitBar(element);
      expect(gone(element), String(width)).toEqual(out);
    }
  });
});
