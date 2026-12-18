// Builds the website's pages from the files in design/.
//
// design/portfolio.template.html and design/404.template.html hold the pages, with
// placeholders that are filled in here so each page ends up as one self-contained file:
//   /*@@FONT@@*/         Geist (Latin text)
//   /*@@THEME@@*/        design/theme.css, the AS Design UI colour tokens
//   /*@@ARABIC_FONT@@*/  IBM Plex Sans Arabic (Arabic text)
//   @@IMG:name@@         design/projects/name.webp
//
// To change what the page says, edit design/portfolio.template.html (English in the
// HTML, Arabic in the data-ar attributes next to it), then run `npm run export`.
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

const DESIGN = new URL("../../design/", import.meta.url);

const read = (path: string) => readFileSync(new URL(path, DESIGN));
const dataUri = (path: string, mime: string) => `data:${mime};base64,${read(path).toString("base64")}`;

function fonts(): { latin: string; arabic: string } {
  const latin =
    `/* Geist. ${read("fonts/OFL-Geist.txt").toString("utf8").split("\n")[0]} Licensed under the SIL Open Font License 1.1 */\n` +
    `@font-face{font-family:Geist;src:url(${dataUri("fonts/geist.woff2", "font/woff2")}) format("woff2");font-weight:100 900;font-display:swap}\n` +
    `/* Syne. ${read("fonts/OFL-Syne.txt").toString("utf8").split("\n")[0]} Licensed under the SIL Open Font License 1.1 */\n` +
    `@font-face{font-family:Syne;src:url(${dataUri("fonts/syne.woff2", "font/woff2")}) format("woff2");font-weight:400 800;font-display:swap}\n` +
    `/* JetBrains Mono. ${read("fonts/OFL-JetBrains-Mono.txt").toString("utf8").split("\n")[0]} Licensed under the SIL Open Font License 1.1 */\n` +
    `@font-face{font-family:"JetBrains Mono";src:url(${dataUri("fonts/jetbrainsmono.woff2", "font/woff2")}) format("woff2");font-weight:400 700;font-display:swap}`;
  const arabic =
    "/* IBM Plex Sans Arabic, Copyright 2019 IBM Corp. Licensed under the SIL Open Font License 1.1 */\n" +
    [400, 500, 600]
      .map((w) => `@font-face{font-family:"Plex Arabic";src:url(${dataUri(`fonts/plex-arabic-${w}.woff2`, "font/woff2")}) format("woff2");font-weight:${w};font-display:swap}`)
      .join("\n");
  return { latin, arabic };
}

// The commit being deployed, shown in the footer (GitHub Actions sets GITHUB_SHA).
const build = (() => {
  let sha = process.env.GITHUB_SHA ?? "";
  if (!sha) try { sha = execSync("git rev-parse HEAD", { encoding: "utf8" }).trim(); } catch { sha = "local"; }
  return { sha, date: new Date().toISOString().slice(0, 10) };
})();

export function buildPage(template: "portfolio" | "404"): string {
  const { latin, arabic } = fonts();
  const html = read(`${template}.template.html`)
    .toString("utf8")
    .replace("/*@@FONT@@*/", () => latin)
    .replace("/*@@THEME@@*/", () => read("theme.css").toString("utf8"))
    .replace("/*@@ARABIC_FONT@@*/", () => arabic)
    .replace(/@@IMG:([\w-]+)@@/g, (_, name: string) => dataUri(`projects/${name}.webp`, "image/webp"))
    .replace(/@@BUILD_SHA@@/g, () => build.sha)
    .replace(/@@BUILD_SHORT@@/g, () => build.sha.slice(0, 7))
    .replace(/@@BUILD_DATE@@/g, () => build.date);
  const missing = html.match(/@@[\w:-]+@@|\/\*@@\w+@@\*\//g);
  if (missing) throw new Error(`Unfilled placeholders in ${template}.template.html: ${missing.join(", ")}`);
  return html;
}
