# MISWAK_DENTAL_VIDEO: start here (ready-to-edit setup, 2026-12-06)

**How it works:** Rahad uploads a raw video + a short Bangla command (`21_auto_editor/COMMANDS_BN.md`).
Claude runs the pipeline and returns a preview, then the final after his OK.

| Folder | What |
|---|---|
| `00_INBOX/` | each new upload, renamed by date |
| `20_footage_library/` | ALL usable B-roll: 30 clips (1080×1920, 30 fps) + photos + logo, `CATALOG.md` / `catalog.json`, `contact_sheet.jpg` |
| `21_auto_editor/` | the pipeline: `setup.sh`, `scripts/` (ingest → transcribe → plan → render), `presets.json`, `remotion_template/`, `COMMANDS_BN.md`, `README.md` |
| `22_jobs/<date_name>/` | one folder per edit: `00_source`, `01_transcript`, `02_plan` (PLAN_REVIEW.md), `03_final` (1080 + MOBILE 720p + SRT + QC) |
| `16_reference_library/` | style references (other creators): **technique only, never footage** |
| `01_…14_` | earlier campaigns, kept untouched |

House style: skill `miswak-dental-reel-style` (copy in 16_reference_library). Master workflow: skill `miswak-auto-editor`
(copy in 21_auto_editor/SKILL_miswak-auto-editor.md).
