import {
  Buildings,
  Check,
  Copy,
  DownloadSimple,
  Browsers,
  Browser,
  GithubLogo,
  GoogleChromeLogo,
  Star,
  Hourglass,
  Info,
  Lightning,
  LinuxLogo,
  Storefront,
  TerminalWindow,
  WindowsLogo,
} from "@phosphor-icons/react";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import logoColour from "../assets/logo/logo-horizontal-colour.svg";
import logoWhite from "../assets/logo/logo-horizontal-white.svg";
import {
  releasePage,
  REPOSITORY_URL,
  useGitHub,
  useReleaseState,
  type ReleaseFile,
} from "../release";
import { localHref, rich, siteLanguage, t } from "../i18n";
import { ThemedImg } from "../theme/ThemedImg";
import { LanguagePicker } from "./LanguagePicker";
import { Reveal, SUPPORT_URL } from "./shared";

/**
 * The listings Microsoft, Google and Mozilla review before they're live. Each says "Waiting for
 * its listing" until it's set here: winget once Amluto.Steps is merged into microsoft/winget-pkgs,
 * and the stores' addresses once they're published.
 */
const LISTINGS: {
  winget: boolean;
  store: string | null;
  chrome: string | null;
  edge: string | null;
  firefox: string | null;
} = {
  // Amluto.Steps 1.0.0 merged into microsoft/winget-pkgs (#445938) on 24/11/2026.
  winget: true,
  // Published on the Microsoft Store (1.0.3) on 03/12/2026.
  store: "https://apps.microsoft.com/detail/9P6K3W69FX1J",
  chrome: null,
  // Published on Edge Add-ons on 25/11/2026.
  edge: "https://microsoftedge.microsoft.com/addons/detail/animhefbejdjnbcadofikjijcllhmmdp",
  // Approved on Firefox Add-ons on 28/11/2026.
  firefox: "https://addons.mozilla.org/firefox/addon/steps-by-amluto/",
};
const WINGET_COMMAND = "winget install Amluto.Steps";

/** A file's SHA-256 with a Copy button, so it can be checked against the download. */
function Checksum({ file, label }: { file: ReleaseFile; label: string }) {
  const [copied, setCopied] = useState(false);
  if (!file.sha256) return null;
  const hash = file.sha256;
  return (
    // Two rows of the grid around it (subgrid), so the boxes line up however many lines each
    // file name takes, with a short name sitting just above its box.
    <div className="row-span-2 grid grid-rows-subgrid gap-2">
      <span className="self-end text-sm text-muted">{label}</span>
      <div className="flex items-start gap-3 rounded-xl border border-line bg-page px-4 py-3">
        <code className="min-w-0 flex-1 font-mono text-[13px] leading-relaxed break-all">
          {hash}
        </code>
        <button
          type="button"
          aria-label={t("download.copySha", { name: file.name })}
          onClick={() => {
            void navigator.clipboard?.writeText(hash).then(() => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1600);
            });
          }}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold text-accent hover:bg-accent-soft"
        >
          {copied ? (
            <Check size={15} weight="bold" aria-hidden="true" />
          ) : (
            <Copy size={15} aria-hidden="true" />
          )}
          {copied ? t("common.copied") : t("common.copy")}
        </button>
      </div>
    </div>
  );
}

/** One of the other ways to get Steps: what it's for, and its download or its status. */
function Option({
  icon: Icon,
  title,
  body,
  children,
}: {
  icon: typeof WindowsLogo;
  title: string;
  body: ReactNode;
  children: ReactNode;
}) {
  return (
    <li className="flex flex-col gap-3 border-t border-line py-5 first:border-t-0 first:pt-0 sm:flex-row sm:items-start">
      <Icon size={26} weight="duotone" className="shrink-0 text-accent" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <h4 className="font-display text-lg font-semibold">{title}</h4>
        <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </li>
  );
}

/** A command to paste into a terminal, with a Copy button. */
function CopyCommand({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label={t("download.copyCommand", { command })}
      onClick={() => {
        void navigator.clipboard?.writeText(command).then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1600);
        });
      }}
      className={secondary}
    >
      {copied ? (
        <Check size={17} weight="bold" aria-hidden="true" />
      ) : (
        <Copy size={17} aria-hidden="true" />
      )}
      {copied ? t("common.copied") : t("download.copyCommandButton")}
    </button>
  );
}

/** The systems Steps is for, one tab each, Windows first (30/09/2026). */
const PLATFORMS = [
  { id: "windows", label: "Windows", icon: WindowsLogo },
  { id: "linux", label: "Linux", icon: LinuxLogo },
  { id: "browsers", label: "Browsers", icon: Browsers },
  // The code itself, and building it (03/10/2026).
  { id: "github", label: "GitHub", icon: GithubLogo },
] as const;
type Platform = (typeof PLATFORMS)[number]["id"];

/**
 * The main download for a tab: a big button, and what it is. Full width on a phone, where its words
 * may wrap: with large text "Download for Windows (.exe)" ran past the panel (02/10/2026).
 */
function MainDownload({
  href,
  file,
  label,
  icon: Icon = DownloadSimple,
  children,
}: {
  href: string;
  file: string | null;
  label: string;
  icon?: typeof WindowsLogo;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-4">
      <a
        href={href}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-center text-base font-semibold text-accent-ink transition-transform hover:-translate-y-0.5 active:scale-[0.98] sm:w-auto sm:whitespace-nowrap"
        {...(file ? { download: file } : {})}
      >
        <Icon size={20} weight="bold" aria-hidden="true" />
        {label}
      </a>
      <p className="text-sm text-muted">{children}</p>
    </div>
  );
}

/** Built and submitted, but not live until the store or winget's moderators approve it. */
const waiting = () => (
  <span className="inline-flex h-10 items-center gap-2 rounded-full bg-accent-soft px-4 text-sm font-semibold whitespace-nowrap text-accent">
    <Hourglass size={16} weight="duotone" aria-hidden="true" />
    {t("download.waiting")}
  </span>
);

const secondary =
  "inline-flex h-10 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold whitespace-nowrap transition-transform hover:-translate-y-0.5 hover:border-accent active:scale-[0.98]";

/**
 * The download: one tab per system, Windows first (30/09/2026). The current version is read
 * live from the site's own update file, so this page stays right after every release. While it
 * loads the buttons still work: they go to the files.
 */
export function Download() {
  const state = useReleaseState();
  const release = state.kind === "ready" ? state.release : null;
  const [platform, setPlatform] = useState<Platform>("windows");
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const version =
    state.kind === "loading" ? (
      <span className="inline-block h-4 w-48 animate-pulse rounded-full bg-surface-2 align-middle" />
    ) : release ? (
      release.published ? (
        t("download.versionReleased", { version: release.version, date: release.published })
      ) : (
        t("download.version", { version: release.version })
      )
    ) : (
      t("download.versionLatest")
    );

  // Arrow keys move between the tabs, as in any tab list; Home and End go to the ends.
  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = PLATFORMS.length - 1;
    const next =
      event.key === "ArrowRight"
        ? (index + 1) % PLATFORMS.length
        : event.key === "ArrowLeft"
          ? (index + last) % PLATFORMS.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : null;
    if (next === null) return;
    event.preventDefault();
    const target = PLATFORMS[next];
    if (!target) return;
    setPlatform(target.id);
    tabs.current[next]?.focus();
  };

  const checksums =
    release &&
    (platform === "windows"
      ? [release.portable, release.setup, release.msi]
      : platform === "linux" && release.linux
        ? [release.linux.deb, release.linux.appImage]
        : []);

  // Under the main download, beside the other ways to get Steps: what the browser and Windows may
  // say about an unsigned installer and how to keep it (03/10/2026: people were told to delete
  // it), and each file's SHA-256 to check it by. On a phone they come after the other ways.
  const releaseLink = (c: ReactNode) => (
    <a className="font-semibold text-accent hover:underline" href={releasePage(release?.version)}>
      {c}
    </a>
  );
  const warning = (
    <div className="flex gap-3 rounded-xl bg-accent-soft p-4 text-sm leading-relaxed">
      <Info size={20} weight="duotone" className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
      {platform === "windows" ? (
        <div className="flex min-w-0 flex-col gap-2">
          <p className="font-semibold">{t("download.warning.title")}</p>
          <p>{t("download.warning.stores")}</p>
          <p>
            {release?.setup.sha256
              ? rich("download.warning.unsignedScan", {
                  scan: (c) => (
                    <a
                      className="font-semibold text-accent hover:underline"
                      href={`https://www.virustotal.com/gui/file/${release.setup.sha256}`}
                    >
                      {c}
                    </a>
                  ),
                })
              : t("download.warning.unsigned")}
          </p>
          <ul className="flex list-disc flex-col gap-1 pl-5">
            <li>{rich("download.warning.keepEdge")}</li>
            <li>{rich("download.warning.keepChrome")}</li>
            <li>{rich("download.warning.keepWindows")}</li>
          </ul>
          <p>
            {rich(
              "download.warning.checkWindows",
              { release: releaseLink },
              { command: <code className="font-mono text-[13px]">Get-FileHash</code> },
            )}
          </p>
        </div>
      ) : (
        <p>
          {rich(
            "download.warning.checkLinux",
            { release: releaseLink },
            { command: <code className="font-mono text-[13px]">sha256sum</code> },
          )}
        </p>
      )}
    </div>
  );
  // On Windows they sit in three columns across the panel (03/12/2026).
  const hashes = (
    <>
      {state.kind === "loading" && (
        <div className="flex flex-col gap-2" aria-hidden="true">
          <span className="h-4 w-40 animate-pulse rounded-full bg-surface-2" />
          <span className="h-16 w-full animate-pulse rounded-xl bg-surface-2" />
        </div>
      )}
      {checksums && checksums.length > 0 && (
        <div className={`grid gap-x-5 gap-y-4 ${platform === "windows" ? "md:grid-cols-3" : ""}`}>
          {checksums.map((file) => (
            <Checksum
              key={file.name}
              file={file}
              label={t("download.sha256Of", { name: file.name })}
            />
          ))}
        </div>
      )}
    </>
  );
  const check = (
    <div className="flex flex-col gap-5 self-start lg:col-start-1 lg:row-start-2">
      {warning}
      {hashes}
    </div>
  );

  return (
    <section id="download" aria-labelledby="download-title" className="px-4 pb-24 md:px-8 md:pb-32">
      <Reveal className="ring-panel mx-auto max-w-5xl overflow-hidden rounded-[var(--radius-panel)]">
        <div className="flex flex-col gap-6 px-6 pt-8 sm:px-8 md:px-12 md:pt-12">
          <h2 id="download-title" className="font-display text-4xl font-semibold tracking-tight">
            {t("download.title")}
          </h2>
          <p className="text-lg leading-relaxed text-muted">{t("download.intro")}</p>
          <div
            role="tablist"
            aria-label={t("download.chooseSystem")}
            className="flex gap-1 overflow-x-auto overflow-y-hidden shadow-[inset_0_-1px_0_var(--color-line)]"
          >
            {PLATFORMS.map((item, index) => {
              const selected = platform === item.id;
              return (
                <button
                  key={item.id}
                  ref={(element) => {
                    tabs.current[index] = element;
                  }}
                  type="button"
                  role="tab"
                  id={`download-tab-${item.id}`}
                  aria-selected={selected}
                  aria-controls={`download-panel-${item.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setPlatform(item.id)}
                  onKeyDown={(event) => onTabKey(event, index)}
                  className={`inline-flex flex-1 items-center justify-center gap-2 border-b-2 px-2 py-3 text-sm font-semibold whitespace-nowrap transition-colors sm:flex-none sm:px-4 sm:text-base ${selected ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink"}`}
                >
                  <item.icon
                    size={20}
                    weight="duotone"
                    aria-hidden="true"
                    className="hidden sm:block"
                  />
                  {item.id === "browsers" ? t("download.platform.browsers") : item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          role="tabpanel"
          id={`download-panel-${platform}`}
          aria-labelledby={`download-tab-${platform}`}
          className="grid grid-cols-1 gap-10 px-6 py-8 sm:px-8 md:p-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:grid-rows-[auto_1fr]"
        >
          {platform === "windows" && (
            <>
              {/* Left: the Store, then the other ways that need nothing from IT. Right: the
                  files to download, with what the browser may say about them. The hashes go
                  across the bottom (03/12/2026). */}
              <div className="flex flex-col gap-10 lg:col-start-1 lg:row-start-1">
                <div>
                  {/* The Store by default (03/12/2026): it has no certificate warnings, and it
                      keeps Steps up to date. The setup .exe is with the other ways. */}
                  {LISTINGS.store ? (
                    <MainDownload
                      href={LISTINGS.store}
                      file={null}
                      label={t("download.store.button")}
                      icon={Storefront}
                    >
                      {t("download.store.body")}
                      <br />
                      {version}
                    </MainDownload>
                  ) : (
                    <MainDownload
                      href={release?.setup.url ?? releasePage()}
                      file={release?.setup.name ?? null}
                      label={t("download.setupMain.button")}
                    >
                      {t("download.setupMain.body")}
                      <br />
                      {version}
                    </MainDownload>
                  )}
                </div>
                <div>
                  {LISTINGS.store && (
                    <h3 className="mb-5 font-display text-xl font-semibold">
                      {t("download.alternatives")}
                    </h3>
                  )}
                  <ul>
                    <Option
                      icon={TerminalWindow}
                      title="winget"
                      body={rich(
                        "download.winget.body",
                        {},
                        {
                          command: (
                            <code className="font-mono text-[13px] text-ink">{WINGET_COMMAND}</code>
                          ),
                          scope: (
                            <code className="font-mono text-[13px] text-ink">--scope machine</code>
                          ),
                        },
                      )}
                    >
                      {LISTINGS.winget ? <CopyCommand command={WINGET_COMMAND} /> : waiting()}
                    </Option>
                    <Option
                      icon={Lightning}
                      title={t("download.portable")}
                      body={t("download.portable.body")}
                    >
                      <a
                        href={release?.portable.url ?? releasePage()}
                        className={secondary}
                        {...(release ? { download: release.portable.name } : {})}
                      >
                        <DownloadSimple size={17} weight="bold" aria-hidden="true" />
                        {t("download.portable")}
                      </a>
                    </Option>
                  </ul>
                </div>
              </div>
              <div className="flex flex-col gap-8 self-start lg:col-start-2 lg:row-start-1">
                {/* In one column this list follows Portable: a line between them, as between
                    the other rows, and no gap above it. */}
                <ul className="-mt-10 border-t border-line pt-5 lg:mt-0 lg:border-t-0 lg:pt-0">
                  {LISTINGS.store && (
                    <Option
                      icon={WindowsLogo}
                      title={t("download.setupExe")}
                      body={t("download.setupExe.body")}
                    >
                      <a
                        href={release?.setup.url ?? releasePage()}
                        className={secondary}
                        {...(release ? { download: release.setup.name } : {})}
                      >
                        <DownloadSimple size={17} weight="bold" aria-hidden="true" />
                        {t("download.setupExe")}
                      </a>
                    </Option>
                  )}
                  <Option
                    icon={Buildings}
                    title={t("download.msi.title")}
                    body={t("download.msi.body")}
                  >
                    <span className="flex flex-wrap gap-2">
                      <a href={release?.msi.url ?? releasePage()} className={secondary}>
                        <DownloadSimple size={17} weight="bold" aria-hidden="true" />
                        MSI
                      </a>
                      <a href={localHref("/it/")} className={secondary}>
                        {t("common.footer.itGuide")}
                      </a>
                    </span>
                  </Option>
                </ul>
                {warning}
              </div>
              <div className="flex flex-col gap-5 lg:col-span-2 lg:row-start-2">{hashes}</div>
            </>
          )}

          {platform === "linux" &&
            (release?.linux ? (
              <>
                <div className="lg:col-start-1 lg:row-start-1">
                  <MainDownload
                    href={release.linux.deb.url}
                    file={release.linux.deb.name}
                    label={t("download.linux.button")}
                  >
                    {t("download.linux.body")}
                    <br />
                    {version}
                  </MainDownload>
                </div>
                <ul className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
                  <Option icon={LinuxLogo} title="AppImage" body={t("download.appImage.body")}>
                    <a
                      href={release.linux.appImage.url}
                      className={secondary}
                      download={release.linux.appImage.name}
                    >
                      <DownloadSimple size={17} weight="bold" aria-hidden="true" />
                      AppImage
                    </a>
                  </Option>
                </ul>
                {check}
              </>
            ) : (
              <p className="text-muted">
                {state.kind === "loading" ? version : t("download.linux.soon")}
              </p>
            ))}

          {platform === "github" && <GitHubPanel />}

          {platform === "browsers" && (
            <>
              <div className="flex flex-col gap-3">
                <p className="text-lg leading-relaxed">{t("download.browsers.lead")}</p>
                <p className="text-sm leading-relaxed text-muted">{t("download.browsers.note")}</p>
              </div>
              <ul>
                <Option icon={GoogleChromeLogo} title="Chrome" body={t("download.chrome.body")}>
                  {LISTINGS.chrome ? (
                    <a href={LISTINGS.chrome} className={secondary}>
                      <GoogleChromeLogo size={17} weight="bold" aria-hidden="true" />
                      {t("download.addTo", { browser: "Chrome" })}
                    </a>
                  ) : (
                    waiting()
                  )}
                </Option>
                <Option icon={Browser} title="Edge" body={t("download.edge.body")}>
                  {LISTINGS.edge ? (
                    <a href={LISTINGS.edge} className={secondary}>
                      <Browser size={17} weight="bold" aria-hidden="true" />
                      {t("download.addTo", { browser: "Edge" })}
                    </a>
                  ) : (
                    waiting()
                  )}
                </Option>
                <Option icon={Browser} title="Firefox" body={t("download.firefox.body")}>
                  {LISTINGS.firefox ? (
                    <a href={LISTINGS.firefox} className={secondary}>
                      <Browser size={17} weight="bold" aria-hidden="true" />
                      {t("download.addTo", { browser: "Firefox" })}
                    </a>
                  ) : (
                    waiting()
                  )}
                </Option>
              </ul>
            </>
          )}
        </div>
      </Reveal>
    </section>
  );
}

/** The code on GitHub: the repository, its stars as of the last deploy, and how to build it. */
function GitHubPanel() {
  const github = useGitHub();
  return (
    <>
      <div className="flex flex-col items-start gap-4">
        <a
          href={REPOSITORY_URL}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-center text-base font-semibold text-accent-ink transition-transform hover:-translate-y-0.5 active:scale-[0.98] sm:w-auto sm:whitespace-nowrap"
        >
          <GithubLogo size={20} weight="bold" aria-hidden="true" />
          amluto-solutions/steps
        </a>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          {/* Not while it's 0: "0 stars" puts people off more than no count. */}
          {github && github.stars > 0 && (
            <a
              href={`${REPOSITORY_URL}/stargazers`}
              className="inline-flex items-center gap-1.5 font-semibold text-ink hover:text-accent"
            >
              <Star size={16} weight="fill" className="text-accent" aria-hidden="true" />
              {/* One form for every count: languages have up to six plural forms (19/12/2026). */}
              {t("download.github.stars", { count: github.stars.toLocaleString(siteLanguage()) })}
            </a>
          )}
          <span>{t("download.github.license")}</span>
        </p>
        <p className="text-sm leading-relaxed text-muted">{t("download.github.intro")}</p>
        <span className="flex flex-wrap gap-2">
          <a href={`${REPOSITORY_URL}/issues`} className={secondary}>
            {t("download.github.issues")}
          </a>
          <a href={`${REPOSITORY_URL}/releases`} className={secondary}>
            {t("download.github.releases")}
          </a>
        </span>
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        <h3 className="font-display text-lg font-semibold">{t("download.github.build.title")}</h3>
        <p className="text-sm leading-relaxed text-muted">{t("download.github.build.needs")}</p>
        <pre className="overflow-x-auto rounded-xl border border-line bg-page px-4 py-3 font-mono text-[13px] leading-relaxed">
          <code>
            {`npm install\nnpm run dev              # ${t("download.github.build.dev")}\nnpm run tauri -- build   # ${t("download.github.build.installers")}`}
          </code>
        </pre>
        <p className="text-sm leading-relaxed text-muted">
          {rich("download.github.build.other", {
            readme: (c) => (
              <a
                className="font-semibold text-accent hover:underline"
                href={`${REPOSITORY_URL}#building-it-yourself`}
              >
                {c}
              </a>
            ),
          })}
        </p>
      </div>
    </>
  );
}

/**
 * The company's legal line, as on amluto.com: English in every language (22/12/2026), so it is
 * not one of the translated texts.
 */
const LEGAL_LINE =
  "Amluto Solutions Ltd. Registered in England and Wales, company number 17345588. VAT number GB 526043906. Registered office: Truwood House, Queens Lane, Bromfield Industrial Estate, Mold, Flintshire CH7 1XB.";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 text-sm text-muted md:flex-row md:items-center md:px-8">
        <a
          href="https://amluto.com"
          className="w-fit rounded-sm transition-opacity hover:opacity-80"
          aria-label={t("common.footer.amluto")}
        >
          <ThemedImg
            light={logoColour}
            dark={logoWhite}
            alt=""
            width={112}
            height={24}
            className="h-5 w-auto"
          />
        </a>
        <span className="flex-1">{t("common.footer.copyright")}</span>
        <nav aria-label={t("common.footer.label")} className="flex flex-wrap items-center gap-6">
          <a className="hover:text-ink" href={localHref("/help/")}>
            {t("common.nav.help")}
          </a>
          <a className="hover:text-ink" href={localHref("/it/")}>
            {t("common.footer.itGuide")}
          </a>
          <a className="hover:text-ink" href="https://privacy.amluto.com/">
            {t("common.footer.privacy")}
          </a>
          <a className="hover:text-ink" href={REPOSITORY_URL}>
            {t("common.footer.source")}
          </a>
          <a className="hover:text-ink" href={SUPPORT_URL}>
            {t("common.footer.support")}
          </a>
          <a className="hover:text-ink" href="mailto:steps@amluto.com">
            steps@amluto.com
          </a>
          <LanguagePicker />
        </nav>
      </div>
      <p
        lang="en"
        dir="ltr"
        className="mx-auto max-w-7xl px-4 pb-8 text-xs leading-relaxed text-muted md:px-8"
      >
        {LEGAL_LINE}
      </p>
    </footer>
  );
}
