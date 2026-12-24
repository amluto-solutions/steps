import { ArrowRight, Camera, Sparkle, Translate } from "@phosphor-icons/react";
import {
  AnimatePresence,
  motion,
  useInView,
  useIsPresent,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type HTMLMotionProps,
} from "motion/react";
import {
  Component,
  useEffect,
  useInsertionEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from "react";

import logoColour from "../assets/logo/logo-horizontal-colour.svg";
import logoWhite from "../assets/logo/logo-horizontal-white.svg";
import stepsMark from "../assets/logo/steps-mark.svg";
import { localHref, siteLanguage, t } from "../i18n";
import { SHOWCASE } from "../showcase";
import { ThemedImg } from "../theme/ThemedImg";
import { ThemeToggle } from "../theme/ThemeToggle";
import { useFitBar } from "./fitBar";
import { LanguagePicker } from "./LanguagePicker";
import { MoreMenu } from "./MoreMenu";
import { sectionLinks } from "./sections";
import { Aurora, DownloadButton, GitHubButton, Shot, SupportButton } from "./shared";

/** The steps in the showcase guide. */
const STEPS_IN_GUIDE = 4;

export function Nav() {
  // How far down the page the reader is, as a line under the bar (follows the scroll, no timer).
  const { scrollYProgress } = useScroll();
  const bar = useRef<HTMLElement>(null);
  useFitBar(bar);
  return (
    <header className="sticky top-0 z-10 border-b border-line/60 bg-page/80 backdrop-blur-md">
      <motion.div
        aria-hidden="true"
        style={{ scaleX: scrollYProgress }}
        className="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-[linear-gradient(90deg,var(--brand-blue),var(--brand-cyan))]"
      />
      <nav
        ref={bar}
        aria-label={t("common.nav.label")}
        className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 max-[480px]:gap-2 max-[480px]:px-3 md:gap-8 md:px-8 xl:gap-4"
      >
        <a
          href={localHref("/")}
          className="flex shrink-0 items-center gap-2"
          aria-label={t("common.nav.home")}
        >
          <img src={stepsMark} alt="" width={28} height={28} className="size-7" />
          <span className="font-display text-xl font-semibold tracking-tight">Steps</span>
          <span className="hidden items-center gap-1 text-xs text-muted sm:flex">
            {t("common.nav.by")}
            <ThemedImg
              light={logoColour}
              dark={logoWhite}
              alt="Amluto"
              width={66}
              height={14}
              className="h-3 w-auto"
            />
          </span>
        </a>
        {/* In the page's order, so following the links never jumps back up (02/10/2026). From
            1280 px only: with the language picker, and German or Japanese labels, the bar ran out
            of room below that (19/12/2026); the "⋮" menu and the footer have the same links. */}
        <ul
          data-fit="3"
          className="hidden shrink-0 items-center gap-4 text-sm whitespace-nowrap text-muted xl:flex"
        >
          {sectionLinks().map((link) => (
            <li key={link.href}>
              <a className="hover:text-ink" href={link.href}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <span className="flex-1" />
        {/* Download matters most, then Support; "⋮" is always last. The others leave the bar when
            it is full (fitBar.ts), in the order of their numbers (22/12/2026). */}
        <span className="flex shrink-0 items-center gap-2 max-[480px]:gap-1.5">
          <span data-fit="2" className="contents">
            <LanguagePicker compact />
          </span>
          <span data-fit="1" className="contents">
            <GitHubButton />
          </span>
          <span data-fit="4" className="contents">
            <ThemeToggle />
          </span>
          <DownloadButton />
          <SupportButton />
          <MoreMenu />
        </span>
      </nav>
    </header>
  );
}

/** Where a leaving item sat, in its feed. */
interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

/**
 * Measures the item as it starts to leave, before React changes the page: by the time any effect
 * runs, the items arriving in the same change have moved it. Only a class can do that.
 */
class MeasureLeaving extends Component<{
  present: boolean;
  item: RefObject<HTMLDivElement | null>;
  box: RefObject<Box | null>;
  children: ReactNode;
}> {
  override getSnapshotBeforeUpdate(before: { present: boolean }) {
    const element = this.props.item.current;
    if (element && before.present && !this.props.present) {
      const style = getComputedStyle(element);
      this.props.box.current = {
        top: element.offsetTop,
        left: element.offsetLeft,
        width: parseFloat(style.width),
        height: parseFloat(style.height),
      };
    }
    return null;
  }

  // React wants this beside getSnapshotBeforeUpdate.
  override componentDidUpdate() {}

  override render() {
    return this.props.children;
  }
}

/**
 * An item of the step feed. One that is leaving comes out of the layout where it sat, so the rest
 * close up at once while it fades, as AnimatePresence's popLayout mode does. That mode adds a style
 * element, which the site's CSP blocks (#126); this sets the item's own style from script, which
 * the CSP allows. It does so before any layout effect, so the closing up animates from the start.
 */
function FeedItem(props: HTMLMotionProps<"div">) {
  const present = useIsPresent();
  const item = useRef<HTMLDivElement>(null);
  const box = useRef<Box>(null);
  useInsertionEffect(() => {
    const element = item.current;
    const sat = box.current;
    if (present || !element || !sat?.width || !sat.height) return;
    Object.assign(element.style, {
      position: "absolute",
      top: `${sat.top}px`,
      left: `${sat.left}px`,
      width: `${sat.width}px`,
      height: `${sat.height}px`,
    });
  }, [present]);
  return (
    <MeasureLeaving present={present} item={item} box={box}>
      <motion.div ref={item} {...props} />
    </MeasureLeaving>
  );
}

/**
 * Steps arriving as the recording runs, rising from the recording bar: what the page is about,
 * shown rather than said. Each run of the guide is in the next language, worded as Steps words it
 * (showcase.ts), with the language named above it. Only while the hero is in view; under reduced
 * motion, three English steps sit still. An illustration (hidden from screen readers): the
 * screenshot's alt text says what's there. Not on a phone, where the steps' words wouldn't fit
 * beside the screenshot.
 */
function StepFeed() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.2 });
  // How far through the guide (1 to 5: the last is a beat with every step shown), and which run.
  const [feed, setFeed] = useState({ count: 1, run: 0 });
  useEffect(() => {
    if (reduce || !inView) return undefined;
    // One more step every 1.7 s; after the last, a beat, then the guide again in the next language.
    const timer = window.setInterval(
      () =>
        setFeed(({ count, run }) =>
          count > STEPS_IN_GUIDE ? { count: 1, run: run + 1 } : { count: count + 1, run },
        ),
      1700,
    );
    return () => window.clearInterval(timer);
  }, [reduce, inView]);
  // The page's own language first where the showcase has it (19/12/2026), then the rest in turn.
  const start = Math.max(
    0,
    SHOWCASE.findIndex((item) => item.code === siteLanguage()),
  );
  const language = SHOWCASE[reduce ? start : (start + feed.run) % SHOWCASE.length] ?? SHOWCASE[0];
  if (!language) return null;
  const recorded = reduce ? 3 : Math.min(feed.count, STEPS_IN_GUIDE);
  const shown = language.steps.casual
    .slice(0, recorded)
    .map((text, index) => ({ text, n: index + 1 }))
    .slice(-3);
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute bottom-12 -left-8 z-[1] hidden w-[min(330px,62%)] flex-col gap-1.5 sm:flex"
    >
      {/* Each item takes itself out of the layout as it leaves: see FeedItem. */}
      <AnimatePresence initial={false}>
        <FeedItem
          key={language.code}
          layout
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="mb-0.5 inline-flex w-fit items-center gap-1.5 rounded-full border border-line bg-surface/92 px-2.5 py-1 text-[11px] font-semibold text-accent shadow-[0_10px_24px_-16px_var(--shadow)] backdrop-blur-md"
        >
          <Translate size={13} weight="bold" />
          {language.name}
        </FeedItem>
        {shown.map((step) => (
          <FeedItem
            key={`${language.code}-${step.n}`}
            layout
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.94 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            lang={language.code}
            className="flex items-center gap-2.5 rounded-xl border border-line bg-surface/92 px-2.5 py-2 shadow-[0_18px_40px_-20px_var(--shadow)] backdrop-blur-md"
          >
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-[11px] font-bold text-accent-ink">
              {step.n}
            </span>
            <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{step.text}</span>
            <Camera size={15} weight="duotone" className="shrink-0 text-accent" />
          </FeedItem>
        ))}
      </AnimatePresence>
    </div>
  );
}

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] as const },
});

/**
 * The first screen: what it does in one line, the download, and the app itself. The window tilts
 * a little with the pointer and the recording bar slides in over it, to show a recording under way.
 */
export function Hero() {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-5, 5]), { stiffness: 120, damping: 20 });
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [4, -4]), { stiffness: 120, damping: 20 });
  const track = (event: PointerEvent<HTMLDivElement>) => {
    if (reduce) return;
    const box = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - box.left) / box.width - 0.5);
    y.set((event.clientY - box.top) / box.height - 0.5);
  };
  const still = () => {
    x.set(0);
    y.set(0);
  };

  return (
    // The light runs the full width; the content keeps the page's column.
    <div className="relative isolate overflow-hidden">
      <Aurora />
      <section
        id="top"
        className="relative mx-auto grid min-h-[calc(100dvh-4rem)] max-w-7xl grid-cols-1 items-center gap-12 px-4 pt-12 pb-20 md:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:pt-16"
      >
        <div className="flex flex-col items-start gap-7">
          <motion.a
            {...(reduce ? {} : rise(0))}
            href="#new"
            className="group inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 py-1 pr-3 pl-1 text-sm font-semibold backdrop-blur-md transition-colors hover:border-accent"
          >
            <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 text-xs text-accent-ink">
              <Sparkle size={12} weight="fill" aria-hidden="true" />
              {t("hero.badge.new")}
            </span>
            {t("hero.badge.text")}
            <ArrowRight
              size={14}
              weight="bold"
              aria-hidden="true"
              className="text-accent transition-transform group-hover:translate-x-0.5"
            />
          </motion.a>
          <motion.h1
            {...(reduce ? {} : rise(0.06))}
            className="font-display text-5xl leading-[1.05] font-semibold tracking-tight md:text-6xl"
          >
            {t("hero.title.first")}
            <br />
            <span className="text-accent">{t("hero.title.second")}</span>
          </motion.h1>
          <motion.p
            {...(reduce ? {} : rise(0.12))}
            className="max-w-[34ch] text-lg leading-relaxed text-muted"
          >
            {t("hero.lead")}
          </motion.p>
          <motion.div {...(reduce ? {} : rise(0.24))} className="flex flex-wrap items-center gap-3">
            <DownloadButton size="lg" />
            <a
              href="#exports"
              className="group inline-flex h-12 items-center gap-2 rounded-full border border-line px-6 text-base font-semibold whitespace-nowrap transition-colors hover:border-accent hover:text-accent"
            >
              {t("hero.demo")}
              <ArrowRight
                size={18}
                weight="bold"
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-1"
              />
            </a>
          </motion.div>
        </div>

        <div
          className="hero-light relative -mx-2 [perspective:1600px] sm:mx-0 lg:w-[124%]"
          onPointerMove={track}
          onPointerLeave={still}
        >
          <motion.div
            style={reduce ? {} : { rotateX, rotateY }}
            initial={reduce ? false : { opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="shot"
          >
            <Shot name="editor" eager width={2880} height={1800} alt={t("hero.shot.editor")} />
          </motion.div>
          <motion.div
            initial={reduce ? false : { opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: "spring", stiffness: 90, damping: 18, delay: 0.9 }}
            className="absolute -bottom-6 left-2 w-[62%] max-w-[420px] drop-shadow-2xl sm:-left-6"
          >
            <Shot
              name="recorder-bar"
              eager
              width={1018}
              height={160}
              alt={t("hero.shot.recorderBar")}
            />
          </motion.div>
          <StepFeed />
        </div>
      </section>
    </div>
  );
}
