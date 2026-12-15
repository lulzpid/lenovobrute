---
description: Record a Playwright session with HAR on the Undetect cluster browser
argument-hint: "[start|stop|checkpoint|status] [ref-id] [url]"
---

Control the Playwright recorder for this repo. Arguments: $ARGUMENTS

The recorder connects to the Undetect cluster over CDP (`ws://localhost:9222/launch/<ref-id>`), opens the Playwright Inspector locally, and always records a HAR with embedded bodies. Never launch a local browser for the recorded page.

1. If the first argument is empty, use `start`.
2. Run `scripts/rec.sh $ARGUMENTS` from the repo root in the foreground. It detaches the recorder itself; do not use `run_in_background`, because the shell wrapper kills background commands after 120 s.
3. On `start`, check that `/usr/bin/curl -s http://localhost:9222/_info` answers first. If it does not, tell the user to start `stealthium_cluster` and stop.
4. Report the VNC URL, the `.ts` recording path and the `.har` path from the output.
5. On `stop` or `checkpoint`, confirm the HAR file exists and is not empty, then print its entry count and hosts:
   `bun -e 'const e=(await Bun.file(process.argv[1]).json()).log.entries; console.log(e.length, [...new Set(e.map(x=>new URL(x.request.url).host))].join(" "))' <har>`
6. On `stop`, read the newest `recordings/*.ts` file and summarise the recorded steps.

Files land in `recordings/` (git-ignored): `<ref-id>-<timestamp>.ts` and `<ref-id>-<timestamp>-NN.har`. Each `checkpoint` closes the current HAR and starts the next number.
