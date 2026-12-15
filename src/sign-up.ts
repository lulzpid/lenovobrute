import type { Page } from "playwright-core";
import { waitForHumanCaptcha } from "./captcha";

const LOOKUP_URL = "https://pcsupport.lenovo.com/us/en/warranty-lookup";

export interface Identity {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
}

// Supply the email verification code when the form asks for it.
export type CodeProvider = () => Promise<string>;

// Register one Lenovo account. The human solves the reCAPTCHA in the VNC view,
// and the code provider supplies the email code. This flow does not loop.
export async function signUp(page: Page, id: Identity, getCode: CodeProvider): Promise<void> {
  await page.goto(LOOKUP_URL, { waitUntil: "domcontentloaded" });

  await page.getByRole("button", { name: /My Account/ }).click();
  await page.getByRole("button", { name: "Register" }).click();

  await page.getByRole("textbox", { name: "Email address" }).fill(id.email);
  await page.getByRole("textbox", { name: "First name" }).fill(id.firstName);
  await page.getByRole("textbox", { name: "Last name" }).fill(id.lastName);
  await page.getByRole("checkbox", { name: "I confirm that I am 16 years" }).check();
  await page.getByRole("button", { name: "Next" }).click();

  // The site shows a reCAPTCHA here. A human must solve it.
  await waitForHumanCaptcha(page);

  // The site emails a verification code. The provider returns it.
  const code = await getCode();
  await page.getByRole("textbox", { name: "Please enter a code." }).fill(code);
  await page.getByRole("textbox", { name: "Please enter a code." }).press("Enter");

  await page.getByRole("textbox", { name: "Set password" }).fill(id.password);
  await page.getByRole("textbox", { name: "Confirm password" }).fill(id.password);

  await page.getByText("Your account has been").waitFor({ state: "visible", timeout: 30_000 });
  await page.getByRole("button", { name: "OK" }).click();
}
