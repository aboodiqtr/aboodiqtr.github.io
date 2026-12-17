// Writes the static site that GitHub Pages serves: site/index.html and site/404.html,
// both built from the files in design/ (see src/web/portfolio.ts).
import { mkdirSync, writeFileSync } from "node:fs";
import { buildPage } from "./portfolio.js";

mkdirSync("site", { recursive: true });
writeFileSync("site/index.html", buildPage("portfolio"));
writeFileSync("site/404.html", buildPage("404"));
console.log("Wrote site/index.html and site/404.html");
