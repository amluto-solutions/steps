import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { useTranslation } from "react-i18next";

import { revealTheme } from "../theme/reveal";
import { SkySwitch } from "../theme/SkySwitch";
import { applyTheme, type Theme } from "./preferences";

const DARK_QUERY = "(prefers-color-scheme: dark)";

const deviceIsDark = () =>
  typeof window.matchMedia === "function" && window.matchMedia(DARK_QUERY).matches;

const reducedMotion = () =>
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Light and dark mode (docs/spec/06-brands-and-theming.md#app-theming), after the CRM's switch: a
 * small day sky with a sun among clouds that slides across to a moon among stars, and the new
 * theme spreading out in a circle from the switch (the View Transition API). With reduced motion
 * on, or without that API, the theme just changes. "Match my device" shows once a theme is picked,
 * to go back to following Windows.
 */
export function ThemeSwitch({
  theme,
  onTheme,
  labelledBy,
}: {
  theme: Theme;
  onTheme: (theme: Theme) => void;
  labelledBy: string;
}) {
  const { t } = useTranslation();
  const [deviceDark, setDeviceDark] = useState(deviceIsDark);
  const following = theme === "system";
  const dark = theme === "dark" || (following && deviceDark);

  // While following the device, follow it live too.
  useEffect(() => {
    if (!following || typeof window.matchMedia !== "function") return undefined;
    const media = window.matchMedia(DARK_QUERY);
    const onChange = () => setDeviceDark(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [following]);

  const choose = (next: Theme, from: HTMLElement) => {
    const nextDark = next === "dark" || (next === "system" && deviceIsDark());
    // Inside the transition the page must already show the new theme, so it is set here as well
    // as by the settings hook's effect (which runs after React has rendered).
    const update = () => {
      applyTheme(next);
      flushSync(() => onTheme(next));
    };
    if (nextDark === dark || reducedMotion()) {
      update();
      return;
    }
    revealTheme(from, update);
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        role="switch"
        aria-checked={dark}
        aria-labelledby={labelledBy}
        onClick={(event) =>
          choose(
            dark ? "light" : "dark",
            event.currentTarget.querySelector<HTMLElement>(".sky-switch") ?? event.currentTarget,
          )
        }
        className="flex items-center gap-2.5 rounded-full py-1 pr-1 pl-3 text-sm text-body hover:bg-panel"
      >
        <span>{dark ? t("settings.appearance.dark") : t("settings.appearance.light")}</span>
        <SkySwitch dark={dark} />
      </button>
      {following ? (
        <span className="text-xs text-secondary">{t("settings.appearance.following")}</span>
      ) : (
        <button
          type="button"
          className="text-xs font-semibold text-link hover:underline"
          onClick={(event) => choose("system", event.currentTarget)}
        >
          {t("settings.appearance.system")}
        </button>
      )}
    </div>
  );
}
