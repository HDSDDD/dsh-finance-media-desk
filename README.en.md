# Finance media desk

A **DeepSeek Harness** plugin that treats every finance video episode as a project on one production line.

[![npm](https://img.shields.io/npm/v/dsh-finance-media-desk)](https://www.npmjs.com/package/dsh-finance-media-desk)
[![CI](https://github.com/HDSDDD/dsh-finance-media-desk/actions/workflows/ci.yml/badge.svg)](https://github.com/HDSDDD/dsh-finance-media-desk/actions/workflows/ci.yml)
[![license](https://img.shields.io/badge/license-MIT-green)](LICENSE)

English | [中文](README.md)

![Finance media desk: episode list on the left, outline section cards in the middle, AI outline assistant on the right](docs/preview.svg)

> **Status**: 0.7.1 is a public preview. The core flow works and the Host test suite is green, but the UI has not been click-verified end to end, and routes or state shapes may still change before 1.0.

## What it is

A production workbench for Chinese-language finance creators making 10–15 minute horizontal videos with self-recorded narration and manual editing. Eight stages, each with a real artifact:

> topic → outline → script → voice-over → storyboard → assets → clips → publishing

- **One episode, one project** — assets, recording time points, shot lists and scheduling in one place
- **The AI assists, it does not ghostwrite** — it shapes structure, critiques wording, checks numbers and splits shots
- **Everything stays local** — `~/.dsh/finance-media-desk/`, no account, no cloud, no telemetry

## Install

Requires DeepSeek Harness 0.2.x with a configured model. The plugin stores no API key; AI calls go through the host.

```bash
dsh plugin add dsh-finance-media-desk
```

Or use **Plugins → Install** in DSH and enter the package name `dsh-finance-media-desk`.

From a checkout, for development:

```bash
dsh plugin add link:/path/to/dsh-finance-media-desk
```

After enabling, open **Finance media desk** in the left sidebar, then either scan your own episode-root directory or create a new episode.

## The eight stages

| Stage | Artifact | What the AI does |
|---|---|---|
| **Topic** | News hook, core question, angle, opening hook, conclusion, evidence boundaries, title candidates | Fetches links, searches the web, drafts 3–5 suggestions across rounds |
| **Outline** | Thesis, opening strategy, section cards (kind / status / target length / key points), light references | Drafts or revises structure, keeps up to 8 revisions |
| **Script** | Section-by-section drafts | Critiques, verifies, rewrites a selection (cites references `R` and web sources `W`) |
| **Voice-over** | Clean recording script plus per-section time points | None — only cleaning, character counts and duration estimates |
| **Storyboard** | Shot groups: three-axis classification, verbatim narration, on-screen numbers, chart specs, time codes | Splits shots per section; deterministic audits for numbers and sources |
| **Assets** | Asset index (code / type / purpose / source / status) | None |
| **Clips** | Selected passages with time windows | None |
| **Publishing** | Platform, publish time, cover, review flags, post-publish metrics | None |

## What it deliberately does not do

- Write the whole spoken script for you — the script is the creator's work
- Download assets, check copyright, or render a finished video
- Publish to any platform automatically
- Upload recordings (they play locally in the browser; only file name and time points are stored)
- Store or accept any API key

## Data and privacy

- All state lives in `~/.dsh/finance-media-desk/`: `state.json` (4 MB cap), `versions/` (last 20 snapshots), `cache/`
- Imported episode folders are **read-only**; files are written only when you explicitly choose *Save to episode folder*
- Uninstalling the plugin does not delete data — back the directory up before upgrading
- No telemetry. Network access happens only when you explicitly use web verification, through the host's search and model services

## Development

```bash
npm run build        # regenerate dist/client.js from client/*.js (never edit the bundle)
npm test             # Host tests (161)
npm run check:i18n   # client i18n and legacy-field checks
npm run check:model  # client model / migration self-check
npm run check        # all of the above
```

Changing `client/` requires a rebuild; changing a JSON contract requires updating both the Host and the client normalizers. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Documentation

| Document | Contents |
|---|---|
| [docs/MANUAL.zh.md](docs/MANUAL.zh.md) | Full manual (Chinese): every stage, AI assistants, prompt engineering, data layout, boundaries |
| [docs/DESIGN.md](docs/DESIGN.md) | UI specification, spacing and palette, acceptance checklist (Chinese) |
| [CHANGELOG.md](CHANGELOG.md) | Release-by-release changes |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Development workflow, product boundaries, pre-PR checks |

## License

[MIT](LICENSE) © 2026 HDSDDD
