#!/bin/bash
# usage: render.sh <JOB> [NAME]   (after plan.py; uses /home/user/jobs/<JOB>/plan.json)
# Renders 1080x1920, masters to -14 LUFS / -1 dBTP, makes 720p MOBILE copy, SRT, QC sheet, copies to 22_jobs/<JOB>/03_final
set -e
JOB=$1; NAME=${2:-$JOB}; ROOT=/mnt/project-files/MISWAK_DENTAL_VIDEO; R=/home/user/remo; W=/home/user/jobs/$JOB; P=$ROOT/22_jobs/$JOB
rm -rf $R/public/lib; mkdir -p $R/public/lib; cp -r $ROOT/20_footage_library/clips $ROOT/20_footage_library/photos $R/public/lib/
rm -rf $R/public/job; mkdir -p $R/public/job; [ -f $W/source.mp4 ] && cp $W/source.mp4 $W/voice.wav $R/public/job/
cp $ROOT/21_auto_editor/remotion_template/src/*.ts* $R/src/ 2>/dev/null || true
cd $R && npx remotion render src/index.ts AutoEdit $W/raw.mp4 --props=$W/plan.json --concurrency=4 --codec=h264 --crf=17 --log=error
# loudness: two-pass loudnorm to -14 LUFS, true peak -1
J=$(ffmpeg -hide_banner -i $W/raw.mp4 -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p')
g(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
OUT=$W/${NAME}_1080x1920.mp4
ffmpeg -v error -y -i $W/raw.mp4 -c:v libx264 -crf 18 -preset medium -profile:v high -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -r 30 \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" \
  -c:a aac -b:a 256k -ar 48000 -movflags +faststart $OUT
ffmpeg -v error -y -i $OUT -vf scale=720:1280 -c:v libx264 -crf 22 -preset medium -c:a copy -movflags +faststart $W/${NAME}_MOBILE_720p.mp4
python3 - "$W/plan.json" "$W/${NAME}_bengali.srt" <<'PY'
import json,sys
p=json.load(open(sys.argv[1]))
def ts(x):
    ms=int(round(x*1000));return f"{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}"
with open(sys.argv[2],'w') as f:
    for i,c in enumerate(p.get('captions') or [],1): f.write(f"{i}\n{ts(c['a'])} --> {ts(c['b'])}\n{' '.join(w['w'] for w in c['words'])}\n\n")
PY
# QC: 1 fps contact sheet + loudness + black/freeze check
ffmpeg -v error -y -i $OUT -vf "fps=1,scale=216:384,tile=8x$(( ($(ffprobe -v error -show_entries format=duration -of csv=p=0 $OUT | cut -d. -f1)+8)/8 ))" -frames:v 1 $W/${NAME}_QC_1fps.jpg
LUFS=$(ffmpeg -hide_banner -i $OUT -af ebur128=peak=true -f null - 2>&1 | grep -A20 Summary | grep -E "I:|Peak:" | tr -s ' ' | tr '\n' ' ')
BLK=$(ffmpeg -hide_banner -i $OUT -vf blackdetect=d=0.5 -an -f null - 2>&1 | grep -c black_start || true)
echo "QC $NAME: $LUFS | black segments: $BLK" | tee $W/${NAME}_QC.txt
mkdir -p $P/03_final && cp $OUT $W/${NAME}_MOBILE_720p.mp4 $W/${NAME}_bengali.srt $W/${NAME}_QC_1fps.jpg $W/${NAME}_QC.txt $P/03_final/
echo "DONE -> $P/03_final"
