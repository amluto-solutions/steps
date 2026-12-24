import { localHref, t } from "../i18n";

/** The header's section links, shown in the bar where they fit and always in the "⋮" menu. */
export const sectionLinks = () => [
  { href: localHref("/#how"), label: t("common.nav.how") },
  { href: localHref("/#features"), label: t("common.nav.features") },
  { href: localHref("/#exports"), label: t("common.nav.exports") },
  { href: localHref("/#new"), label: t("common.nav.new") },
  { href: localHref("/help/"), label: t("common.nav.help") },
  { href: localHref("/it/"), label: t("common.nav.it") },
];
