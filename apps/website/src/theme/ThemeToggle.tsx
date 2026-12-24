import { revealTheme } from "@amluto-steps/ui/theme-reveal";
import { SkySwitch } from "@amluto-steps/ui/sky-switch";
import { useRef } from "react";
import { flushSync } from "react-dom";

import { t } from "../i18n";
import { preloadOtherLook } from "./preload";
import { chooseLook, useLook } from "./theme";

/**
 * The header's light and dark switch: the app's sky picture and spreading circle. Unlike the
 * app, the motion plays with reduced motion on too (on purpose, as in our CRM: many phones report
 * it). The switch is 44px high for a finger, the picture inside it smaller.
 * With `row`, it is the "⋮" menu's "Dark mode" line: the same switch with its name written.
 */
export function ThemeToggle({ row }: { row?: string }) {
  const dark = useLook() === "dark";
  const busy = useRef(false);
  const toggle = async (button: HTMLElement) => {
    if (busy.current) return;
    busy.current = true;
    const next = dark ? "light" : "dark";
    await preloadOtherLook();
    revealTheme(button.querySelector<HTMLElement>(".sky-switch") ?? button, () =>
      flushSync(() => chooseLook(next)),
    );
    busy.current = false;
  };
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={t("common.theme.dark")}
      title={row ? undefined : t("common.theme.dark")}
      data-row={row ? "" : undefined}
      onClick={(event) => void toggle(event.currentTarget)}
      className={
        row
          ? `${row} justify-between`
          : "theme-switch inline-flex h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-full px-px"
      }
    >
      {row ? <span aria-hidden="true">{t("common.theme.dark")}</span> : null}
      <SkySwitch dark={dark} />
    </button>
  );
}
