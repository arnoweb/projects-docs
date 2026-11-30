// Renders the one-page printable portfolio (A4, white background) to PDF, in French and English.
// Usage: node assets/onepager/render.cjs [fr|en]
// Needs Playwright (PLAYWRIGHT_PATH or the ai-prefill-studio project) and Google Chrome.
const path = require("path");
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "/Users/arnaudbreton/Digital_projects/ai-prefill-studio/node_modules/playwright");

const DIR = __dirname;
const langs = process.argv[2] ? [process.argv[2]] : ["fr", "en"];

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  for (const lang of langs) {
    const src = path.join(DIR, `portfolio-${lang}.html`);
    const out = path.join(DIR, "..", "pdf", `Arnaud_BRETON_Portfolio_${lang.toUpperCase()}.pdf`);
    const page = await browser.newPage();
    await page.goto("file://" + src, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(() => document.body.scrollHeight - document.body.clientHeight);
    if (overflow > 0) console.warn(`Warning (${lang}): content overflows the page by ${overflow}px`);
    await page.pdf({ path: out, preferCSSPageSize: true, printBackground: true });
    await page.close();
    console.log("Wrote " + out);
  }
  await browser.close();
})();
