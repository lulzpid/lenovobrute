import { chromium, type Browser, type BrowserContext } from "playwright-core";

// Standard port for a Chromium instance started with --remote-debugging-port=9222.
const CDP_URL = "http://localhost:9222";

// Connect to the Chromium browser over CDP. Never launch a local browser.
export async function connectBrowser(): Promise<{
  browser: Browser;
  context: BrowserContext;
}> {
  const browser = await chromium.connectOverCDP(CDP_URL);
  const context = browser.contexts()[0] ?? (await browser.newContext());
  return { browser, context };
}

// Dispose the browser for certain (connectOverCDP close() only disconnects).
export async function closeBrowser(browser: Browser): Promise<void> {
  const cdp = await browser.newBrowserCDPSession();
  await cdp.send("Browser.close" as never);
}
