import { LANGUAGES, matchLanguage, type LanguageCode } from "@amluto-steps/core/languages";
import { Fragment, type ReactNode } from "react";

import enCommon from "./locales/en/common.json";

/**
 * The site in Steps' 38 languages (19/12/2026), one address per language: English at the root,
 * every other language in a folder of its own (/de/, /de/help/, /de/it/), so search engines find
 * each one and the app can link to its user's language. Italian is /it-it/: /it/ is the IT guide.
 *
 * The words are in locales/<code>/<page>.json, flat keys, one file per page plus common.json for
 * the menu and footer. A page has one language for its whole life, so the words are plain module
 * state set before the first render: no context, nothing re-renders when they load.
 *
 * Only core's language list is imported (@amluto-steps/core/languages): the package's index
 * brings zod and the guide schemas, which doubled the page's script (19/12/2026).
 *
 * Texts may carry {slots} and simple tags, <b>bold</b> or <name>a link</name>, which rich() turns
 * into elements; the tag names stay English in every language (docs/translation.md#the-website).
 */

export type Page = "home" | "help" | "it";

/** The folder each language lives in ("" for English, at the root). */
export const languageSlug = (code: LanguageCode): string =>
  code === "en" ? "" : code === "it" ? "it-it" : code.toLowerCase();

const SLUGS = new Map(
  LANGUAGES.filter((item) => item.code !== "en").map((item) => [
    languageSlug(item.code),
    item.code,
  ]),
);

/** The language an address is in, and the address without its language folder ("/help/"). */
export function splitPath(pathname: string): { language: LanguageCode; path: string } {
  const match = /^\/([^/]+)(\/.*)?$/.exec(pathname);
  const language = match?.[1] ? SLUGS.get(match[1].toLowerCase()) : undefined;
  return language
    ? { language, path: match?.[2] || "/" }
    : { language: "en", path: pathname || "/" };
}

/** A site address ("/help/", "/#download") in a language. */
export function localHref(path: string, language: LanguageCode = current): string {
  const slug = languageSlug(language);
  return slug ? `/${slug}${path.startsWith("/") ? path : `/${path}`}` : path;
}

let current: LanguageCode = "en";
let words: Record<string, string> = { ...enCommon };
let english: Record<string, string> = { ...enCommon };

/** The page's language. */
export const siteLanguage = (): LanguageCode => current;

const loaders = import.meta.glob<{ default: Record<string, string> }>("./locales/*/*.json");

async function load(code: LanguageCode, file: string): Promise<Record<string, string>> {
  const loader = loaders[`./locales/${code}/${file}.json`];
  return loader ? (await loader()).default : {};
}

/** Where the visitor's choice is kept, so the first-visit language guess happens only once. */
const CHOICE = "steps-site-language";

export function rememberLanguage(code: LanguageCode) {
  try {
    localStorage.setItem(CHOICE, code);
  } catch {
    // Storage switched off: the choice lasts for this page only.
  }
}

/**
 * Before a page's first render: on a first visit to an English address, go to the browser's
 * language if Steps has it; then load the page's words. Answers false when it's leaving the page.
 */
export async function startPage(page: Page): Promise<boolean> {
  const { language, path } = splitPath(location.pathname);
  if (language === "en") {
    let chosen: string | null;
    try {
      chosen = localStorage.getItem(CHOICE);
    } catch {
      chosen = "en";
    }
    if (!chosen) {
      const wanted = (navigator.languages ?? [navigator.language])
        .map((tag) => matchLanguage(tag))
        .find((code) => code !== null);
      if (wanted && wanted !== "en") {
        location.replace(localHref(path, wanted) + location.search + location.hash);
        return false;
      }
    }
  }
  current = language;
  const [common, pageWords, enPage] = await Promise.all([
    language === "en" ? Promise.resolve(enCommon) : load(language, "common"),
    load(language, page),
    language === "en" ? Promise.resolve(null) : load("en", page),
  ]);
  english = { ...enCommon, ...(enPage ?? pageWords) };
  words = { ...english, ...common, ...pageWords };
  document.documentElement.lang = language === "en" ? "en-GB" : language;
  return true;
}

const fill = (text: string, slots?: Record<string, string | number>) =>
  slots
    ? text.replace(/\{(\w+)\}/g, (whole, name: string) =>
        name in slots ? String(slots[name]) : whole,
      )
    : text;

/** A text in the page's language (English where it has none yet), with its {slots} filled. */
export function t(key: string, slots?: Record<string, string | number>): string {
  const text = words[key] ?? english[key];
  if (text === undefined) {
    if (import.meta.env.DEV) console.warn(`No text for ${key}`);
    return key;
  }
  return fill(text, slots);
}

type Tag = (children: ReactNode) => ReactNode;

/**
 * A text with tags turned into elements: `rich("help.install", { download: (c) => <a ...>{c}</a> })`.
 * <b> is bold and <br/> a line break unless given; a tag with no element shows its words plainly.
 * Slots may be elements too.
 */
export function rich(
  key: string,
  tags: Record<string, Tag> = {},
  slots: Record<string, ReactNode> = {},
): ReactNode {
  const all: Record<string, Tag> = { b: (children) => <strong>{children}</strong>, ...tags };
  let index = 0;
  const parse = (text: string): ReactNode[] => {
    const out: ReactNode[] = [];
    const pattern = /<(\w+)>([\s\S]*?)<\/\1>|<br\s*\/>|\{(\w+)\}/g;
    let last = 0;
    for (let match = pattern.exec(text); match; match = pattern.exec(text)) {
      if (match.index > last) out.push(text.slice(last, match.index));
      const [whole, name, inner, slot] = match;
      if (slot !== undefined) {
        out.push(<Fragment key={index++}>{slot in slots ? slots[slot] : whole}</Fragment>);
      } else if (name === undefined) {
        out.push(<br key={index++} />);
      } else {
        const make = all[name];
        const children = parse(inner ?? "");
        out.push(<Fragment key={index++}>{make ? make(children) : children}</Fragment>);
      }
      last = match.index + whole.length;
    }
    if (last < text.length) out.push(text.slice(last));
    return out;
  };
  return <>{parse(t(key))}</>;
}
