# Footage library catalog (2026-12-06)

**Only what is in this folder goes into Miswak videos.** Every clip is already cut to 1080×1920, 30 fps, no audio
(`clips/<ID>.mp4`), with a still in `thumbs/` and all of them on `contact_sheet.jpg`. Machine copy: `catalog.json`
(the planner matches each voice line to clips by the Bengali keywords in `kw`). Rebuild script: `build_lib.py`.

How the analysis was done: scene detection + still frames of every source (Claude cannot watch or hear video).
Prefix: **P** procedure (own) · **C** clinic/location (own) · **D** Dr. Rokeya talking (own, A-roll, face only for
opening/self-intro) · **E** exam (own, another Miswak doctor) · **S** licensed stock · **F** photos · **L** logo.

## Clips
| ID | sec | subject | mood | use for | licence / note |
|---|---|---|---|---|---|
| P01 | 1.3 | gum protection gel (blue) painted around front teeth, retractor | clinical, satisfying | procedure, process, diastema, prep, gap | own |
| P02 | 0.7 | etch/bond being applied to the front tooth | clinical | procedure, process, diastema | own |
| P03 | 1.57 | clear close-up of the gap between upper front teeth (BEFORE) | problem | problem, gap, before, hook | own |
| P04 | 2.13 | instrument at the gap, bonding agent | precise | procedure, precision | own |
| P05 | 0.57 | curing light glow (purple/yellow) | tech, flashy | procedure, transition, tech | own |
| P06 | 3.6 | matrix strip placed, composite build-up on front tooth | craft | procedure, process | own |
| P07 | 2.2 | sculpting the composite with a fine instrument | precise | procedure, precision | own |
| P08 | 4.73 | polishing disc on the new tooth surface | satisfying | procedure, finish | own |
| P09 | 3.03 | finishing bur; gap is CLOSED (AFTER, inside retractor) | result | result, after, reveal | own |
| P10 | 1.34 | final blue cure light across the closed smile | tech reveal | result, flash, reveal | own |
| C01 | 5.36 | road in Sitakunda, car arrives at the clinic block (day) | local, arrival | location, clinic, cta | own |
| C02 | 1.25 | Miswak signboard and shop front (day) | brand | location, clinic, brand | own · low resolution, keep under 1.5 s or inside a card |
| D01 | 8.7 | Dr. Rokeya talking, standing, pharmacy shelf | trust | doctor, intro, talk | own · doctor face: opening/self-intro only |
| D02 | 13.2 | Dr. Rokeya talking, blue wall | trust | doctor, talk | own |
| D03 | 17.1 | Dr. Rokeya talking, Miswak banner + dental chair | trust, brand | doctor, talk, clinic | own |
| D04 | 5.9 | Dr. Rokeya talking, smile poster | warm | doctor, talk | own |
| D05 | 2.2 | Dr. Rokeya seated in the clinic, colourful shelves | friendly | doctor, clinic | own |
| E01 | 2.22 | a Miswak doctor examining a male patient in the chair | care | checkup, consultation | own · another Miswak doctor, NOT Dr. Rokeya; low-res, keep short |
| E02 | 0.97 | mouth mirror check close-up | care | checkup | own · low-res |
| S01 | 7 | braces being adjusted, side view | orthodontic | braces, treatment | Pexels |
| S02 | 6 | braces close-up under blue light, retractor | tech | braces, treatment, tech | Pexels |
| S03 | 7 | braces check-up, lips held open | care | braces, checkup | Pexels |
| S04 | 7 | young woman smiling with braces | positive | braces, smile, confidence | Pexels · no text that attributes treatment/result to her |
| S05 | 8 | healthy smile extreme close-up, yellow background | bright, result | smile, confidence, result-generic | Pexels · generic smile, never label as a patient result |
| S06 | 8 | woman laughing, natural smile | happy | smile, confidence | Mixkit Free |
| S07 | 8 | dentist explains a dental model to a patient | consultation | consultation, plan | Mixkit Free · male stock dentist: never caption as Miswak's doctor |
| S08 | 8 | x-ray held up and explained to patient | planning | xray, plan, assessment | Mixkit Free |
| S09 | 7 | dentist checking a patient's teeth in the chair | care | checkup, exam | Mixkit Free · male stock dentist |
| S10 | 8 | x-ray on screen, patient listening in chair | planning | xray, assessment, consultation | Mixkit Free |
| S11 | 6 | dental model with braces in gloved hands (soft focus) | orthodontic | braces, model | Pexels · soft; use small or blurred |

## Photos and brand
| ID | file | subject | licence |
|---|---|---|---|
| F01 | photos/case1_before.jpg | Miswak case 1 diastema BEFORE (retractor) | own case (Rahad) |
| F02 | photos/case1_after.jpg | Miswak case 1 AFTER | own case |
| F03 | photos/case2_before_hd.jpg | Miswak case 2 diastema BEFORE (EDSR x4 upscale) | own case |
| F04 | photos/case2_after_hd.jpg | Miswak case 2 AFTER (upscaled) | own case |
| F05 | photos/case_after_finished.jpg | finished smile after closure (own) | own case |
| F06 | photos/pexels_12474261_crowded_teeth.jpg | crowded teeth, mouth only | Pexels (mouth only, no face) |
| F07 | photos/pexels_6502309_model_braces.jpg | dental model with braces (still) | Pexels |
| L01 | brand/logo_full.png | official Miswak badge logo (transparent) | clinic's own |
| L02 | brand/logo_mark.png | logo mark only | clinic's own |

## Original graphics (in the template)
- Original 3D teeth (three.js): aligned / crowded / gap / bite / scan, braces + wire time-lapse (label 3D চিত্র · উদাহরণ)
- Bangladesh map + Sitakunda pin
- FREE consultation stamp + footnote
- Stopwatch 0→60 min (only when the voice says one hour)
- End card

## Sources and what was NOT taken (and why)
- **Own, fully clean:** diastema procedure upload FB_VID_5121220607517814515 (P01–P10, C01); Dr. Rokeya talk
  lv_0_20261204151920 (D01–D04, CapCut outro after 46.03 s excluded); FB_VID_2263792891842536046 (D05, top crop).
- **Own, low-res 360p:** Miswak reel M05 (E01, E02, C02): keep short or inside a card.
- **Not taken from Miswak's old reels M01–M03, M07 (green price cards):** the tooth close-ups inside them are third-party
  stock of unknown licence and carry old prices (৯৯০ / ৩,৯৯৯ / ৮,৯৯৯ টাকা). Doctor shots there have burned-in text.
- **Not taken from M06 (Eid scaling offer, male doctor), FB_VID_2263 lower-half inserts (crying child, woman with clock,
  stock patients) or M05's family/smiling-woman shots:** unknown-licence stock or outdated offers/text.
- **Photos not usable:** filling before/after with an AI mark, 3D extraction render, "Islam Dental"-watermarked and
  other unknown-source before/after photos, the painted-looking case-3 before photo, screenshots.
- **Style references (16_reference_library/external_style_refs R01–R08: saiff_93, alshamsclinic, fluorite, k1995d,
  Molar AI, Tristan Phan):** other creators' and clinics' work. Catalogued there as technique references only.
  **Never cut into a Miswak video** (copyright; another clinic's result shown as ours would mislead patients and
  breaks Meta ad policy).
- Mixkit dental close-ups marked "Restricted" are personal-use only: never downloaded/used.

## Adding new footage
When Rahad uploads new clinic footage that is usable as B-roll (not the talk itself), add its shots to `build_lib.py`
SPEC with the next free ID, rerun it, add catalog.json entries (subject, mood, use, Bengali `kw`), and regenerate
this file and the contact sheet.

