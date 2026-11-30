// Renders the one-page printable portfolio (A4, white background) to PDF.
// Usage: node assets/onepager/render.cjs
// Needs Playwright (PLAYWRIGHT_PATH or the ai-prefill-studio project) and Google Chrome.
const path = require("path");
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "/Users/arnaudbreton/Digital_projects/ai-prefill-studio/node_modules/playwright");

const DIR = __dirname;
const SRC = path.join(DIR, "portfolio-fr.html");
const OUT = path.join(DIR, "..", "pdf", "Arnaud_BRETON_Portfolio_FR.pdf");

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage();
  await page.goto("file://" + SRC, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const overflow = await page.evaluate(() => document.body.scrollHeight - document.body.clientHeight);
  if (overflow > 0) console.warn(`Warning: content overflows the page by ${overflow}px`);
  await page.pdf({ path: OUT, preferCSSPageSize: true, printBackground: true });
  await browser.close();
  console.log("Wrote " + OUT);
})();
