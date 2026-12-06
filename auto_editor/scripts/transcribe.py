# usage: python3 -I transcribe.py <JOB>   -> words.json + raw SRT (Whisper large-v3, Bengali, word times)
# Audio is cut at silences into <=8 s chunks first: one long Whisper window drifts and misspells Bengali badly.
import sys, json, wave, numpy as np, os, re, subprocess
from faster_whisper import WhisperModel
JOB = sys.argv[1]; W = f'/home/user/jobs/{JOB}'; P = f'/mnt/project-files/MISWAK_DENTAL_VIDEO/22_jobs/{JOB}'
wav = f'{W}/voice16k.wav'
w = wave.open(wav); a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768; dur = len(a) / 16000
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', wav, '-af', 'silencedetect=n=-32dB:d=0.28', '-f', 'null', '-'], capture_output=True, text=True).stderr
ss = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', r)]; se = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', r)]
# utterances = speech between silences (this is what worked for the verified Dec-4 transcript); tiny ones merge forward
sil = [(0.0, 0.0)] + list(zip(ss, se)) + [(dur, dur)]
utts = [(max(0, sil[i][1] - 0.1), min(dur, sil[i + 1][0] + 0.1)) for i in range(len(sil) - 1) if sil[i + 1][0] - sil[i][1] > 0.15]
merged = []
for u in utts:
    if merged and (merged[-1][1] - merged[-1][0] < 0.6 or u[1] - u[0] < 0.4) and u[1] - merged[-1][0] < 5: merged[-1] = (merged[-1][0], u[1])
    else: merged.append(u)
def split_long(s, e, maxlen=5.0):   # no clear silence: cut at the quietest 100 ms inside the middle part
    if e - s <= maxlen: return [(s, e)]
    fr = a[int(s * 16000):int(e * 16000)]; n = len(fr) // 1600
    rms = np.array([np.sqrt(np.mean(fr[i * 1600:(i + 1) * 1600] ** 2)) for i in range(n)])
    lo, hi = int(n * 0.3), int(n * 0.7); k = lo + int(np.argmin(rms[lo:hi])); c = s + (k + 0.5) * 0.1
    return split_long(s, c + 0.05, maxlen) + split_long(c - 0.05, e, maxlen)
merged = [p for u in merged for p in split_long(*u)]
prompt = "মিসওয়াক ডেন্টাল সার্জারি, সীতাকুণ্ড, অর্থোডন্টিক, ডা. রোকেয়া হায়দার, দাঁত, ব্রেসেস, ফাঁকা দাঁত"
m = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=os.cpu_count())
def looped(t):
    ws = t.split(); return len(ws) > 6 and len(set(ws)) < len(ws) / 2
out = []
for s, e in merged:
    seg = a[int(s * 16000):int(e * 16000)]
    for pr in (prompt, None):
        res, _ = m.transcribe(seg, language='bn', beam_size=5, temperature=0, initial_prompt=pr, word_timestamps=True,
                              vad_filter=False, condition_on_previous_text=False)
        res = list(res); text = ' '.join(x.text.strip() for x in res)
        if not looped(text): break
    ws = [[round(s + q.start, 3), round(s + q.end, 3), q.word.strip(), round(q.probability, 2)] for x in res for q in x.words if q.word.strip()]
    if not ws: continue
    out.append({'start': ws[0][0], 'end': ws[-1][1], 'text': text, 'words': ws})
    print(f"{ws[0][0]:6.2f}-{ws[-1][1]:6.2f} {text}", flush=True)
json.dump(out, open(f'{W}/words.json', 'w'), ensure_ascii=False, indent=1)
os.makedirs(f'{P}/01_transcript', exist_ok=True)
json.dump(out, open(f'{P}/01_transcript/words.json', 'w'), ensure_ascii=False, indent=1)
def ts(x):
    ms = int(round(x * 1000)); return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
with open(f'{P}/01_transcript/raw_transcript.srt', 'w') as fh:
    for i, s in enumerate(out, 1): fh.write(f"{i}\n{ts(s['start'])} --> {ts(s['end'])}\n{s['text']}\n\n")
low = [(x[2], x[0]) for s in out for x in s['words'] if x[3] < 0.5 or x[1] - x[0] > 1.5]  # >1.5 s word = Whisper cut the line short
print('LOW-CONFIDENCE WORDS (check by meaning):', low)
