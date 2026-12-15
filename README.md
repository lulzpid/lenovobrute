# lenovobrute

POC tool for Lenovo warranty bulk validation

Two flows from the Lenovo PC support site, modeled in Playwright TypeScript.
The browser runs on the Undetect cluster over CDP. The tool never starts a
local browser for these flows.

## Scope and limits

- This tool does not solve captchas automatically.
- This tool does not generate or enumerate serial numbers.
- The sign-up flow registers one account per run. It does not loop over a list.

## Setup

```sh
bun install
export BROWSER_CDP_KEY=...   # the cluster key
```

The cluster must run on `localhost:9222`. Check it with
`curl -s http://localhost:9222/_info`.

## Serial check

Read serials from a file, look up each one on the public warranty page, and
write the results to JSON. The flow runs at a low rate and stops if a captcha
appears.

```sh
bun bin/check.ts serials.example.txt results.json
```

Each result has `serial`, `found`, and, when found, `product` and `url`.

## Sign-up

Register one Lenovo account. You solve the reCAPTCHA in the VNC view, and you
enter the email code at the terminal prompt.

```sh
EMAIL=you@example.com FIRST=Jane LAST=Doe PASSWORD='...' bun bin/signup.ts
```

Open the VNC URL that the command prints. Solve the captcha there. Then type
the code from your mailbox at the prompt.

## Layout

| Path | Purpose |
|---|---|
| `src/browser.ts` | Connect to the cluster over CDP. |
| `src/captcha.ts` | Detect a captcha, wait for a human, or fail. |
| `src/check-serial.ts` | The serial-check flow. |
| `src/sign-up.ts` | The sign-up flow. |
| `bin/check.ts` | CLI for the serial check. |
| `bin/signup.ts` | CLI for the sign-up. |
| `scripts/record.ts`, `scripts/rec.sh` | The Playwright recorder with HAR capture. |

## Tests

```sh
bun test
bun check
```

## License

PolyForm Noncommercial License 1.0.0. See [LICENSE.md](LICENSE.md).
