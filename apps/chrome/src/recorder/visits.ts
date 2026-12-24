import { originOf } from "./engine";

/**
 * Which page a tab is showing, as a number that changes when the tab goes to another page (#151).
 * A click on a link can change the page while its screenshot is taken: a picture taken in a
 * different visit from the click shows the next page, perhaps an excluded site, and isn't kept.
 * Chrome and Edge say when a new page arrives (`webNavigation`); Firefox's build only hears that
 * the address changed, which a page can do by itself, so there only a change of site counts.
 */
export function pageVisits() {
  const visits = new Map<number, number>();
  const sites = new Map<number, string | null>();
  const arrived = (tabId: number) => void visits.set(tabId, (visits.get(tabId) ?? 0) + 1);
  return {
    /** The visit a tab is in; `url`, when given, is the page it's showing. */
    current(tabId: number, url?: string): number {
      if (url !== undefined) sites.set(tabId, originOf(url));
      return visits.get(tabId) ?? 0;
    },
    /** A new page arrived in the tab. */
    arrived,
    /** The tab's address changed, and the browser says no more than that. */
    address(tabId: number, url: string) {
      const site = originOf(url);
      if (sites.get(tabId) !== site) arrived(tabId);
      sites.set(tabId, site);
    },
    closed(tabId: number) {
      visits.delete(tabId);
      sites.delete(tabId);
    },
  };
}
