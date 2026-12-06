# Cut usable shots into normalised 1080x1920 / 30 fps / no-audio library clips.
import subprocess, json, sys, os
from concurrent.futures import ThreadPoolExecutor
P='/mnt/project-files/MISWAK_DENTAL_VIDEO/'
O5=P+'14_diastema_campaign/01_voice_and_subtitles/original_upload/FB_VID_5121220607517814515.mp4'
O1=P+'01_original_footage/lv_0_20261204151920.mp4'
O4=P+'13_ad_videos/01_voice_and_subtitles/original_upload/FB_VID_2263792891842536046.mp4'
M05='/mnt/project-files/uploads/hearth/60548e72-211f-441a-bf98-3173f7f9c98b'
SV=P+'02_stock_assets/video/'
# id, src, in, out, crop (x,y,w,h fractions of the source) or focus-x for landscape
SPEC=[
 ('P01',O5,0.0,1.3,None),('P02',O5,1.3,2.0,None),('P03',O5,2.0,3.57,None),('P04',O5,3.57,5.7,None),
 ('P05',O5,5.7,6.27,None),('P06',O5,6.27,9.87,None),('P07',O5,9.87,12.07,None),('P08',O5,12.07,16.8,None),
 ('P09',O5,16.8,19.83,None),('P10',O5,19.83,21.17,None),('C01',O5,21.17,26.53,None),
 ('D01',O1,0.6,9.3,None),('D02',O1,9.4,22.6,None),('D03',O1,22.8,39.9,None),('D04',O1,40.0,45.9,None),
 ('D05',O4,19.7,21.9,(0,0,1,0.62)),
 ('E01',M05,8.78,11.0,(0,0,1,0.86)),('E02',M05,11.08,12.05,(0,0,1,0.86)),('C02',M05,19.0,20.25,(0,0.08,1,0.78)),
 ('S01',SV+'pexels_6528839_dentist_checking_braces_portrait.mp4',2,9,None),
 ('S02',SV+'pexels_6529143_dentist_checking_braces_closeup.mp4',3,9,0.5),
 ('S03',SV+'pexels_6528841_braces_dental_checkup.mp4',10,17,0.5),
 ('S04',SV+'pexels_6967714_woman_smiling_with_braces.mp4',3,10,0.5),
 ('S05',P+'14_diastema_campaign/05_stock_added/pexels_3761533_extreme_closeup_smiling_woman.mp4',0,8,0.5),
 ('S06',SV+'mixkit_4859_woman_natural_smile.mp4',0.5,8.5,0.45),
 ('S07',SV+'mixkit_12137_dentist_explaining_dental_model.mp4',2,10,0.55),
 ('S08',SV+'mixkit_12140_dentist_explaining_xray.mp4',3,11,0.5),
 ('S09',SV+'mixkit_12146_dentist_checking_teeth.mp4',4,11,0.4),
 ('S10',SV+'mixkit_12147_dentist_checking_xray_with_patient.mp4',2,10,0.5),
 ('S11',SV+'pexels_6528789_orthodontist_model_with_braces_portrait.mp4',4,10,None),
]
out=sys.argv[1]; os.makedirs(out+'/clips',exist_ok=True); os.makedirs(out+'/thumbs',exist_ok=True)
def job(s):
    i,src,a,b,c=s
    W,H=map(int,subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','csv=p=0',src],text=True).strip().split(',')[:2])
    if isinstance(c,tuple):
        vf=f"crop=iw*{c[2]}:ih*{c[3]}:iw*{c[0]}:ih*{c[1]},scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920"
    elif isinstance(c,float):
        vf=f"scale=-2:1920,crop=1080:1920:(iw-1080)*{c}:0"
    else:
        vf="scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920"
    vf+=",fps=30,format=yuv420p"
    o=f"{out}/clips/{i}.mp4"
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(a),'-to',str(b),'-i',src,'-vf',vf,'-an','-c:v','libx264','-crf','21','-preset','medium','-profile:v','high','-movflags','+faststart',o],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str((b-a)/2),'-i',o,'-frames:v','1','-vf','scale=270:480',f"{out}/thumbs/{i}.jpg"],check=True)
    return i,round(b-a,2),f"{W}x{H}"
with ThreadPoolExecutor(4) as ex:
    for r in ex.map(job,SPEC): print(*r,flush=True)
