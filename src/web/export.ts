// Writes the static site that GitHub Pages serves: site/index.html and site/404.html,
// both built from the files in design/ (see src/web/portfolio.ts), plus the AS Design UI
// Motion Library at site/motion/ (a built copy of "Motion Library.html" from AS-Design-UI).
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { buildPage } from "./portfolio.js";

mkdirSync("site/motion", { recursive: true });
writeFileSync("site/index.html", buildPage("portfolio"));
writeFileSync("site/404.html", buildPage("404"));
copyFileSync("design/motion/index.html", "site/motion/index.html");
console.log("Wrote site/index.html, site/404.html and site/motion/index.html");
