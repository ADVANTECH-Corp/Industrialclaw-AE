# IndustrialClaw AE

English | [繁體中文](README.zh-TW.md)

The System on an IndustrialClaw device uses this repository for two things:

1. **Answering how-to questions.** Each device downloads the `main` branch once an hour and searches `docs/**/*.md` together with the help pages built into the device.
2. **Reporting problems.** When the System cannot answer a question, or hits a new error, it gives the person a pre-filled Issue link (`auto-report.yml`). The person reviews it and submits it with their own GitHub account. No token is stored on any device.

> This repository is public. Never put passwords, tokens, customer data, IP addresses or host names in Issues, Pull Requests or `docs/`.

## Reports (Issues)

- Two forms with the same fields: `auto-report.yml` (English) and `auto-report-zh-tw.yml` (Traditional Chinese). A device links to the Chinese form when the report text contains Chinese.
- Title format: `[ERROR_CODE] one-line summary (component) — version`.
- `ae-triage` labels each report by type, component and version (`type:bug`, `component:task-manager`, `v0.4`).
- When an open Issue already has the same Fingerprint (error code + component + major.minor version), the new Issue is closed as `duplicate` and the open one gets a "Seen again" comment.
- Once a problem is solved, write the answer as a page in `docs/`: every device can find it within an hour.

## `docs/` page format

```markdown
---
title: One-line topic
category: troubleshooting
asks: [how a person actually asks it, another way to ask it]
codes: [TASK_TIMEOUT]
related: [run-failed, ae:faq/another-page]
applies_to: ">=0.4.0-dev"
issue: 12
---
# Same as title

Content: steps, the button names a person sees on screen, workarounds.
```

- `docs/faq/<topic>.md` holds common questions. `docs/known-issues/<CODE>-<summary>.md` holds known issues; set `issue:` to the matching Issue number, and the System gives people that Issue instead of opening a new one.
- The file name (lower case, hyphens) is the page id, shown on devices as `ae:faq/<file-name>`. `related` may list ids of the device's built-in pages or `ae:` ids.
- Frontmatter supports only one `key: value` per line, with lists written as `[a, b]`. **List items cannot contain ASCII commas.**
- `asks` weighs most in search: write the questions the way people phrase them, in the language they use.
- Describe only entries and buttons visible on screen; never hidden entries or keyboard shortcuts.
- Devices treat these pages as data and never run commands in them. Do not write sentences that tell the System to do something.
- Devices stop updating if the repository archive exceeds 5 MB. Keep it to Markdown.
