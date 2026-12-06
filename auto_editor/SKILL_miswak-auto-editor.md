---
name: miswak-auto-editor
description: Edit any video Rahad uploads for Miswak Dental Surgery end to end from a short Bangla command (অ্যাড ৩০সে, ভাইরাল রিল, স্মাইল রিভিল…): transcribe, cut, match B-roll, captions, brand, render.
---

# Miswak auto-editor

Rahad (Android only, no computer, writes in Bangla) uploads a raw video, usually Dr. Rokeya talking, plus a short
command. You do everything else and return a preview. Reply to him in Bangla, short and plain.

Everything lives in `/mnt/project-files/MISWAK_DENTAL_VIDEO/` (read `START_HERE.md`). This skill is the workflow;
the look and the hard rules come from **`miswak-dental-reel-style`** (copy at `16_reference_library/SKILL_miswak-dental-reel-style.md`).
Other skills feed in: `ghost-editor` (best takes, pause trimming, face-safe captions), `business-motion-film`
(storyboard + critic loop for ads), `remotion-best-practices` / `remotion-motion-graphics` (template code),
`video-shotcraft` (shot choice, push-ins), `hyperframes` / `pixelfx` / `lemo-opuscar` only for an extra graphic the
template lacks. No cartoon animation, ever.

## 0. Before starting
1. Read project memory `auto-editor-pipeline`, `orthodontic-promo-campaign` (offer, doctor name "Dr. Rokeya Haider", what is confirmed) and
   `video-production-environment`.
2. New container? Run `bash 21_auto_editor/setup.sh` (Remotion + Whisper into `/home/user/remo`, ~3 min).
3. Map the command with `21_auto_editor/COMMANDS_BN.md` → preset in `presets.json`
   (`ad30` default, `ad15`, `viral`, `content`, `card`, `doctor`, `reveal`, `pov`, `wait`). Options: length,
   `হুক: "…"`, ম্যাপ/অফার/মিউজিক/সাবটাইটেল ছাড়া, ৩টা ভার্সন, ফাইনাল. Ambiguous → pick the likely one and say which.

## 1. Pipeline (scripts in `21_auto_editor/scripts`)
```
J=<YYYYMMDD>_<short_name>
cp <upload> 00_INBOX/$J.mp4
bash ingest.sh $J 00_INBOX/$J.mp4        # 1080x1920/30fps copy, CapCut/black tail trimmed, voice -16 LUFS
python3 -I transcribe.py $J               # Whisper large-v3 bn, word times → 22_jobs/$J/01_transcript
python3 -I plan.py $J <preset> --text corrected_transcript.txt [--max 30] [--hook "…"] [--drop 3,7] [--no-map] [--no-offer] [--no-music] [--no-captions]
bash render.sh $J <OUTPUT_NAME>           # Remotion → -14 LUFS → 1080 + MOBILE 720p + SRT + QC sheet → 22_jobs/$J/03_final
```
Music-led presets (`reveal`, `pov`, `wait`) skip ingest/transcribe: `plan.py $J reveal --before lib/photos/X.jpg --after lib/photos/Y.jpg`.

## 2. Your editorial pass (the part that makes it good)
1. **Transcript (always):** Whisper's Bengali spelling is rough (দাতের, আখাবাকা…) but its timing is good. Read
   `01_transcript/raw_transcript.srt` and write `01_transcript/corrected_transcript.txt`: exactly one corrected line
   per SRT entry, same order, correct Bengali spelling, keep sentence marks (। ?). Re-run
   `plan.py … --text <that file>`; corrected words are placed on Whisper's timing. Keep the doctor's real words; if a
   word is unclear, keep the likely reading and tell Rahad. (`--fix fixes.json` = quick word map instead.)
2. **Read `02_plan/PLAN_REVIEW.md`** (line | time | visual). Check every B-roll choice against the line's MEANING
   using `20_footage_library/CATALOG.md`; edit `plan.json` visuals where the keyword match is weak
   (e.g. braces line → S01/S02/S04; gap line → P03; "সমাধান/এক ঘণ্টায়" → P06–P10; consultation → S07/S08/E01;
   location/CTA → C01/C02 or map; a gap line can show an own before photo F01/F03). Doctor face only for the opening
   and her self-introduction. `--drop n` removes a sentence (numbers in PLAN_REVIEW) so the cut tells one clear story:
   question hook → problem → solution → who → offer → call.
3. **Claims:** every on-screen claim must be in her voice or confirmed in memory. Offer = free consultation /
   initial assessment only. Braces mentioned → footnote `*অর্থোডন্টিক চিকিৎসা ফ্রি নয়`. "এক ঘণ্টা" only if she says it
   (then `stopwatch`). 3D teeth labelled `3D চিত্র · উদাহরণ`. Before/after only from Miswak's own cases (photos F01–F05).
4. **Hook:** first 2 s must stop the scroll: strongest question/problem line or result-first. Write the hook text
   ≤ 5 words.
5. Plan visual types available: `broll, photo, ba (before/after toggles), split, headline, hook, offer, map, teeth3d,
   stopwatch, progress, flash, footnote`; `layout: "card"` for the R07 card look. Edit `plan.json` directly, then
   re-render. Times are OUTPUT seconds.

## 3. QC before showing Rahad (look, don't assume)
- Open the QC sheet (`*_QC_1fps.jpg`): faces not covered, logo + phone visible, no foreign watermark, Bengali
  conjuncts correct, B-roll matches the words.
- `*_QC.txt`: integrated −14 ±0.5 LUFS, true peak ≤ −1 dBTP, no unexpected black segments.
- Music must sit well under the voice (bed 0.05, gaps 0.18); never a gap inside one spoken line.

## 4. Deliver
- Attach the 720p MOBILE file first (he watches on Android) + say in 3–4 Bangla lines: format, length, what B-roll
  was used, any uncertain word or claim. It is a PREVIEW until he says "ঠিক আছে / ফাইনাল".
- On a series ("৩টা ভার্সন"), make ONE first, then the rest after his OK.
- Never publish or post anywhere; paid tools (ElevenLabs etc.) only after he agrees.

## 5. Footage rules
- B-roll comes only from `20_footage_library` (own clinic footage + licensed Pexels/Mixkit). Male stock dentists
  (S07–S10) are never captioned as Miswak's doctor; stock smiles are never shown as a patient result.
- `16_reference_library` = other creators' work: technique only, never a frame in his videos.
- New usable clinic footage from Rahad → add to the library (see CATALOG.md "Adding new footage").
- Save anything new he confirms (offer change, new doctor, preference) to project memory the same turn.
