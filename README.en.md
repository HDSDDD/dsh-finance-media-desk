# Finance media desk

English | [中文](README.md)

A [DeepSeek Harness](https://deepseek-harness.github.io/deepseek-harness/) plugin that treats every finance video episode as a project on one production line:

**topic → outline → script → voice-over → storyboard → assets → clips → publishing**

Built for Chinese-language finance creators working on 10–15 minute horizontal videos, with a self-recorded voice-over and manual editing. The plugin deliberately does **not** write the whole spoken script for you: it shapes structure, audits consistency, and keeps the production state in one place.

> **Status: 0.7.1 is a public preview (pre-release).** The core flow works and the Host test suite is green, but the UI has not been click-verified end to end, and routes or state shapes may still change before 1.0.

## Install

**Prerequisite**: DeepSeek Harness 0.2.x with a configured model. The plugin stores no API key — it uses the host's `llm` and `web` services. Web verification in the script assistant needs a configured search provider; without one it is skipped.

**Plugin panel (recommended)**

Open **Plugins → Install** in DSH, search `dsh-finance-media-desk`, install and enable it. A **Finance media desk** icon then appears in the left sidebar.

**Command line**

```bash
dsh plugin add dsh-finance-media-desk
```

Add `--profile desktop` (desktop app) or `--profile web` (web) when you need to target a profile.

**Local checkout (development)**

```bash
dsh plugin add link:/path/to/dsh-finance-media-desk
```

**Plugin markets**

DSH ships no central market. Enable the experimental custom-index bundle, then add a format-1 index URL under **Plugins → Discover → Index sources** and search for "finance media desk".

First run: open the workbench, choose **Scan and import** with your own episode-root directory, or **New episode**.

> Data lives in `~/.dsh/finance-media-desk/` (`state.json`, version snapshots, cache). Uninstalling the plugin does not delete it — back the directory up before upgrading.

## What each stage does

| Stage | Output |
|---|---|
| **Topic** | News hook, core question, audience, opening hook, angle, conclusion, evidence boundaries, title candidates; optional AI topic assistant |
| **Outline** | One outline per episode: thesis, opening strategy, and section cards (title, kind, status, target characters, key points, reference IDs), plus an AI outline assistant and light references |
| **Script** | Co-writing, one section at a time, driven by the outline; left outline navigation, right reference panel and AI copilot (`R` = outline reference, `W` = live web verification) |
| **Voice-over** | Clean recording script (citation marks and Markdown stripped) with per-section character counts and estimates; mark time points per section or per segment |
| **Storyboard** | Shot groups classified on three axes (content type / production route / evidence nature); narration quoted verbatim; every spoken number on screen; chart specs with unit, period and source; alignment to the actual voice-over timing |
| **Assets** | Asset index with codes (`P01`, `T01`, `B04b`…), type, purpose, source, local file, status |
| **Clips** | Selected passages with time windows, tagged for main cut / clip / cover |
| **Publish** | Schedule and publishing checklist per platform |

Deterministic audits run without calling a model: narration coverage, on-screen numbers, chart value/source consistency, unknown evidence or assets, and stale script/voice after edits.

## Data and privacy

- All state is local: `~/.dsh/finance-media-desk/state.json` (4 MB cap), `state.bak.json`, `versions/<episode>/` (last 20 snapshots), `cache/`.
- Imported episode folders are **read-only**: only directory names, file names, sizes and mtimes are scanned. Files are written only when you explicitly choose *Save to episode folder* (`文案素材\`, `分镜\`).
- Recordings are never copied or uploaded; they play locally in the browser. Only file name, duration and time points are stored.
- Outline references keep text only (8000 characters each); no separate library, no citation audit in this flow.
- Legacy research data (`stages.research`, old `研究资料\` / `研究\` folders) is kept for compatibility but no longer shown in the UI.

## Compatibility and limits

- DSH `>=0.2.1-rc.5 <0.3.0`, Node `>=20`. Developed and verified on Windows; macOS and Linux are untested.
- PDF/DOC text extraction (legacy research flow only) relies on a local Microsoft Word installation via COM.
- No TTS, speech recognition or forced alignment; section-level time points only, with per-shot proportional distribution that you can edit.
- No asset downloading, no copyright checks, no rendered charts or video, no automatic publishing.
- Search in the reference panel is lexical (Chinese bigrams), not semantic.

## Development

```bash
npm run build        # rebuild dist/client.js from client/*.js
npm test             # node --test --test-isolation=none test/*.test.mjs
npm run check:i18n   # client i18n and legacy-field checks
npm run check:model  # client model / migration self-check
npm run check        # all of the above
```

Without npm, call the scripts directly with `node`. The client bundle is generated — never edit `dist/client.js` by hand. See [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/DESIGN.md](docs/DESIGN.md).

## License

[MIT](LICENSE) © 2026 HDSDDD
