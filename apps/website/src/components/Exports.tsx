import {
  ArrowSquareOut,
  ClipboardText,
  FileDoc,
  FilePdf,
  Globe,
  Package,
  type Icon,
} from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useId, useRef, useState, type KeyboardEvent } from "react";

import { t } from "../i18n";
import { Reveal, Shot } from "./shared";

interface Format {
  id: string;
  label: string;
  icon: Icon;
  headline: string;
  body: string;
  points: string[];
}

/** Built when rendering: the words load before the first render, not before the modules run. */
const allFormats = (): Format[] => [
  {
    id: "web",
    label: t("exports.web.label"),
    icon: Globe,
    headline: t("exports.web.headline"),
    body: t("exports.web.body"),
    points: [t("exports.web.point1"), t("exports.web.point2"), t("exports.web.point3")],
  },
  {
    id: "pdf",
    label: t("exports.pdf.label"),
    icon: FilePdf,
    headline: t("exports.pdf.headline"),
    body: t("exports.pdf.body"),
    points: [
      t("exports.pdf.point1"),
      t("exports.pdf.point2"),
      t("exports.pdf.point3"),
      t("exports.pdf.point4"),
    ],
  },
  {
    id: "word",
    label: t("exports.word.label"),
    icon: FileDoc,
    headline: t("exports.word.headline"),
    body: t("exports.word.body", { extension: ".docx" }),
    points: [t("exports.word.point1"), t("exports.word.point2"), t("exports.word.point3")],
  },
  {
    id: "copy",
    label: t("exports.copy.label"),
    icon: ClipboardText,
    headline: t("exports.copy.headline"),
    body: t("exports.copy.body"),
    points: [t("exports.copy.point1"), t("exports.copy.point2"), t("exports.copy.point3")],
  },
  {
    id: "amlsteps",
    label: t("exports.amlsteps.label"),
    icon: Package,
    headline: t("exports.amlsteps.headline"),
    body: t("exports.amlsteps.body"),
    points: [
      t("exports.amlsteps.point1"),
      t("exports.amlsteps.point2"),
      t("exports.amlsteps.point3"),
    ],
  },
];

/**
 * The exports as tabs. The web page tab frames a real export (public/demo, made by the app's own
 * exporter), so visitors can click through one; the others show the check before exporting.
 */
export function Exports() {
  const reduce = useReducedMotion();
  const base = useId();
  const formats = allFormats();
  const [selected, setSelected] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = formats[selected] ?? formats[0];

  // Arrow keys move between tabs, as tabs do (WAI-ARIA tabs pattern).
  const onKey = (event: KeyboardEvent) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (selected + step + formats.length) % formats.length;
    setSelected(next);
    tabs.current[next]?.focus();
  };

  return (
    <section id="exports" aria-labelledby="exports-title" className="bg-surface-2/60">
      <div className="mx-auto max-w-7xl px-4 py-24 md:px-8 md:py-32">
        <Reveal>
          <h2
            id="exports-title"
            className="font-display text-4xl leading-[1.1] font-semibold tracking-tight md:text-5xl"
          >
            {t("exports.title")}
          </h2>
        </Reveal>

        <div
          role="tablist"
          aria-label={t("exports.tabs.label")}
          className="mt-10 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]"
        >
          {formats.map((format, index) => {
            const active = index === selected;
            return (
              <button
                key={format.id}
                ref={(element) => {
                  tabs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={`${base}-tab-${format.id}`}
                aria-selected={active}
                aria-controls={`${base}-panel`}
                tabIndex={active ? 0 : -1}
                onKeyDown={onKey}
                onClick={() => setSelected(index)}
                className={`relative inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-5 text-sm font-semibold whitespace-nowrap transition-colors ${active ? "text-accent-ink" : "text-muted hover:text-ink"}`}
              >
                {active && (
                  <motion.span
                    layoutId={`${base}-pill`}
                    className="absolute inset-0 rounded-full bg-accent"
                    transition={
                      reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }
                    }
                  />
                )}
                <format.icon size={18} weight="bold" aria-hidden="true" className="relative" />
                <span className="relative">{format.label}</span>
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id={`${base}-panel`}
          aria-labelledby={`${base}-tab-${current?.id}`}
          className="mt-8 grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current?.id}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <h3 className="font-display text-3xl font-semibold tracking-tight">
                {current?.headline}
              </h3>
              <p className="mt-4 text-lg leading-relaxed text-muted">{current?.body}</p>
              <ul className="mt-6 flex flex-wrap gap-2">
                {current?.points.map((point) => (
                  <li key={point} className="rounded-full border border-line px-3 py-1.5 text-sm">
                    {point}
                  </li>
                ))}
              </ul>
              {current?.id === "web" && (
                <>
                  {/* A phone gets the demo on its own page: framed in this one it was too cramped. */}
                  <a
                    href={__DEMO_URL__}
                    target="_blank"
                    rel="noopener"
                    className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 font-semibold text-accent-ink active:scale-[0.98] md:hidden"
                  >
                    {t("exports.demo.open")}
                    <ArrowSquareOut size={18} weight="bold" aria-hidden="true" />
                  </a>
                  <a
                    href={__DEMO_URL__}
                    target="_blank"
                    rel="noopener"
                    className="mt-7 hidden items-center gap-2 font-semibold text-accent hover:underline md:inline-flex"
                  >
                    {t("exports.demo.openOwn")}
                    <ArrowSquareOut size={17} weight="bold" aria-hidden="true" />
                  </a>
                </>
              )}
            </motion.div>
          </AnimatePresence>

          {current?.id === "web" ? (
            <div className="shot hidden md:block">
              <iframe
                src={__DEMO_URL__}
                title={t("exports.demo.title")}
                loading="lazy"
                allowFullScreen
                className="block h-[560px] w-full bg-surface md:h-[640px]"
              />
            </div>
          ) : (
            <div className="shot">
              <Shot
                name="export-review"
                width={2880}
                height={1800}
                alt={t("exports.shot.review")}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
