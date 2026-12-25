# yt-automation

Free YouTube Shorts pipeline: "In this world / In this town" story shorts.

One town, one strange rule, one kid who breaks it.

## Folders

| Folder | Holds |
| --- | --- |
| `ideas/` | `today.md`, `history.txt` (never repeat an idea) |
| `scripts/` | `ep_N.txt` narration, `ep_N_shots.md` shot list |
| `audio/` | `ep_N.wav` voiceover |
| `video/` | scene files and recordings |
| `captions/` | Remotion caption project |
| `output/` | final `ep_N.mp4` (1080x1920) |
| `uploads/` | `ep_N.md` metadata |
| `skills/` | one `SKILL.md` per step |

## Skills

Copy or upload `skills/<name>/SKILL.md` to Freebuff (Settings > Skills), or
copy the folders to `.agents/skills/` in this project root. Then run:

`/idea` -> pick one -> `/script` -> `/voice` -> `/scene` -> record ->
`/finish` -> `/meta` -> upload.

## Upload (step 7)

No skill yet. Ask Freebuff:

"Write `upload.py` using the YouTube Data API v3 to upload
`output/ep_N.mp4` as a Short with the metadata from `uploads/ep_N.md`."

The API quota is free. OAuth needs your own Google Cloud project.

## Cloud pipeline (phone button)

Phone page -> Cloudflare Worker (`worker/`) -> GitHub Actions
(`.github/workflows/yt-short.yml`) -> 5 pipeline scripts -> YouTube.

1. Push this repo to GitHub.
2. GitHub repo > Settings > Secrets and variables > Actions. Add secrets:
   `LLM_API_KEY`, `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN`,
   and `TRIGGER_KEY` (the same key you type on the phone page; it unlocks
   the scene pictures from the Worker).
   Add variables `LLM_BASE_URL` and `LLM_MODEL` for your free LLM provider.
3. From `yt-automation/worker`, run `npx wrangler deploy`. Then set secrets
   `TRIGGER_KEY` and `GITHUB_TOKEN` (fine-grained, Actions read + write), and
   vars `GITHUB_REPO` (owner/name).
4. Open the Worker URL on the phone, type the trigger key, pick **Private**,
   tap **Make Short**. Add the page to the home screen for a one-tap icon.

Local test, no keys:

```sh
cd yt-automation
node pipeline/run.mjs --dry-run --idea="Your idea here"
bun test worker
```

Style: one AI picture per 1-2 caption lines with a slow push in or pull
out, 2-3 word captions in the lower third, voice, a quiet music bed and
sound effects, 1080x1920. Made with FFmpeg only. No Roblox footage in the
cloud: Roblox Studio cannot record headless.

## Video styles

Style rotates on every run (`STYLE=town|zack|roblox` to force one):

- `town` — "In this town" story, about 90-110 seconds, one strange rule and
  one kid who breaks it. Fixed cast, first person, story voice.
- `zack` — dark-fact narration in the style of Zack D. Films (original text),
  about 40-50 seconds, deep narrator voice, one picture per line.
- `roblox` — Roblox-style story, about 90-110 seconds, pitched-up voice.
  It has no Roblox footage; the pictures are AI-made game scenes.

Scene pictures come from the Worker route `/image` (Cloudflare Workers AI,
free 10,000 Neurons a day). The pipeline sends `TRIGGER_KEY` as `x-image-key`.
A story uses about 10-14 pictures, so 3 videos a day fits the free daily
budget. With no `TRIGGER_KEY` secret the video uses gradient backgrounds.

Every title ends with one emoji. Sound effects (a low boom and a noise whoosh
at scene changes) and the music bed are made by FFmpeg itself, so no audio
files are needed and nothing is paid.

## Daily jobs

| Workflow | When | What |
| --- | --- | --- |
| `yt-short.yml` | 3 times a day: 03:30, 09:00, 15:30 UTC (09:00, 14:30, 21:00 IST), or the phone button | picks an idea, writes the script, voice, scene pictures, music, renders, uploads |
| `yt-monitor.yml` | every day 06:00 UTC | checks subs and watch hours, writes `uploads/monetization.md`, opens an issue when a tier is reached |
| `build-apk.yml` | manual | builds the Android WebView app and attaches the APK to a GitHub Release |

- Scheduled uploads use repo variable `UPLOAD_PRIVACY` (`private`, `unlisted`
  or `public`; default `private`). Set it to `public` to publish every day.
- The monitor needs the refresh token to include the `yt-analytics.readonly`
  scope. YouTube has no API field for "monetization on": the monitor tells you
  when you reach a tier to apply, and Studio > Earn shows the approval.
- Upload settings are set for monetization: not made for kids, standard
  license, embeddable, English language, `#shorts` in the description. Each
  episode must be original and different from the others.
- The APK build needs no Gradle. Run the `build-apk` workflow once and give it
  the Worker URL. Download the APK from the release page on the phone.

## Limits

- Freebuff orchestrates tools; it does not make video. You need Roblox Studio
  or Blender, plus Piper TTS and FFmpeg.
- YouTube limits mass-produced or repetitive content. Keep human review and
  variety.
- Free tiers and credits change. Check limits before you start.

## Hours

This folder has its own `.wakatime-project` (`yt-automation`), so time typed
here is tracked as `yt-automation`, not `Tasky`.
