# 21_auto_editor: the Miswak ready-to-edit pipeline

Upload → command → preview → "ফাইনাল". Full workflow: `SKILL_miswak-auto-editor.md`. Commands for Rahad: `COMMANDS_BN.md`.

```
bash setup.sh                                  # once per new cloud container (Remotion + Whisper → /home/user/remo)
J=20261207_braces_talk
bash scripts/ingest.sh $J <upload.mp4>         # → /home/user/jobs/$J (source.mp4, voice.wav) + 22_jobs/$J/00_source
python3 -I scripts/transcribe.py $J            # → 22_jobs/$J/01_transcript (words.json, raw_transcript.srt)
python3 -I scripts/plan.py $J ad30             # → 22_jobs/$J/02_plan (plan.json, PLAN_REVIEW.md)  ← Claude reviews/edits
bash scripts/render.sh $J AD30_braces          # → 22_jobs/$J/03_final (1080, MOBILE 720p, SRT, QC sheet + loudness)
```

- `presets.json`: the formats (length cap, pause trim, B-roll density, punch-in, layout, music, structure A/B/C/D).
- `remotion_template/src/AutoEdit.tsx`: ONE composition rendered from plan.json. Visual types: broll, photo, ba,
  split, headline, hook, offer, map, teeth3d, stopwatch, progress, flash, footnote; layout full or card. Brand top
  bar, word-highlight captions, end card (no doctor name), music ducking are built in.
- B-roll matching: `plan.py` scores each caption line against `20_footage_library/catalog.json` Bengali keywords
  (own footage preferred, no repeats), falls back to calm generic shots; Claude checks meaning in PLAN_REVIEW.md.
- Voice cleaning is light (high-pass + afftdn + −16 LUFS). For noisy rooms or baked-in music use Demucs
  (`pip install demucs`, htdemucs_ft) as done in 13_ad_videos / 14_diastema_campaign.
