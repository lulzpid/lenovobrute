import type { Page } from "playwright-core";
import { failOnCaptcha } from "./captcha";

const LOOKUP_URL = "https://pcsupport.lenovo.com/us/en/warranty-lookup";
const SERIAL_BOX = { role: "textbox" as const, name: "Examples : PG01GTB2, R90MNVU1" };

// Best-effort dismiss of the cookie consent banner, which blocks clicks.
async function dismissConsent(page: Page): Promise<void> {
  const accept = page.getByRole("button", { name: /Accept All|Accept Cookies|I Accept/i });
  if (await accept.count()) await accept.first().click({ timeout: 3000 }).catch(() => {});
}

export interface SerialResult {
  serial: string;
  found: boolean;
  product?: string;
  mtm?: string;
  url?: string;
}

// The found URL path ends .../<model-...-type-...>/.../<mtm>/<serial>/warranty.
// The model segment holds "-type-"; the mtm is two segments before "warranty".
export function parseProductUrl(url: string): { product?: string; mtm?: string } {
  const parts = new URL(url).pathname.split("/").filter(Boolean);
  const wIdx = parts.indexOf("warranty");
  const mtm = wIdx >= 2 ? (parts[wIdx - 2] ?? "").toUpperCase() : undefined;
  const modelSeg = parts.find((p) => /-type-/i.test(p));
  const product = modelSeg ? modelSeg.replace(/-type-.*$/i, "").replace(/-/g, " ").trim() : undefined;
  return { product: product || undefined, mtm: mtm || undefined };
}

// Look up one serial on the public warranty page. Stop if a captcha appears.
export async function checkSerial(page: Page, serial: string): Promise<SerialResult> {
  await page.goto(LOOKUP_URL, { waitUntil: "domcontentloaded" });
  await failOnCaptcha(page);
  await dismissConsent(page);

  const box = page.getByRole(SERIAL_BOX.role, { name: SERIAL_BOX.name });
  await box.fill(serial);
  await page.getByRole("button", { name: "Submit" }).click();

  // The page either navigates to a product URL or shows "No Product Found".
  const notFound = page.locator("span").filter({ hasText: "No Product Found" });
  const outcome = await Promise.race([
    page.waitForURL(/\/products\/.+\/warranty/, { timeout: 20_000 }).then(() => "found" as const).catch(() => "timeout" as const),
    notFound.first().waitFor({ state: "visible", timeout: 20_000 }).then(() => "none" as const).catch(() => "timeout" as const),
  ]);

  await failOnCaptcha(page);

  if (outcome === "found") {
    const url = page.url();
    return { serial, found: true, url, ...parseProductUrl(url) };
  }
  return { serial, found: false };
}

// Read serials from a text file, one per line. Blank lines and # comments are ignored.
export function readSerials(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith("#"));
}
