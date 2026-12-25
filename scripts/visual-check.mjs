#!/usr/bin/env node
/**
 * Evidence-gated visual QA helper.
 * Captures desktop (1440x900) and mobile (390x844) full-page screenshots
 * of target routes and fails if any console errors or uncaught page errors occur.
 *
 * Usage:
 *   node scripts/visual-check.mjs [baseUrl] [route1,route2,...]
 * Example:
 *   node scripts/visual-check.mjs http://localhost:3000 /,/styleguide
 */
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { createRequire } from "node:module";

function loadPlaywright() {
  const require = createRequire(import.meta.url);
  try {
    return require("playwright");
  } catch {
    const globalRoot = execSync("npm root -g", { encoding: "utf8" }).trim();
    return require(path.join(globalRoot, "playwright"));
  }
}

const baseUrl = process.argv[2] ?? "http://localhost:3000";
const routes = (process.argv[3] ?? "/,/styleguide")
  .split(",")
  .map((r) => r.trim())
  .filter(Boolean);

const outDir = path.resolve(process.cwd(), ".visual-qa");
fs.mkdirSync(outDir, { recursive: true });

const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

const { chromium } = loadPlaywright();
const browser = await chromium.launch({ headless: true });

let hasErrors = false;

try {
  for (const vp of viewports) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 2,
    });

    for (const route of routes) {
      const page = await context.newPage();
      const errors = [];

      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
      });
      page.on("pageerror", (err) => {
        errors.push(`pageerror: ${err.message}`);
      });

      const url = `${baseUrl.replace(/\/$/, "")}${route}`;
      const res = await page.goto(url, { waitUntil: "networkidle" });
      await page.waitForTimeout(500);

      const slug = route === "/" ? "home" : route.replace(/^\//, "").replace(/\W+/g, "-");
      const filePath = path.join(outDir, `${slug}-${vp.name}.png`);
      await page.screenshot({ path: filePath, fullPage: true });

      const status = res ? res.status() : 0;
      const overflowInfo = await page.evaluate(() => {
        const vw = window.innerWidth;
        const overflowX = document.documentElement.scrollWidth > vw + 1;
        if (!overflowX) return { overflowX: false, culprits: [] };
        const culprits = [];
        for (const el of document.querySelectorAll("*")) {
          const r = el.getBoundingClientRect();
          if (r.right > vw + 1 && r.width > 0) {
            culprits.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)} (right=${Math.round(r.right)})`);
            if (culprits.length >= 5) break;
          }
        }
        return { overflowX: true, culprits };
      });

      console.log(
        `[${vp.name}] ${route} -> HTTP ${status} | overflowX=${overflowInfo.overflowX} | errors=${errors.length} | ${path.relative(process.cwd(), filePath)}`
      );

      if (status >= 400 || overflowInfo.overflowX || errors.length > 0) {
        hasErrors = true;
        if (overflowInfo.culprits.length > 0) {
          console.error("   overflow culprits:", overflowInfo.culprits.join(", "));
        }
        if (errors.length > 0) console.error("  ", errors.join("\n   "));
      }

      await page.close();
    }

    await context.close();
  }
} finally {
  await browser.close();
}

if (hasErrors) {
  process.exit(1);
}
