import {
  Coffee,
  DotsThreeVertical,
  DownloadSimple,
  GithubLogo,
  Globe,
} from "@phosphor-icons/react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";

import { localHref, t } from "../i18n";
import { ThemeToggle } from "../theme/ThemeToggle";
import { LanguagePicker } from "./LanguagePicker";
import { sectionLinks } from "./sections";
import { GITHUB_URL, SUPPORT_URL } from "./shared";

/** A row of the menu; arrow keys move between elements marked data-row. */
const ROW =
  "flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-start text-sm hover:bg-surface-2 focus-visible:bg-surface-2";
const ICON = "shrink-0 text-accent";

/**
 * The "⋮" at the end of the header, on every page and width: everything the bar holds, for the
 * widths where it can't all show. A disclosure of plain links and controls, not an ARIA menu.
 * Escape closes it and gives the focus back; so do a press outside, Tab out of it and choosing a
 * link. The light and dark row leaves it open, so the switch is seen to turn.
 */
export function MoreMenu() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      setOpen(false);
      button.current?.focus();
    };
    const onPress = (event: Event) => {
      // While light turns to dark, a press lands on <html> wherever it is aimed: not "outside".
      if (document.documentElement.dataset.themeReveal !== undefined) return;
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", onPress);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerdown", onPress);
    };
  }, [open]);

  const onArrows = (event: KeyboardEvent) => {
    const down = event.key === "ArrowDown";
    const end = event.key === "Home" || event.key === "End";
    if (!down && event.key !== "ArrowUp" && !(end && open)) return;
    // Also stops the arrows changing the language list's choice, which would leave the page.
    event.preventDefault();
    flushSync(() => setOpen(true));
    const rows = [...(root.current?.querySelectorAll<HTMLElement>("[data-row]") ?? [])];
    const at = rows.indexOf(document.activeElement as HTMLElement);
    let next = down ? at + 1 : at - 1;
    if (event.key === "Home" || (at < 0 && down)) next = 0;
    else if (event.key === "End" || (at < 0 && !down)) next = rows.length - 1;
    rows[(next + rows.length) % rows.length]?.focus();
  };

  const close = () => setOpen(false);

  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- keys from the controls inside
    <div
      ref={root}
      className="relative shrink-0"
      onKeyDown={onArrows}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget))
          setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="more-menu"
        aria-label={t("common.more")}
        title={t("common.more")}
        onClick={() => setOpen(!open)}
        className={`inline-grid size-11 cursor-pointer place-items-center rounded-full border hover:border-accent ${open ? "border-accent" : "border-transparent"}`}
      >
        <DotsThreeVertical size={22} weight="bold" aria-hidden="true" />
      </button>
      <div
        id="more-menu"
        hidden={!open}
        className="absolute end-0 top-full z-20 mt-2.5 max-h-[calc(100dvh-5.5rem)] w-max max-w-[calc(100vw-1.5rem)] min-w-56 overflow-y-auto rounded-2xl border border-line bg-surface p-2 text-ink shadow-[0_24px_60px_-20px_var(--shadow)]"
      >
        <a
          data-row
          href={localHref("/#download")}
          onClick={close}
          className={`${ROW} font-semibold`}
        >
          <DownloadSimple size={18} weight="bold" className={ICON} aria-hidden="true" />
          {t("common.download")}
        </a>
        <a data-row href={SUPPORT_URL} onClick={close} className={ROW}>
          <Coffee size={18} weight="bold" className={ICON} aria-hidden="true" />
          {t("common.footer.support")}
        </a>
        <hr className="mx-1 my-1.5 border-line" />
        {sectionLinks().map((link) => (
          <a data-row key={link.href} href={link.href} onClick={close} className={ROW}>
            {link.label}
          </a>
        ))}
        <hr className="mx-1 my-1.5 border-line" />
        <ThemeToggle row={ROW} />
        <LanguagePicker
          row={ROW}
          icon={<Globe size={18} weight="bold" className={ICON} aria-hidden="true" />}
        />
        <a data-row href={GITHUB_URL} onClick={close} className={ROW}>
          <GithubLogo size={18} weight="bold" className={ICON} aria-hidden="true" />
          GitHub
        </a>
      </div>
    </div>
  );
}
