import { createInterface } from "node:readline/promises";
import { connectCluster, closeBrowser } from "../src/browser";
import { signUp, type Identity } from "../src/sign-up";

// usage: EMAIL=.. FIRST=.. LAST=.. PASSWORD=.. bun bin/signup.ts
const id: Identity = {
  email: process.env.EMAIL ?? "",
  firstName: process.env.FIRST ?? "",
  lastName: process.env.LAST ?? "",
  password: process.env.PASSWORD ?? "",
};
if (!id.email || !id.firstName || !id.lastName || !id.password) {
  console.error("set EMAIL, FIRST, LAST and PASSWORD");
  process.exit(2);
}

const { browser, context, vncUrl } = await connectCluster({ refId: "lenovobrute-signup" });
console.log("vnc:", vncUrl);
console.log("Open the VNC view. Solve the captcha when it appears.");
const page = context.pages()[0] ?? (await context.newPage());

// Read the email code from your terminal. Get it from the mailbox yourself.
const rl = createInterface({ input: process.stdin, output: process.stdout });
const getCode = async () => (await rl.question("Enter the email code: ")).trim();

try {
  await signUp(page, id, getCode);
  console.log("Account created.");
} finally {
  rl.close();
  await closeBrowser(browser);
}
