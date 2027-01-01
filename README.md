# 字幕云引擎 (`subtitle-cloud-engine` v8.2.14)

Unified cross-platform headless Linux / macOS / Windows thin-client CLI and Skia + FFmpeg rendering engine. Works across any compatible Subtitle Cloud server library via `--server <origin>`:
- **Server A (Vietnamese Library)**: https://vn.vnsubvault.com
- **Server B (Khmer Library)**: https://km.vnsubvault.com
- **Repository**: https://github.com/chiqi51386-afk/subtitle-cloud-engine

This package contains **only the pure client software** (zero baked-in fonts, zero subtitle templates, and zero production guides). Run `init` once against your target server to sync `USAGE_GUIDE.md` and live production skills and warm up the local Skia render daemon.

## Prerequisites

- **Node.js >= 18**
- **FFmpeg & FFprobe** in `PATH`

## Quick Setup

```bash
# 1. Install native Skia binding (@napi-rs/canvas 1.1.1) without lifecycle scripts
npm install --ignore-scripts

# 2. Initialize against your target server (pulls live skills + USAGE_GUIDE.md, warms daemon)
node bin/sub-cloud.mjs init --server https://vn.vnsubvault.com
# or for Khmer server:
node bin/sub-cloud.mjs init --server https://km.vnsubvault.com
```

## CLI Commands

```bash
# Sync / list / inspect live skills from server
node bin/sub-cloud.mjs skills --server <origin>
node bin/sub-cloud.mjs skills --list-only --server <origin>
node bin/sub-cloud.mjs skills --read <skill-id> --server <origin>

# Search templates/elements & inspect metadata
node bin/sub-cloud.mjs search --server <origin> --q "Christmas" --limit 10
node bin/sub-cloud.mjs info --server <origin> --code S-928

# Mint a custom preset short code
node bin/sub-cloud.mjs preset --server <origin> --base-id S-928 --scale 1.1 --pos-y 0.80

# Fast frame probe (warm daemon) & full lossless render
node bin/sub-cloud.mjs render --server <origin> --code S-928 --video input.mp4 --srt input.srt --probe-frame 1.5 --probe-out probe.png
node bin/sub-cloud.mjs render --server <origin> --code S-928 --video input.mp4 --srt input.srt --out output.mp4
node bin/sub-cloud.mjs render --server <origin> --code S-928 --video input.mp4 --srt input.srt --elements E-933,E-247 --out output_fx.mp4

# Download transparent VP9 Alpha .webm element
node bin/sub-cloud.mjs fetch --server <origin> --code E-001 --out ./E-001.webm

# Manage Warm Render Daemon & Ed25519-signed kernel updates
node bin/sub-cloud.mjs daemon status
node bin/sub-cloud.mjs daemon start
node bin/sub-cloud.mjs daemon stop
node bin/sub-cloud.mjs update --server <origin>
```

## Architecture & Security

- **Single Server Source of Truth**: Templates, fonts (including `NotoEmoji-Bold.ttf` fallback), transparent `.webm` elements, and `.md` skills are fetched live from `--server` / `--base-url` (with optional `VN_SUB_TOKEN` / `--token` `X-Team-Token` support) and cached atomically under `~/.cache/subtitle-cloud-engine`.
- **Subtitle renderer**: Install Chrome or Chromium. Set `VTP_CHROME` to a fixed browser binary for reproducible exports. `VTP_RENDERER=skia` opts into legacy rendering without browser parity.
- **Warm Render Daemon**: Keeps `@napi-rs/canvas`, `vk-kernel`, and registered fonts warm in memory over Unix domain socket (Linux/macOS) or authenticated loopback TCP (Windows) with a 10-minute idle timeout.
- **Ed25519 Signed Kernel Auto-Update**: Kernel bundles from `/api/v1/engine/latest` are verified against `lib/public-key.mjs` (`Ed25519` + `SHA-256` + monotonic `engine_seq` anti-rollback + `--self-test` canary check before atomic switch).
- **Headless Linux Video Guards**: Auto-corrects portrait `displaymatrix` rotation (`±90°/270°`), HDR HLG/PQ tonemapping (`zscale` + `tonemap`), odd-dimension even padding + `start_time` sync, Emoji fallback font registration, and non-empty pixel canary verification.
