import { ArrowRight, Lifebuoy } from "@phosphor-icons/react";
import { motion } from "motion/react";
import type { ReactNode } from "react";

import { C, DocPage, DocSection, Note, Table } from "../components/doc";
import { localHref, rich, t } from "../i18n";

/**
 * steps.amluto.com/help/: how to use Steps, for the people recording guides. Every claim here
 * matches the app as released and its specs (docs/spec/02-capture.md, 04-editor.md, 05-export.md,
 * 03-data-and-sharing.md, 07-settings-and-policy.md, 09-accessibility.md); change them together.
 */

const SECTION_IDS = [
  "install",
  "record",
  "edit",
  "private",
  "export",
  "team",
  "keys",
  "accessibility",
  "help",
] as const;

type SectionId = (typeof SECTION_IDS)[number];

const sections = () => SECTION_IDS.map((id) => ({ id, title: t(`help.section.${id}`) }));

function Section({ id, children }: { id: SectionId; children: ReactNode }) {
  return <DocSection section={{ id, title: t(`help.section.${id}`) }}>{children}</DocSection>;
}

/** Numbered steps, for the tasks people follow along with. */
function Steps({ children }: { children: ReactNode }) {
  return <ol className="flex list-decimal flex-col gap-2 pl-6 marker:text-accent">{children}</ol>;
}

const EMAIL = <a href="mailto:steps@amluto.com">steps@amluto.com</a>;

function Header() {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="hero-light pointer-events-none absolute inset-0" aria-hidden="true" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative mx-auto flex max-w-7xl flex-col gap-6 px-4 py-16 md:px-8 md:py-24"
      >
        <p className="inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-accent uppercase">
          <Lifebuoy size={18} weight="duotone" aria-hidden="true" />
          {t("common.nav.help")}
        </p>
        <h1 className="max-w-[18ch] font-display text-4xl leading-[1.05] font-semibold tracking-tight md:text-6xl">
          {t("help.header.title")}
        </h1>
        <p className="max-w-[60ch] text-lg leading-relaxed text-muted">{t("help.header.intro")}</p>
      </motion.div>
    </section>
  );
}

function Guide() {
  const keyNew = <C>Ctrl+Alt+Shift+N</C>;
  const keyStop = <C>Ctrl+Alt+Shift+X</C>;
  const keyPause = <C>Ctrl+Alt+Shift+R</C>;
  const keyCapture = <C>Ctrl+Alt+Shift+S</C>;
  const keyShow = <C>Ctrl+Alt+Shift+K</C>;
  const keyUndo = <C>Ctrl+Z</C>;
  return (
    <>
      <Section id="install">
        <p>
          {rich("help.install.download", {
            download: (c) => <a href={localHref("/#download")}>{c}</a>,
          })}
        </p>
        <p>{rich("help.install.windows")}</p>
        <p>{rich("help.install.team", { it: (c) => <a href={localHref("/it/")}>{c}</a> })}</p>
      </Section>

      <Section id="record">
        <Steps>
          <li>{rich("help.record.new", {}, { key: keyNew })}</li>
          <li>{rich("help.record.title")}</li>
          <li>{rich("help.record.doTask")}</li>
          <li>{rich("help.record.stop", {}, { key: keyStop })}</li>
        </Steps>
        <p>{rich("help.record.more", {}, { pauseKey: keyPause, captureKey: keyCapture })}</p>
        <Note>{rich("help.record.note")}</Note>
      </Section>

      <Section id="edit">
        <p>{rich("help.edit.intro", {}, { undoKey: keyUndo })}</p>
        <ul className="flex list-disc flex-col gap-2 pl-6">
          <li>{rich("help.edit.wording")}</li>
          <li>{rich("help.edit.screenshot")}</li>
          <li>{rich("help.edit.order")}</li>
          <li>{rich("help.edit.tidy")}</li>
          <li>{rich("help.edit.intro2")}</li>
        </ul>
      </Section>

      <Section id="private">
        <p>{t("help.private.intro")}</p>
        <ul className="flex list-disc flex-col gap-2 pl-6">
          <li>{rich("help.private.suggested")}</li>
          <li>{rich("help.private.find")}</li>
          <li>{rich("help.private.words")}</li>
          <li>{rich("help.private.neverRecord")}</li>
        </ul>
        <Note tone="warn">{rich("help.private.note")}</Note>
      </Section>

      <Section id="export">
        <p>{rich("help.export.intro")}</p>
        <Table
          label={t("help.export.label")}
          minWidth="30rem"
          head={[t("help.export.col.format"), t("help.export.col.bestFor")]}
          rows={[
            [t("help.export.pdf"), t("help.export.pdf.use")],
            [t("help.export.word"), t("help.export.word.use")],
            [t("help.export.copy"), t("help.export.copy.use")],
            [t("help.export.web"), t("help.export.web.use")],
            [t("help.export.file"), t("help.export.file.use")],
          ]}
        />
        <p>{t("help.export.brand")}</p>
      </Section>

      <Section id="team">
        <p>{t("help.team.intro")}</p>
        <ul className="flex list-disc flex-col gap-2 pl-6">
          <li>{rich("help.team.oneEditor")}</li>
          <li>{rich("help.team.nothingLost")}</li>
          <li>{rich("help.team.comments")}</li>
        </ul>
      </Section>

      <Section id="keys">
        <p>{t("help.keys.intro")}</p>
        <Table
          label={t("help.keys.anyApp.label")}
          minWidth="28rem"
          head={[t("help.keys.col.keys"), t("help.keys.col.does")]}
          rows={[
            [keyNew, t("help.keys.start")],
            [keyPause, t("help.keys.pause")],
            [keyStop, t("help.keys.stop")],
            [keyCapture, t("help.keys.capture")],
            [keyShow, t("help.keys.showKey")],
          ]}
        />
        <p>{t("help.keys.editorIntro")}</p>
        <Table
          label={t("help.keys.editor.label")}
          minWidth="28rem"
          head={[t("help.keys.col.keys"), t("help.keys.col.does")]}
          rows={[
            [keyUndo, t("help.keys.undo")],
            [<C>Ctrl+Y</C>, t("help.keys.redo")],
            [<C>Ctrl+V</C>, t("help.keys.paste")],
            [<C>Delete</C>, t("help.keys.delete")],
            [<C>Enter</C>, t("help.keys.enter")],
            [<C>Page Up / Page Down</C>, t("help.keys.page")],
            [t("help.keys.arrowKeys"), t("help.keys.arrows")],
          ]}
        />
      </Section>

      <Section id="accessibility">
        <p>{t("help.access.intro")}</p>
        <ul className="flex list-disc flex-col gap-2 pl-6">
          <li>{rich("help.access.keyboard")}</li>
          <li>
            {rich(
              "help.access.zoom",
              {},
              {
                ctrl: <C>Ctrl</C>,
                plus: <C>+</C>,
                minus: <C>&minus;</C>,
                reset: <C>Ctrl+0</C>,
              },
            )}
          </li>
          <li>{rich("help.access.theme")}</li>
          <li>{rich("help.access.readers")}</li>
          <li>{rich("help.access.guides")}</li>
        </ul>
        <p>{rich("help.access.contact", {}, { email: EMAIL })}</p>
      </Section>

      <Section id="help">
        <p>{rich("help.getHelp", {}, { email: EMAIL })}</p>
      </Section>
    </>
  );
}

export function HelpGuide() {
  return (
    <DocPage
      header={<Header />}
      sections={sections()}
      aside={
        <a
          href={localHref("/it/")}
          className="mt-6 inline-flex items-center gap-1.5 px-3 text-sm font-semibold text-accent hover:underline"
        >
          {t("common.footer.itGuide")}
          <ArrowRight size={14} weight="bold" aria-hidden="true" />
        </a>
      }
    >
      <Guide />
    </DocPage>
  );
}
