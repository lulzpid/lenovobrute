import { chromium, type Browser, type BrowserContext } from "playwright-core";

const CLUSTER = "ws://localhost:9222";

export interface ConnectOptions {
  refId: string;
  autoClose?: boolean;
}

// Connect to the Undetect cluster browser over CDP. Never launch a local browser.
export async function connectCluster(opts: ConnectOptions): Promise<{
  browser: Browser;
  context: BrowserContext;
  vncUrl: string;
}> {
  const key = process.env.BROWSER_CDP_KEY;
  if (!key) throw new Error("BROWSER_CDP_KEY is not set");
  const env = encodeURIComponent(JSON.stringify({ UD_AUTO_CLOSE: opts.autoClose ?? false }));
  const browser = await chromium.connectOverCDP(
    `${CLUSTER}/launch/${opts.refId}?reconnect=true&key=${key}&env=${env}`,
  );
  const context = browser.contexts()[0];
  if (!context) throw new Error("cluster browser has no default context");
  const cdp = await browser.newBrowserCDPSession();
  const urls = (await cdp.send("Undetect.getBrowserURLs" as never, { useReferenceId: true } as never)) as Record<string, string>;
  return { browser, context, vncUrl: urls.vncUrl ?? "" };
}

// Dispose the cluster browser for certain (connectOverCDP close() only disconnects).
export async function closeBrowser(browser: Browser): Promise<void> {
  const cdp = await browser.newBrowserCDPSession();
  await cdp.send("Browser.close" as never);
}
