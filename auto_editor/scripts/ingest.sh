#!/bin/bash
# usage: ingest.sh <JOB_NAME> <uploaded_video_path>
# Makes the job folder, a clean 1080x1920/30fps copy of the upload and a cleaned voice track.
set -e
JOB=$1; SRC=$2
ROOT=/mnt/project-files/MISWAK_DENTAL_VIDEO
W=/home/user/jobs/$JOB; P=$ROOT/22_jobs/$JOB
mkdir -p $W $P/00_source $P/01_transcript $P/02_plan $P/03_final
[ -f "$P/00_source/$(basename "$SRC")" ] || cp "$SRC" "$P/00_source/"
# trim a black / CapCut outro at the tail (blackdetect in the last 4 s)
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$SRC")
TAIL=$(python3 -c "print(max(0,$DUR-4))")
BS=$(ffmpeg -hide_banner -ss $TAIL -i "$SRC" -vf blackdetect=d=0.3:pix_th=0.12 -an -f null - 2>&1 | grep -o 'black_start:[0-9.]*' | head -1 | cut -d: -f2)
END=$DUR; [ -n "$BS" ] && END=$(python3 -c "print(round($TAIL+$BS-0.05,3))")
echo "duration $DUR -> using 0..$END"
ffmpeg -v error -y -i "$SRC" -t $END -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,format=yuv420p" -an -c:v libx264 -crf 18 -preset fast -movflags +faststart $W/source.mp4
# voice: high-pass, gentle denoise, normalise to -16 LUFS (Rahad: voice must sit clearly above music)
ffmpeg -v error -y -i "$SRC" -t $END -vn -ac 1 -ar 48000 -af "highpass=f=80,afftdn=nr=10:nf=-40,loudnorm=I=-16:TP=-2:LRA=11" $W/voice.wav
ffmpeg -v error -y -i "$SRC" -t $END -vn -ac 1 -ar 16000 -af loudnorm=I=-20 -c:a pcm_s16le $W/voice16k.wav   # raw (not denoised) audio transcribes better
echo "$JOB ingested: $W"
