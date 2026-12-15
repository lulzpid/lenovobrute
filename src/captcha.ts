import type { Page } from "playwright-core";

// A reCAPTCHA v2 anchor iframe. Its name changes per load, so match by src.
const RECAPTCHA_ANCHOR = 'iframe[src*="recaptcha"][src*="anchor"]';

// True when a reCAPTCHA challenge is present on the page.
export async function hasCaptcha(page: Page): Promise<boolean> {
  return (await page.locator(RECAPTCHA_ANCHOR).count()) > 0;
}

export class CaptchaError extends Error {
  constructor() {
    super("A captcha is present. This tool does not solve captchas automatically.");
    this.name = "CaptchaError";
  }
}

// Fail if a captcha is present. Use this in the serial-check flow.
export async function failOnCaptcha(page: Page): Promise<void> {
  if (await hasCaptcha(page)) throw new CaptchaError();
}

// Wait for a human to solve the captcha in the VNC view.
// The reCAPTCHA sets the hidden g-recaptcha-response textarea when it is solved.
export async function waitForHumanCaptcha(page: Page, timeoutMs = 300_000): Promise<void> {
  if (!(await hasCaptcha(page))) return;
  console.log("Captcha present. Solve it in the VNC view.");
  await page.waitForFunction(
    () => {
      const el = document.querySelector<HTMLTextAreaElement>('textarea[name="g-recaptcha-response"]');
      return !!el && el.value.length > 0;
    },
    undefined,
    { timeout: timeoutMs },
  );
  console.log("Captcha solved.");
}
