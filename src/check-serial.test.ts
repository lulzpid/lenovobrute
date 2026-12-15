import { test, expect } from "bun:test";
import { readSerials } from "./check-serial";

test("readSerials keeps serials, drops blanks and comments", () => {
  const input = "PW08C4AW\n\n  PW47223Z \n# a comment\nR90MNVU1\n";
  expect(readSerials(input)).toEqual(["PW08C4AW", "PW47223Z", "R90MNVU1"]);
});

test("readSerials returns an empty list for only comments and blanks", () => {
  expect(readSerials("# only\n\n   \n")).toEqual([]);
});

import { parseProductUrl } from "./check-serial";

test("parseProductUrl reads model and mtm from a found URL", () => {
  const url = "https://pcsupport.lenovo.com/us/en/products/laptops-and-netbooks/thinkpad-p-series-laptops/thinkpad-p1-gen-6-type-21fv-21fw/21fw/21fws3ua00/pw08c4aw/warranty";
  expect(parseProductUrl(url)).toEqual({ product: "thinkpad p1 gen 6", mtm: "21FWS3UA00" });
});

test("parseProductUrl returns empty fields for an unrelated URL", () => {
  expect(parseProductUrl("https://pcsupport.lenovo.com/us/en/warranty-lookup")).toEqual({ product: undefined, mtm: undefined });
});
