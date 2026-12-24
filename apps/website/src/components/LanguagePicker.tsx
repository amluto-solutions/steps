import { LANGUAGES, type LanguageCode } from "@amluto-steps/core/languages";
import { CaretDown, Globe } from "@phosphor-icons/react";

import type { ReactNode } from "react";

import { localHref, rememberLanguage, siteLanguage, splitPath, t } from "../i18n";

/**
 * The site's language (19/12/2026): each language named in its own words, as the app's picker
 * names them. Choosing one goes to the same page in that language and remembers it, so the
 * first-visit guess never overrides it.
 */
export function LanguagePicker({
  compact = false,
  row,
  icon,
}: {
  compact?: boolean;
  /** As a row of the header's "⋮" menu, with these classes and this icon. */
  row?: string;
  icon?: ReactNode;
}) {
  const language = siteLanguage();
  const name = LANGUAGES.find((item) => item.code === language)?.name;
  return (
    <label
      className={
        row
          ? `${row} relative focus-within:bg-surface-2`
          : `relative inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-line text-sm font-semibold transition-colors focus-within:border-accent hover:border-accent ${compact ? "w-10 justify-center" : "pr-8 pl-3"}`
      }
      title={row ? undefined : t("common.language")}
    >
      {row ? (
        <>
          {icon}
          <span className="pointer-events-none">{t("common.language")}</span>
          <span className="pointer-events-none ms-auto text-muted" lang={language}>
            {name}
          </span>
        </>
      ) : (
        <Globe
          size={18}
          weight="bold"
          className="pointer-events-none text-accent"
          aria-hidden="true"
        />
      )}
      {!compact && !row && <span className="pointer-events-none whitespace-nowrap">{name}</span>}
      {!compact && !row && (
        <CaretDown
          size={14}
          weight="bold"
          className="pointer-events-none absolute right-3 text-muted"
          aria-hidden="true"
        />
      )}
      {/* The real control, invisible over the button, so the system's own list opens. */}
      <select
        data-row={row ? "" : undefined}
        aria-label={t("common.language")}
        value={language}
        onKeyDown={(event) => {
          // Space opens a list by itself; Enter doesn't everywhere.
          if (event.key === "Enter") event.currentTarget.showPicker?.();
        }}
        onChange={(event) => {
          const code = event.target.value as LanguageCode;
          rememberLanguage(code);
          location.assign(localHref(splitPath(location.pathname).path, code) + location.hash);
        }}
        className="absolute inset-0 cursor-pointer appearance-none rounded-full opacity-0"
      >
        {LANGUAGES.map((item) => (
          <option key={item.code} value={item.code} lang={item.code}>
            {item.name}
          </option>
        ))}
      </select>
    </label>
  );
}
