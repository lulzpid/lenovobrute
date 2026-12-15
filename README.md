# lenovobrute

POC tool for Lenovo warranty bulk validation

Two flows from the Lenovo PC support site, modeled in Playwright TypeScript.
The browser is a Chromium instance exposing CDP on port 9222. The tool connects
to it over CDP and never starts a local browser for these flows.

## Scope and limits

- This tool does not solve captchas automatically.
- This tool does not generate or enumerate serial numbers.
- The sign-up flow registers one account per run. It does not loop over a list.

## Setup

```sh
bun install
```

Start Chromium with remote debugging on the default port 9222:
`chromium --remote-debugging-port=9222`. Check it with
`curl -s http://localhost:9222/json/version`.

## Serial check

Read serials from a file, look up each one on the public warranty page, and
write the results to JSON. The flow runs at a low rate and stops if a captcha
appears.

```sh
bun bin/check.ts serials.example.txt results.json
```

Each result has `serial`, `found`, and, when found, `product` and `url`.

## Sign-up

Register one Lenovo account. You solve the reCAPTCHA in the browser, and you
enter the email code at the terminal prompt.

```sh
EMAIL=you@example.com FIRST=Jane LAST=Doe PASSWORD='...' bun bin/signup.ts
```

Solve the captcha there. Then type the code from your mailbox at the prompt.

## Layout

| Path | Purpose |
|---|---|
| `src/browser.ts` | Connect to Chromium over CDP on port 9222. |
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
