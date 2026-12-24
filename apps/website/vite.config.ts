import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import JSZip from "jszip";
import { defineConfig, type Plugin } from "vite";

import { LANGUAGES } from "@amluto-steps/core/languages";

/**
 * The page's content security policy, added to the built page only: the dev server injects inline
 * scripts for hot reload, which it would refuse. Nothing loads from another site; the live download
 * details come from this site's own /update and /download folders, and the demo is framed from /demo.
 * The one inline script, allowed by its hash, is theme/boot.js: inline so it runs before the first
 * paint with no request of its own.
 */
const THEME_BOOT = readFileSync(join(import.meta.dirname, "src", "theme", "boot.js"), "utf8")
  // A browser reads CRLF in a page as LF, so the hash below must be of the LF text.
  .replace(/\r\n/g, "\n");
const THEME_BOOT_HASH = createHash("sha256").update(THEME_BOOT).digest("base64");

const CSP = [
  "default-src 'self'",
  `script-src 'self' 'sha256-${THEME_BOOT_HASH}'`,
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");

const csp = (): Plugin => ({
  name: "amluto-csp",
  apply: "build",
  transformIndexHtml: (html) =>
    html.replace(
      "<head>",
      `<head>\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`,
    ),
});

const themeBoot = (): Plugin => ({
  name: "amluto-theme-boot",
  transformIndexHtml: (html) =>
    html.replace(/<!-- theme-boot:[^>]*-->/, () => `<script>${THEME_BOOT}</script>`),
});

/**
 * The Group Policy templates the app ships (apps/desktop/policy), published with the IT guide so
 * the download is always the version in this commit: each file on its own (Intune asks for them
 * one at a time) and a zip laid out as PolicyDefinitions.
 */
const POLICY = join(import.meta.dirname, "..", "desktop", "policy");
const policyFiles = () => ({
  "it/policy/AmlutoSteps.admx": readFileSync(join(POLICY, "AmlutoSteps.admx")),
  "it/policy/en-US/AmlutoSteps.adml": readFileSync(join(POLICY, "en-US", "AmlutoSteps.adml")),
});
const policyZip = async () => {
  const zip = new JSZip();
  const files = policyFiles();
  zip.file("PolicyDefinitions/AmlutoSteps.admx", files["it/policy/AmlutoSteps.admx"]);
  zip.file("PolicyDefinitions/en-US/AmlutoSteps.adml", files["it/policy/en-US/AmlutoSteps.adml"]);
  // A fixed date, so the same templates always make the same zip.
  const date = new Date(Date.UTC(2026, 0, 1));
  zip.forEach((_, entry) => (entry.date = date));
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
};
export const POLICY_ZIP = "it/amluto-steps-policy-templates.zip";

const policy = (): Plugin => ({
  name: "amluto-policy-templates",
  async generateBundle() {
    for (const [fileName, source] of Object.entries(policyFiles()))
      this.emitFile({ type: "asset", fileName, source });
    this.emitFile({ type: "asset", fileName: POLICY_ZIP, source: await policyZip() });
  },
  configureServer(server) {
    server.middlewares.use((request, response, next) => {
      const path = request.url?.split("?")[0]?.replace(/^\//, "") ?? "";
      const files: Record<string, Uint8Array> = policyFiles();
      if (path === POLICY_ZIP) {
        void policyZip().then((zip) => response.end(zip));
      } else if (files[path]) {
        response.end(files[path]);
      } else next();
    });
  },
});

/**
 * One copy of each page per language (19/12/2026; src/i18n.tsx): /de/, /de/help/, /de/it/, and
 * Italian at /it-it/, since /it/ is the IT guide. The pages' HTML carries {{t:key}} for its words
 * (title, descriptions, the no-JavaScript line) and {{alternates}} / {{url}} for the links between
 * languages; the dev server fills them for the address asked for, and the build writes every
 * language's copy of each page. The scripts are the same files for all of them.
 */
const SITE = "https://steps.amluto.com";
const PAGES = [
  { page: "home", html: "index.html", path: "/", noscript: "/download/" },
  { page: "help", html: "help/index.html", path: "/help/", noscript: "mailto:steps@amluto.com" },
  {
    page: "it",
    html: "it/index.html",
    path: "/it/",
    noscript: "/it/amluto-steps-policy-templates.zip",
  },
] as const;
type SitePage = (typeof PAGES)[number];
const slugOf = (code: string) =>
  code === "en" ? "" : code === "it" ? "it-it" : code.toLowerCase();
const LOCALES = join(import.meta.dirname, "src", "locales");
const readWords = (code: string, file: string): Record<string, string> => {
  const path = join(LOCALES, code, `${file}.json`);
  return existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as Record<string, string>) : {};
};
const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const addressOf = (code: string, path: string) => {
  const slug = slugOf(code);
  return `${SITE}${slug ? `/${slug}` : ""}${path}`;
};

/** A page's HTML in one language. */
function translatePage(html: string, code: string, page: SitePage): string {
  const words = {
    ...readWords("en", "common"),
    ...readWords("en", page.page),
    ...readWords(code, "common"),
    ...readWords(code, page.page),
  };
  const alternates = [
    ...LANGUAGES.map(
      (item) =>
        `<link rel="alternate" hreflang="${item.code}" href="${addressOf(item.code, page.path)}" />`,
    ),
    `<link rel="alternate" hreflang="x-default" href="${addressOf("en", page.path)}" />`,
    `<link rel="canonical" href="${addressOf(code, page.path)}" />`,
  ].join("\n    ");
  return html
    .replace(/<html lang="[^"]*">/, `<html lang="${code === "en" ? "en-GB" : code}">`)
    .replace("{{alternates}}", alternates)
    .replace(/\{\{url\}\}/g, addressOf(code, page.path))
    .replace(/\{\{t:([\w.]+)\}\}/g, (whole, key: string) => {
      const text = words[key];
      if (text === undefined) throw new Error(`${page.html}: no text for ${key}`);
      // The no-JavaScript line has one link, written <link>...</link> in every language.
      return escapeHtml(text).replace(
        /&lt;link&gt;([\s\S]*?)&lt;\/link&gt;/,
        (_, inner: string) => `<a href="${page.noscript}">${inner}</a>`,
      );
    });
}

const languages = (): Plugin => {
  let outDir = "";
  return {
    name: "amluto-languages",
    configResolved(config) {
      outDir = join(config.root, config.build.outDir);
    },
    // The dev server: /de/help/ is the help page, in German.
    configureServer(server) {
      const slugs = new Set(LANGUAGES.map((item) => slugOf(item.code)).filter(Boolean));
      server.middlewares.use((request, _response, next) => {
        const match = /^\/([^/?#]+)(\/[^?#]*)?(.*)$/.exec(request.url ?? "");
        if (match?.[1] && slugs.has(match[1].toLowerCase()) && !match[2]?.includes(".")) {
          request.url = `${match[2] || "/"}${match[3] ?? ""}`;
        }
        next();
      });
    },
    transformIndexHtml: {
      order: "pre",
      handler(html, context) {
        if (!context.server) return html;
        const asked = (context.originalUrl ?? context.path).split(/[?#]/)[0] ?? "/";
        const slug = /^\/([^/]+)\//.exec(asked)?.[1]?.toLowerCase();
        const code =
          LANGUAGES.find((item) => slug && slugOf(item.code) === slug)?.code ?? ("en" as const);
        const page = PAGES.find((item) => context.path === `/${item.html}`) ?? PAGES[0];
        return translatePage(html, code, page);
      },
    },
    // The build: every language's copy, the English one replacing the page as built.
    writeBundle() {
      for (const page of PAGES) {
        const built = readFileSync(join(outDir, page.html), "utf8");
        for (const item of LANGUAGES) {
          const slug = slugOf(item.code);
          const target = join(outDir, slug, page.html);
          mkdirSync(dirname(target), { recursive: true });
          writeFileSync(target, translatePage(built, item.code, page));
        }
      }
    },
  };
};

/**
 * SiteGround serves plain files (not folder addresses) from its static server, which tells browsers
 * to keep them for 180 days whatever .htaccess says. The demo and the templates aren't hashed by the
 * build, so their links carry a version from their contents: a new file gets a new address.
 */
const version = (...files: (string | Uint8Array)[]) => {
  const hash = createHash("sha256");
  files.forEach((file) => hash.update(file));
  return hash.digest("hex").slice(0, 12);
};
const DEMO = join(import.meta.dirname, "public", "demo", "index.html");

export default defineConfig({
  define: {
    __DEMO_URL__: JSON.stringify(
      `/demo/index.html?v=${existsSync(DEMO) ? version(readFileSync(DEMO)) : "dev"}`,
    ),
    __POLICY_VERSION__: JSON.stringify(version(...Object.values(policyFiles()))),
  },
  // The React Compiler, as in the app (docs/engineering.md#typescript-and-react).
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
    csp(),
    themeBoot(),
    policy(),
    languages(),
  ],
  server: {
    port: 4175,
    strictPort: true,
    // In development the download details come from the live site, as they will in production.
    proxy: {
      "/update": { target: "https://steps.amluto.com", changeOrigin: true },
      "/download": { target: "https://steps.amluto.com", changeOrigin: true },
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: join(import.meta.dirname, "index.html"),
        it: join(import.meta.dirname, "it", "index.html"),
        help: join(import.meta.dirname, "help", "index.html"),
      },
    },
    target: "es2023",
    sourcemap: false,
    assetsInlineLimit: 0,
  },
});
