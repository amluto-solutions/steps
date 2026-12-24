import { expect, it } from "vitest";

import { pageVisits } from "./visits";

it("counts the pages each tab has shown, so a picture of the next page is told apart", () => {
  const visits = pageVisits();
  const clicked = visits.current(1);
  expect(visits.current(1)).toBe(clicked);
  visits.arrived(2);
  expect(visits.current(1)).toBe(clicked);
  visits.arrived(1);
  expect(visits.current(1)).not.toBe(clicked);
});

it("counts only a change of site where the browser says no more (Firefox)", () => {
  const visits = pageVisits();
  visits.address(1, "https://a.example/one");
  const clicked = visits.current(1);
  visits.address(1, "https://a.example/two");
  expect(visits.current(1)).toBe(clicked);
  visits.address(1, "https://b.example/");
  expect(visits.current(1)).not.toBe(clicked);
});

it("knows the site a click was on, so a page changing its own address isn't a new page", () => {
  const visits = pageVisits();
  const clicked = visits.current(1, "https://a.example/one");
  visits.address(1, "https://a.example/two");
  expect(visits.current(1)).toBe(clicked);
});

it("counts a first change of address as a change of page, since the one before isn't known", () => {
  const visits = pageVisits();
  const clicked = visits.current(1);
  visits.address(1, "https://b.example/");
  expect(visits.current(1)).not.toBe(clicked);
});
