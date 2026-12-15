import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";

const name = process.argv[2] ?? "lenovobrute-rec";
const startUrl = process.argv[3] ?? "about:blank";
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const dir = `${process.cwd()}/recordings`;
mkdirSync(dir, { recursive: true });
const outputFile = `${dir}/${name}-${stamp}.ts`;

const browser = await chromium.connectOverCDP("http://localhost:9222");
const context = browser.contexts()[0];
if (!context) throw new Error("no default context");

// connectOverCDP's default context takes no recordHar option; this is the call recordHar makes
const ctx = context as any;
const har = ctx.tracing;
let harSeq = 0;
let harId: string | undefined;
let harPath = "";
const startHar = async () => {
  harPath = `${dir}/${name}-${stamp}-${String(++harSeq).padStart(2, "0")}.har`;
  harId = await har._recordIntoHAR(harPath, null, { updateContent: "embed", updateMode: "full" });
  console.log("har:", harPath);
};
const flushHar = async () => {
  if (!harId) return;
  const id = harId;
  harId = undefined;
  await har._exportHAR(id);
  console.log("har saved:", harPath);
};

await startHar();
// private codegen API; same call that `playwright codegen` makes
await ctx._showRecorder({ language: "playwright-test", mode: "recording", outputFile, handleSIGINT: false });
const page = context.pages()[0] ?? (await context.newPage());
if (startUrl !== "about:blank") await page.goto(startUrl);
console.log("recording to:", outputFile);

// SIGUSR1 writes the HAR so far and starts a new one
process.on("SIGUSR1", () => void flushHar().then(startHar));
for (const sig of ["SIGINT", "SIGTERM", "SIGHUP"] as const)
  process.on(sig, () => void flushHar().finally(() => process.exit(0)));
await new Promise(() => {});
