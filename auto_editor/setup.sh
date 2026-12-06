#!/bin/bash
# One-time per container: install Remotion + Whisper and build the local render folder /home/user/remo.
set -e
ROOT=/mnt/project-files/MISWAK_DENTAL_VIDEO; T=$ROOT/21_auto_editor/remotion_template; R=/home/user/remo
mkdir -p $R && cp -r $T/src $T/package.json $T/tsconfig.json $T/remotion.config.ts $R/
cd $R && [ -d node_modules/remotion ] || npm install --no-audit --no-fund
python3 -c "import faster_whisper" 2>/dev/null || pip install -q faster-whisper==1.2.1
mkdir -p $R/public/{fonts,music,sfx,lib,job}
cp $ROOT/05_fonts_licenses/fonts/*.ttf $R/public/fonts/
cp $ROOT/20_footage_library/brand/logo_full.png $ROOT/20_footage_library/brand/logo_mark.png $R/public/
cp $ROOT/04_audio_music_sfx/music/*.mp3 $R/public/music/; cp $ROOT/04_audio_music_sfx/sfx/*.mp3 $R/public/sfx/
rm -rf $R/public/lib; mkdir -p $R/public/lib; cp -r $ROOT/20_footage_library/clips $ROOT/20_footage_library/photos $R/public/lib/
echo "setup done: $R"
