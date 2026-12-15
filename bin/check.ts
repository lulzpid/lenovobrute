import { readFileSync, writeFileSync } from "node:fs";
import { connectCluster, closeBrowser } from "../src/browser";
import { checkSerial, readSerials } from "../src/check-serial";
import { CaptchaError } from "../src/captcha";

// usage: bun bin/check.ts <serials.txt> [out.json]
const inFile = process.argv[2];
const outFile = process.argv[3] ?? "results.json";
if (!inFile) {
  console.error("usage: bun bin/check.ts <serials.txt> [out.json]");
  process.exit(2);
}

const serials = readSerials(readFileSync(inFile, "utf8"));
console.log(`${serials.length} serials from ${inFile}`);

const { browser, context, vncUrl } = await connectCluster({ refId: "lenovobrute-check" });
console.log("vnc:", vncUrl);
const page = context.pages()[0] ?? (await context.newPage());

const results = [];
try {
  for (const serial of serials) {
    const r = await checkSerial(page, serial);
    console.log(r.found ? `FOUND ${serial} ${r.product}` : `none  ${serial}`);
    results.push(r);
    // A low, polite rate. One lookup every 3 to 6 seconds.
    await page.waitForTimeout(3000 + Math.random() * 3000);
  }
} catch (e) {
  if (e instanceof CaptchaError) console.error("Stopped: a captcha appeared. Solve it in the VNC view and rerun the rest.");
  else throw e;
} finally {
  writeFileSync(outFile, JSON.stringify(results, null, 2));
  console.log(`wrote ${results.length} results to ${outFile}`);
  await closeBrowser(browser);
}
