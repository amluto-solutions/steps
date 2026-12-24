import { ArrowRight, Buildings, DownloadSimple, FileZip } from "@phosphor-icons/react";
import { motion } from "motion/react";
import type { ReactNode } from "react";

import { C, DocPage, DocSection, Note, Table } from "../components/doc";
import { CodeBlock } from "../components/shared";
import { localHref, rich, siteLanguage, t } from "../i18n";
import { releasePage, useReleaseState } from "../release";

/**
 * steps.amluto.com/it/: everything an IT team needs to deploy Steps and set it up for
 * everyone. Every claim here matches docs/spec/07-settings-and-policy.md, docs/spec/10-distribution.md
 * and the ADMX in apps/desktop/policy; change them together.
 */

const POLICY_ZIP = `/it/amluto-steps-policy-templates.zip?v=${__POLICY_VERSION__}`;
const KEY = "Software\\Policies\\Amluto\\Steps";
const SITE = "steps.amluto.com";

/** The titles are looked up at render: the words load before the first render, not before modules run. */
const sections = () => [
  { id: "installers", title: t("it.section.installers") },
  { id: "msi", title: t("it.section.msi") },
  { id: "properties", title: t("it.section.properties") },
  { id: "group-policy", title: t("it.section.groupPolicy") },
  { id: "intune", title: t("it.section.intune") },
  { id: "registry", title: t("it.section.registry") },
  { id: "recipes", title: t("it.section.recipes") },
  { id: "locks", title: t("it.section.locks") },
  { id: "updates", title: t("it.section.updates") },
  { id: "privacy", title: t("it.section.privacy") },
  { id: "files", title: t("it.section.files") },
  { id: "special", title: t("it.section.special") },
  { id: "uninstall", title: t("it.section.uninstall") },
  { id: "linux", title: t("it.section.linux") },
  { id: "help", title: t("it.section.help") },
];

/** A value, file name, key or setting in running text, as a slot of a message. */
const code = (text: string) => <C>{text}</C>;

const email = <a href="mailto:steps@amluto.com">steps@amluto.com</a>;

function Section({ id, children }: { id: string; children: ReactNode }) {
  const section = sections().find((found) => found.id === id) ?? { id, title: "" };
  return <DocSection section={section}>{children}</DocSection>;
}

function Recipe({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 rounded-[var(--radius-panel)] border border-line bg-surface p-6">
      <h3 className="font-display text-xl font-semibold tracking-tight text-ink">{title}</h3>
      {children}
    </div>
  );
}

function Header() {
  const state = useReleaseState();
  const release = state.kind === "ready" ? state.release : null;
  const facts = [
    { label: t("it.fact.runsOn"), value: t("it.fact.runsOnValue") },
    { label: t("it.fact.installs"), value: t("it.fact.installsValue") },
    {
      label: t("it.fact.settings"),
      // A zero-width space after each backslash: the path breaks there, never inside a word.
      value: t("it.fact.settingsValue", {
        hklm: "HKLM",
        hkcu: `HKCU\\${KEY}`.replaceAll("\\", "\\​"),
      }),
    },
    { label: t("it.fact.talksTo"), value: t("it.fact.talksToValue") },
  ];
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="hero-light pointer-events-none absolute inset-0" aria-hidden="true" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 md:px-8 md:py-24 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end"
      >
        <div className="flex flex-col gap-6">
          <p className="inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-accent uppercase">
            <Buildings size={18} weight="duotone" aria-hidden="true" />
            {t("it.header.eyebrow")}
          </p>
          <h1 className="max-w-[18ch] font-display text-4xl leading-[1.05] font-semibold tracking-tight md:text-6xl">
            {t("it.header.title")}
          </h1>
          <p className="max-w-[60ch] text-lg leading-relaxed text-muted">{t("it.header.intro")}</p>
          <div className="flex flex-wrap gap-3">
            <a
              href={POLICY_ZIP}
              download
              className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 font-semibold whitespace-nowrap text-accent-ink transition-transform duration-200 ease-out hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
            >
              <FileZip size={20} weight="bold" aria-hidden="true" />
              {t("it.header.templates")}
            </a>
            <a
              href={release?.msi.url ?? releasePage()}
              className="inline-flex h-12 items-center gap-2 rounded-full border border-line bg-surface px-6 font-semibold whitespace-nowrap transition-transform duration-200 ease-out hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
            >
              <DownloadSimple size={20} weight="bold" aria-hidden="true" />
              {release
                ? t("it.header.msiVersion", { version: release.version })
                : t("it.header.msi")}
            </a>
          </div>
        </div>
        <dl className="grid gap-px overflow-hidden rounded-[var(--radius-panel)] border border-line bg-line sm:grid-cols-2">
          {facts.map((fact, index) => (
            <div key={index} className="flex flex-col gap-1 bg-surface p-5">
              <dt className="text-xs font-semibold tracking-wide text-muted uppercase">
                {fact.label}
              </dt>
              <dd className="text-sm leading-relaxed break-words">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </motion.div>
    </section>
  );
}

function Guide() {
  const state = useReleaseState();
  const msi = state.kind === "ready" ? state.release.msi.name : "amluto-steps-x64.msi";
  const setup = state.kind === "ready" ? state.release.setup.name : "amluto-steps-x64-setup.exe";
  const sha = state.kind === "ready" ? state.release.msi.sha256 : null;
  const downloadLink = { download: (c: ReactNode) => <a href={localHref("/#download")}>{c}</a> };
  const cmdAdmin = t("it.code.cmdAdmin");
  const msiProperties = t("it.code.msiProperties");

  return (
    <>
      <Section id="installers">
        <p>{rich("it.installers.intro", {}, { setting: "DisableUpdateCheck" })}</p>
        <Table
          label={t("it.installers.tableLabel")}
          head={["", "MSI", t("it.installers.colSetup")]}
          rows={[
            [t("it.installers.file"), <C key="m">{msi}</C>, <C key="s">{setup}</C>],
            [
              t("it.installers.installsFor"),
              t("it.installers.installsForMsi"),
              t("it.installers.installsForSetup"),
            ],
            [
              t("it.installers.updates"),
              t("it.installers.updatesMsi"),
              t("it.installers.updatesSetup", { site: SITE }),
            ],
            [
              t("it.installers.settingsAtInstall"),
              t("it.installers.settingsAtInstallMsi"),
              t("it.installers.settingsAtInstallSetup"),
            ],
            [
              t("it.installers.bestFor"),
              t("it.installers.bestForMsi"),
              t("it.installers.bestForSetup"),
            ],
          ]}
        />
        <p>{rich("it.installers.webview", {}, { email })}</p>
      </Section>

      <Section id="msi">
        <p>{t("it.msi.quiet")}</p>
        <CodeBlock
          className=""
          wrap
          language={cmdAdmin}
          code={`msiexec /i ${msi} /quiet /norestart /l*v "%TEMP%\\amluto-steps-install.log"`}
        />
        <p>{t("it.msi.withProperties")}</p>
        <CodeBlock
          className=""
          wrap
          language={cmdAdmin}
          code={`msiexec /i ${msi} /quiet /norestart DISABLEKEYSTROKES=1 EXCLUDEDAPPS="KeePass.exe;payroll.exe" AUTOSTART=1`}
        />
        <p>{t("it.msi.upgrade")}</p>
        <Note tone="warn">
          {rich(
            "it.msi.paths",
            {},
            {
              variable: "%USERPROFILE%",
              cmd: code(".cmd"),
              escaped: code("%%USERPROFILE%%"),
              msiexec: "msiexec",
            },
          )}
        </Note>
        {sha && <p className="text-sm">{rich("it.msi.sha", {}, { file: msi, sha: code(sha) })}</p>}
      </Section>

      <Section id="properties">
        <p>{rich("it.properties.intro", {}, { key: code(`HKLM\\${KEY}`) })}</p>
        <Table
          label={t("it.properties.tableLabel")}
          head={[
            t("it.properties.colProperty"),
            t("it.properties.colValue"),
            t("it.properties.colExample"),
          ]}
          rows={[
            [
              "LIBRARIES",
              "Libraries",
              <C key="1">"Team guides=%USERPROFILE%\Contoso\Guides - Documents"</C>,
            ],
            ["DEFAULTLIBRARY", "DefaultLibrary", <C key="2">"Team guides"</C>],
            ["EXCLUDEDAPPS", "ExcludedApps", <C key="3">"KeePass.exe;payroll.exe"</C>],
            ["BLURTERMS", "BlurTerms", <C key="4">"Project Falcon;CUST-"</C>],
            [
              "SENSITIVEFIELDPATTERNS",
              "SensitiveFieldPatterns",
              <C key="5">"customer reference"</C>,
            ],
            [
              "BRANDPROFILES",
              "BrandProfiles",
              <C key="6">"\\fileserver\brands\Contoso.amlbrand"</C>,
            ],
            ["DEFAULTPDFBRAND", "DefaultPdfBrand", <C key="7">contoso</C>],
            ["APPCOLOURSBRAND", "AppColoursBrand", <C key="8">contoso</C>],
            ["AUTOSTART", "AutoStart", <C key="9">{t("it.properties.onOff")}</C>],
            ["LOCKED", "Locked", <C key="10">"ScreenshotMode;ExportFolder"</C>],
            ["DISABLEKEYSTROKES", "DisableKeystrokeRecording", <C key="11">1</C>],
            [
              "RECORDTYPINGBYDEFAULT",
              "RecordTypingByDefault",
              <C key="13">{t("it.properties.tickedUnticked")}</C>,
            ],
            [
              "INCLUDEOUTPUTBYDEFAULT",
              "IncludeCommandOutputByDefault",
              <C key="14">{t("it.properties.tickedUnticked")}</C>,
            ],
            [
              "BLURSTRENGTH",
              "BlurStrength",
              <C key="15">
                {t("it.properties.strength", {
                  light: "light",
                  standard: "standard",
                  thorough: "thorough",
                })}
              </C>,
            ],
            ["SHOWUNNAMEDTYPING", "ShowUnnamedTyping", <C key="16">{t("it.properties.shown")}</C>],
            ["DISABLEGUIDELOCKS", "DisableGuideLocks", <C key="19">1</C>],
            [
              "GUIDELOCKRECOVERYPASSWORD",
              "GuideLockRecoveryPassword",
              <C key="20">pbkdf2-sha256$600000$…</C>,
            ],
            ["RECORDPCANDLOGIN", "RecordPcAndLogin", <C key="21">{t("it.properties.recorded")}</C>],
            ["STEPSLANGUAGE", "Language", <C key="17">de</C>],
            [
              "LANGUAGETONE",
              "LanguageTone",
              <C key="18">
                {t("it.properties.tone", { casual: "casual", plain: "plain", formal: "formal" })}
              </C>,
            ],
            ["DISABLEUPDATECHECK", "DisableUpdateCheck", <C key="12">1</C>],
          ]}
        />
        <p>
          {rich(
            "it.properties.note",
            { registry: (c) => <a href="#registry">{c}</a> },
            { property: code("STEPSLANGUAGE"), windows: code("LANGUAGE") },
          )}
        </p>
      </Section>

      <Section id="group-policy">
        <ol className="flex list-decimal flex-col gap-3 pl-5 marker:font-semibold marker:text-accent">
          <li>
            {rich(
              "it.gp.step1",
              { download: (c) => <a href={POLICY_ZIP}>{c}</a> },
              {
                admx: code("AmlutoSteps.admx"),
                adml: code("en-US\\AmlutoSteps.adml"),
                folder: code("PolicyDefinitions"),
              },
            )}
          </li>
          <li>
            {rich(
              "it.gp.step2",
              {},
              {
                central: <C>\\&lt;domain&gt;\SYSVOL\&lt;domain&gt;\Policies\PolicyDefinitions</C>,
                local: code("C:\\Windows\\PolicyDefinitions"),
                adml: code(".adml"),
                enUs: code("en-US"),
              },
            )}
          </li>
          <li>{rich("it.gp.step3")}</li>
          <li>{rich("it.gp.step4", {}, { gpupdate: code("gpupdate") })}</li>
        </ol>
        <Table
          label={t("it.gp.tableLabel")}
          head={[t("it.gp.colSetting"), t("it.gp.colFolder"), t("it.gp.colValue")]}
          rows={[
            ["Add libraries", "Libraries", "Libraries"],
            ["Default library for new recordings", "Libraries", "DefaultLibrary"],
            ["Apps never recorded", "Recording", "ExcludedApps"],
            ["Language tone of new recordings", "Recording", "LanguageTone"],
            ["Always-blur words", "Privacy", "BlurTerms"],
            ["Sensitive field names", "Privacy", "SensitiveFieldPatterns"],
            ["Blur suggestions", "Privacy", "BlurStrength"],
            ["Turn off “Record what’s typed”", "Privacy", "DisableKeystrokeRecording"],
            [
              "Start recordings with “Record what’s typed” ticked",
              "Privacy",
              "RecordTypingByDefault",
            ],
            [
              "Start recordings with “Include command output” ticked",
              "Privacy",
              "IncludeCommandOutputByDefault",
            ],
            ["Show typing into unnamed boxes", "Privacy", "ShowUnnamedTyping"],
            ["Record the PC name and Windows login in guides", "Privacy", "RecordPcAndLogin"],
            ["Turn off guide password locks", "Libraries", "DisableGuideLocks"],
            ["Recovery password for locked guides", "Libraries", "GuideLockRecoveryPassword"],
            ["Deploy brands", "Branding", "BrandProfiles"],
            ["Default brand for exports", "Branding", "DefaultPdfBrand"],
            ["App colours", "Branding", "AppColoursBrand"],
            ["Start with Windows", "Steps", "AutoStart"],
            ["Lock settings", "Steps", "Locked"],
            ["Turn off update checks", "Steps", "DisableUpdateCheck"],
            ["Language of Steps", "Steps", "Language"],
          ]}
        />
        <p>{t("it.gp.note")}</p>
        {/* Only the en-US ADML ships, so the editor shows the setting names in English. */}
        {siteLanguage() !== "en" && <p>{t("it.gp.namesNote")}</p>}
      </Section>

      <Section id="intune">
        <p>{rich("it.intune.app", {}, { example: code("DISABLEKEYSTROKES=1") })}</p>
        <p>
          {rich(
            "it.intune.settings",
            {},
            { admx: code("AmlutoSteps.admx"), adml: code("AmlutoSteps.adml") },
          )}
        </p>
        <div className="flex flex-wrap gap-3 text-sm">
          <a
            href={`/it/policy/AmlutoSteps.admx?v=${__POLICY_VERSION__}`}
            download
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 font-semibold text-ink hover:border-accent"
          >
            <DownloadSimple size={16} weight="bold" aria-hidden="true" />
            AmlutoSteps.admx
          </a>
          <a
            href={`/it/policy/en-US/AmlutoSteps.adml?v=${__POLICY_VERSION__}`}
            download
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 font-semibold text-ink hover:border-accent"
          >
            <DownloadSimple size={16} weight="bold" aria-hidden="true" />
            AmlutoSteps.adml
          </a>
        </div>
        <p>{rich("it.intune.profile")}</p>
      </Section>

      <Section id="registry">
        <p>{t("it.registry.intro")}</p>
        <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-accent">
          <li>
            {rich(
              "it.registry.scope",
              {},
              { hklm: code(`HKLM\\${KEY}`), hkcu: code(`HKCU\\${KEY}`) },
            )}
          </li>
          <li>
            {rich(
              "it.registry.precedence",
              {},
              {
                excludedApps: code("ExcludedApps"),
                blurTerms: code("BlurTerms"),
                sensitive: code("SensitiveFieldPatterns"),
                locked: code("Locked"),
              },
            )}
          </li>
          <li>{t("it.registry.read")}</li>
        </ul>
        <Table
          label={t("it.registry.tableLabel")}
          head={[t("it.registry.colValue"), t("it.registry.colType"), t("it.registry.colDoes")]}
          rows={[
            [
              "Libraries",
              "Multi-string",
              rich("it.registry.libraries", {}, { format: code("Name=Path") }),
            ],
            ["DefaultLibrary", "String", t("it.registry.defaultLibrary")],
            [
              "ExcludedApps",
              "Multi-string",
              rich("it.registry.excludedApps", {}, { example: code("KeePass.exe") }),
            ],
            ["BlurTerms", "Multi-string", t("it.registry.blurTerms")],
            ["SensitiveFieldPatterns", "Multi-string", t("it.registry.sensitiveFields")],
            [
              "BrandProfiles",
              "Multi-string",
              rich("it.registry.brandProfiles", {}, { ext: code(".amlbrand") }),
            ],
            ["DefaultPdfBrand", "String", t("it.registry.defaultPdfBrand")],
            ["AppColoursBrand", "String", t("it.registry.appColoursBrand")],
            ["AutoStart", "DWORD", t("it.registry.autoStart")],
            ["Locked", "Multi-string", t("it.registry.locked")],
            ["DisableKeystrokeRecording", "DWORD", t("it.registry.disableKeystrokes")],
            ["RecordTypingByDefault", "DWORD", t("it.registry.typingByDefault")],
            ["IncludeCommandOutputByDefault", "DWORD", t("it.registry.outputByDefault")],
            ["ShowUnnamedTyping", "DWORD", t("it.registry.unnamedTyping")],
            ["DisableGuideLocks", "DWORD", t("it.registry.disableGuideLocks")],
            [
              "GuideLockRecoveryPassword",
              "String",
              rich("it.registry.recoveryPassword", {
                locks: (c) => <a href="#locks">{c}</a>,
              }),
            ],
            ["RecordPcAndLogin", "DWORD", t("it.registry.pcAndLogin")],
            [
              "BlurStrength",
              "String",
              rich(
                "it.registry.blurStrength",
                {},
                { light: code("light"), standard: code("standard"), thorough: code("thorough") },
              ),
            ],
            [
              "Language",
              "String",
              rich(
                "it.registry.language",
                {},
                {
                  de: code("de"),
                  ptBr: code("pt-BR"),
                  srLatn: code("sr-Latn"),
                  zhHant: code("zh-Hant"),
                },
              ),
            ],
            [
              "LanguageTone",
              "String",
              rich(
                "it.registry.languageTone",
                {},
                { casual: code("casual"), plain: code("plain"), formal: code("formal") },
              ),
            ],
            ["DisableUpdateCheck", "DWORD", t("it.registry.disableUpdateCheck")],
          ]}
        />
        <Table
          label={t("it.locked.tableLabel")}
          head={[t("it.locked.colIn", { name: "Locked" }), t("it.locked.colHeld")]}
          rows={[
            ["ScreenshotMode", t("it.locked.screenshotMode")],
            ["ScreenshotQuality", t("it.locked.screenshotQuality")],
            ["Monitors", t("it.locked.monitors")],
            ["AppSwitchSteps", t("it.locked.appSwitchSteps")],
            ["ExportFolder", t("it.locked.exportFolder")],
            ["AskWhereToSave", t("it.locked.askWhereToSave")],
            [
              "IncludeOriginals",
              rich("it.locked.includeOriginals", {}, { ext: code(".amlsteps") }),
            ],
          ]}
        />
        <p>{t("it.registry.tryOne")}</p>
        <CodeBlock
          className=""
          wrap
          language="PowerShell"
          code={`$key = "HKLM:\\SOFTWARE\\Policies\\Amluto\\Steps"
New-Item -Path $key -Force | Out-Null
New-ItemProperty -Path $key -Name DisableKeystrokeRecording -PropertyType DWord -Value 1 -Force
New-ItemProperty -Path $key -Name ExcludedApps -PropertyType MultiString -Value @("KeePass.exe", "payroll.exe") -Force`}
        />
      </Section>

      <Section id="recipes">
        <div className="grid gap-5 xl:grid-cols-2">
          <Recipe title={t("it.recipes.sharepoint.title")}>
            <p>{t("it.recipes.sharepoint.text")}</p>
            <CodeBlock
              className=""
              wrap
              language={msiProperties}
              code={`LIBRARIES="Team guides=%USERPROFILE%\\Contoso\\Guides - Documents" DEFAULTLIBRARY="Team guides"`}
            />
          </Recipe>
          <Recipe title={t("it.recipes.brand.title")}>
            <p>
              {rich(
                "it.recipes.brand.text",
                {},
                {
                  ext: code(".amlbrand"),
                  id: code('"id"'),
                  profile: code('"profile"'),
                  amluto: code("amluto"),
                },
              )}
            </p>
            <CodeBlock
              className=""
              wrap
              language={msiProperties}
              code={`BRANDPROFILES="\\\\fileserver\\brands\\Contoso.amlbrand" DEFAULTPDFBRAND="contoso" APPCOLOURSBRAND="contoso"`}
            />
          </Recipe>
          <Recipe title={t("it.recipes.clicks.title")}>
            <p>{t("it.recipes.clicks.text")}</p>
            <CodeBlock
              className=""
              wrap
              language={t("it.code.msiProperty")}
              code="DISABLEKEYSTROKES=1"
            />
          </Recipe>
          <Recipe title={t("it.recipes.secrets.title")}>
            <p>{t("it.recipes.secrets.text")}</p>
            <CodeBlock
              className=""
              wrap
              language={msiProperties}
              code={`EXCLUDEDAPPS="KeePass.exe;payroll.exe" BLURTERMS="CUST-;Project Falcon" SENSITIVEFIELDPATTERNS="customer reference"`}
            />
          </Recipe>
        </div>
      </Section>

      <Section id="locks">
        <p>{rich("it.locks.how", {}, { file: code("password-lock.json") })}</p>
        <p>{t("it.locks.limits")}</p>
        <p>{rich("it.locks.recovery", {}, { value: code("GuideLockRecoveryPassword") })}</p>
        <CodeBlock
          className=""
          wrap
          language="PowerShell"
          code={`$password = Read-Host "Recovery password" -AsSecureString
$plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($password))
$salt = New-Object byte[] 16
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($salt)
$kdf = New-Object Security.Cryptography.Rfc2898DeriveBytes($plain, $salt, 600000, [Security.Cryptography.HashAlgorithmName]::SHA256)
"pbkdf2-sha256\`$600000\`$$([Convert]::ToBase64String($salt))\`$$([Convert]::ToBase64String($kdf.GetBytes(32)))"`}
        />
        <p>
          {rich(
            "it.locks.history",
            {},
            { history: code("history.json"), record: code("RecordPcAndLogin") },
          )}
        </p>
      </Section>

      <Section id="updates">
        <ul className="flex list-disc flex-col gap-3 pl-5 marker:text-accent">
          <li>{rich("it.updates.msi")}</li>
          <li>{rich("it.updates.setup", {}, { site: SITE })}</li>
          <li>{t("it.updates.request")}</li>
          <li>{t("it.updates.signed")}</li>
          <li>{rich("it.updates.disable", {}, { policy: code("DisableUpdateCheck") })}</li>
        </ul>
      </Section>

      <Section id="privacy">
        <p>{t("it.privacy.intro")}</p>
        <Table
          label={t("it.privacy.tableLabel")}
          head={[t("it.privacy.colWhat"), t("it.privacy.colWhen"), t("it.privacy.colKept")]}
          rows={[
            [t("it.privacy.clicks.what"), t("it.privacy.clicks.when"), t("it.privacy.clicks.kept")],
            [
              t("it.privacy.control.what"),
              t("it.privacy.control.when"),
              t("it.privacy.control.kept"),
            ],
            [t("it.privacy.app.what"), t("it.privacy.app.when"), t("it.privacy.app.kept")],
            [t("it.privacy.keys.what"), t("it.privacy.keys.when"), t("it.privacy.keys.kept")],
            [t("it.privacy.output.what"), t("it.privacy.output.when"), t("it.privacy.output.kept")],
            [
              t("it.privacy.pc.what"),
              t("it.privacy.pc.when", { name: "RecordPcAndLogin" }),
              t("it.privacy.pc.kept"),
            ],
            [t("it.privacy.ocr.what"), t("it.privacy.ocr.when"), t("it.privacy.ocr.kept")],
          ]}
        />
        <p>{t("it.privacy.never")}</p>
      </Section>

      <Section id="files">
        <Table
          label={t("it.files.tableLabel")}
          head={[t("it.files.colFolder"), t("it.files.colWhat")]}
          rows={[
            [<C key="1">Documents\Steps</C>, t("it.files.documents")],
            [<C key="2">%APPDATA%\Amluto\Steps</C>, t("it.files.appdata")],
            [<C key="3">%LOCALAPPDATA%\com.amluto.steps\logs</C>, t("it.files.logs")],
            [<C key="4">%LOCALAPPDATA%\com.amluto.steps\support</C>, t("it.files.support")],
            [<C key="5">Steps data</C>, t("it.files.portable")],
          ]}
        />
      </Section>

      <Section id="special">
        <p>{rich("it.special.admin", {}, { shortcut: code("Ctrl+Alt+Shift+S") })}</p>
        <p>{rich("it.special.remote")}</p>
        <p>{rich("it.special.smartscreen", downloadLink, { command: code("Get-FileHash") })}</p>
      </Section>

      <Section id="uninstall">
        <CodeBlock
          className=""
          wrap
          language={cmdAdmin}
          code={`msiexec /x ${msi} /quiet /norestart`}
        />
        <p>{rich("it.uninstall.text", {}, { folder: code("%APPDATA%\\Amluto\\Steps") })}</p>
      </Section>

      <Section id="linux">
        <p>{rich("it.linux.intro")}</p>
        <p>
          {rich("it.linux.install", downloadLink, {
            deb: code(".deb"),
            tesseract: code("tesseract-ocr"),
            policy: code("DisableUpdateCheck"),
          })}
        </p>
        <p>
          {rich(
            "it.linux.policy",
            {},
            { path: code("/etc/amluto-steps/policy.json"), exe: code(".exe") },
          )}
        </p>
        <CodeBlock
          className=""
          wrap
          language="/etc/amluto-steps/policy.json"
          code={`{
  "ExcludedApps": ["keepassxc"],
  "BlurTerms": ["Project Falcon"],
  "DisableKeystrokeRecording": true,
  "BlurStrength": "thorough",
  "LanguageTone": "formal",
  "Locked": ["IncludeOriginals"]
}`}
        />
        <p>
          {rich(
            "it.linux.folders",
            {},
            { data: code("~/.local/share/com.amluto.steps"), guides: code("~/Documents/Steps") },
          )}
        </p>
      </Section>

      <Section id="help">
        <p>{rich("it.help.text", {}, { email })}</p>
      </Section>
    </>
  );
}

export function ItGuide() {
  return (
    <DocPage
      header={<Header />}
      sections={sections()}
      aside={
        <a
          href={POLICY_ZIP}
          className="mt-6 inline-flex items-center gap-1.5 px-3 text-sm font-semibold text-accent hover:underline"
        >
          {t("it.aside.templates")}
          <ArrowRight size={14} weight="bold" aria-hidden="true" />
        </a>
      }
    >
      <Guide />
    </DocPage>
  );
}
