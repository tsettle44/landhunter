/**
 * Records a demo walkthrough of Indiana Hunt Scout.
 * Run: npx tsx scripts/record-demo.ts
 */
import { chromium } from "playwright";
import { mkdirSync, renameSync, existsSync } from "fs";
import { join } from "path";

const BASE_URL = process.env.DEMO_URL ?? "http://localhost:3000";
const ARTIFACTS_DIR = "/opt/cursor/artifacts/videos";
const OUTPUT_FILE = "indiana-hunt-scout-demo.webm";

async function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function recordDemo() {
  mkdirSync(ARTIFACTS_DIR, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: {
      dir: ARTIFACTS_DIR,
      size: { width: 1440, height: 900 },
    },
  });

  const page = await context.newPage();

  try {
    console.log("Loading app...");
    await page.goto(BASE_URL, { waitUntil: "networkidle" });
    await sleep(3000);

    await page.waitForSelector(".leaflet-container", { timeout: 15000 });
    await sleep(2000);

    console.log("Panning and zooming map...");
    const map = page.locator(".leaflet-container");
    await map.click({ position: { x: 900, y: 400 } });
    await sleep(800);
    await page.mouse.wheel(0, -250);
    await sleep(1500);
    await page.mouse.wheel(0, 150);
    await sleep(1200);

    console.log("Opening first property...");
    const propertyCards = page.locator("aside button").filter({ hasText: "County" });
    if ((await propertyCards.count()) > 0) {
      await propertyCards.first().click();
      await sleep(3000);
    }

    console.log("Analysis tab...");
    await page.getByRole("button", { name: "Analysis", exact: true }).click();
    await sleep(3000);

    console.log("Filters tab...");
    await page.getByRole("button", { name: "Filters", exact: true }).click();
    await sleep(1500);

    console.log("Whitetail category...");
    await page.getByRole("button", { name: "Whitetail" }).click();
    await sleep(2000);

    console.log("Ducks category...");
    await page.getByRole("button", { name: "Ducks" }).click();
    await sleep(2000);

    console.log("Fishing category...");
    await page.getByRole("button", { name: "Fishing" }).click();
    await sleep(2000);

    console.log("Adjust distance to 90 mi...");
    await page.locator('input[type="range"]').first().fill("90");
    await sleep(2000);

    console.log("Properties tab...");
    await page.getByRole("button", { name: "Properties", exact: true }).click();
    await sleep(1500);

    if ((await propertyCards.count()) > 2) {
      console.log("Second property...");
      await propertyCards.nth(2).click();
      await sleep(2500);
    }

    console.log("Map interactions...");
    await map.click({ position: { x: 850, y: 350 } });
    await sleep(1000);
    await page.mouse.wheel(0, -400);
    await sleep(2000);
    await map.click({ position: { x: 750, y: 420 } });
    await sleep(2000);

    console.log("Back to list...");
    const backBtn = page.getByText("← Back to list");
    if (await backBtn.isVisible().catch(() => false)) {
      await backBtn.click();
      await sleep(1500);
    }

    console.log("Final pan...");
    await map.hover({ position: { x: 700, y: 450 } });
    await page.mouse.down();
    await page.mouse.move(900, 450, { steps: 20 });
    await page.mouse.up();
    await sleep(2500);
  } finally {
    const video = page.video();
    await page.close();
    await context.close();
    await browser.close();

    if (video) {
      const webmPath = await video.path();
      const finalPath = join(ARTIFACTS_DIR, OUTPUT_FILE);
      if (existsSync(webmPath)) {
        renameSync(webmPath, finalPath);
        console.log(`Demo video saved: ${finalPath}`);
      }
    }
  }
}

recordDemo().catch((err) => {
  console.error(err);
  process.exit(1);
});
