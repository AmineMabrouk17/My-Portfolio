/**
 * Records the "Download CV" demo and saves both PDFs as PR evidence.
 *
 * Usage:
 *   BASE_URL=http://127.0.0.1:3100 CHROME_PATH=/path/to/chrome node scripts/record-cv-demo.mjs
 *
 * With EDIT_DEMO=1 the script edits a content entry, waits for the dev server
 * to pick it up, and downloads again — the third segment of the video.
 */
import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3100";
const CHROME = process.env.CHROME_PATH ?? "/root/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome";
const EDIT = process.env.EDIT_DEMO === "1";
const OUT = path.resolve("docs/pr-assets");
const VIDEO_DIR = "/tmp/cv-demo-video";
const FRAME_DIR = "/tmp/cv-demo-frames";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function renderPages(pdfPath, prefix) {
  execFileSync("pdftoppm", ["-png", "-r", "110", "-f", "1", "-singlefile", pdfPath, path.join(FRAME_DIR, prefix)]);
  return path.join(FRAME_DIR, `${prefix}.png`);
}

async function main() {
  await fs.mkdir(OUT, { recursive: true });
  await fs.rm(VIDEO_DIR, { recursive: true, force: true });
  await fs.mkdir(VIDEO_DIR, { recursive: true });
  await fs.mkdir(FRAME_DIR, { recursive: true });

  const browser = await chromium.launch({
    executablePath: CHROME,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu", "--no-zygote"],
  });
  const context = await browser.newContext({
    viewport: { width: 1024, height: 640 },
    recordVideo: { dir: VIDEO_DIR, size: { width: 1024, height: 640 } },
  });
  const page = await context.newPage();
  page.setDefaultTimeout(60_000);

  const openMenu = async () => {
    console.log("open menu");
    const trigger = page.getByRole("button", { name: /download cv/i });
    const menu = page.locator("#cv-menu");
    for (let attempt = 0; attempt < 6; attempt += 1) {
      await trigger.click();
      await sleep(500);
      if ((await menu.getAttribute("data-open")) === "true") {
        return;
      }
    }
    throw new Error("CV menu did not open");
  };

  const choose = async (label) => {
    console.log("choose", label);
    const button = page.getByRole("button", { name: new RegExp(`^${label}`, "i") }).first();
    const pending = page.waitForEvent("download", { timeout: 90_000 });
    await button.click();
    const download = await pending;
    const file = path.join(OUT, download.suggestedFilename());
    await download.saveAs(file);
    console.log("saved", file);
    return file;
  };

  await page.goto(BASE, { waitUntil: "networkidle" });
  await sleep(1200);

  // 1. English
  await openMenu();
  await sleep(900);
  const enPdf = await choose("English");
  await sleep(900);
  const enPng = await renderPages(enPdf, "cv-en");
  await page.goto(`file://${enPng}`);
  await sleep(3200);
  await page.goto(BASE, { waitUntil: "networkidle" });
  await sleep(1200);

  // 2. French
  await openMenu();
  await sleep(900);
  const frPdf = await choose("French");
  await sleep(900);
  const frPng = await renderPages(frPdf, "cv-fr");
  await page.goto(`file://${frPng}`);
  await sleep(3200);
  await page.goto(BASE, { waitUntil: "networkidle" });
  await sleep(1200);

  // 3. Edit a content entry, then download again.
  if (EDIT) {
    const dictPath = path.resolve("src/i18n/locales/en/common.json");
    const original = await fs.readFile(dictPath, "utf8");
    const edited = original.replace(
      '"one": "Episode-level tracking for every show you follow."',
      '"one": "Episode-level tracking, updated live from the site data."'
    );
    await fs.writeFile(dictPath, edited);

    // Wait until the dev server serves the edited string in the PDF.
    const deadline = Date.now() + 90_000;
    let applied = false;
    while (Date.now() < deadline) {
      const probe = await page.request.get(`${BASE}/api/cv/en`);
      await fs.writeFile("/tmp/cv-probe.pdf", Buffer.from(await probe.body()));
      let probeText = "";
      try {
        probeText = execFileSync("pdftotext", ["/tmp/cv-probe.pdf", "-"]).toString();
      } catch {
        probeText = "";
      }
      if (probeText.includes("updated live from")) {
        applied = true;
        break;
      }
      await sleep(1500);
    }
    if (!applied) {
      console.warn("Edit was not picked up before the deadline; restoring.");
      await fs.writeFile(dictPath, original);
      throw new Error("Dev server did not pick up the content edit");
    }

    await sleep(600);
    await page.goto(BASE, { waitUntil: "networkidle" });
    await openMenu();
    await sleep(900);
    const editedPdf = await choose("English");
    await sleep(900);
    const editedPng = await renderPages(editedPdf, "cv-en-edited");
    await page.goto(`file://${editedPng}`);
    await sleep(3600);

    await fs.writeFile(dictPath, original);
  }

  await context.close();
  await browser.close();

  const [video] = await fs.readdir(VIDEO_DIR);
  console.log(`video=${path.join(VIDEO_DIR, video)}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
