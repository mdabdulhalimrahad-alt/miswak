# usage: python3 plan.py <JOB> <preset> [--max 30] [--hook "টেক্সট"] [--no-captions] [--no-music] [--map|--no-map] [--offer|--no-offer]
#        [--fix fixes.json] [--before photo --after photo]   (music-led presets)
# Writes plan.json (render input) + PLAN_REVIEW.md (line | time | visual) for Claude to check before rendering.
import sys, json, re, argparse, os
ap = argparse.ArgumentParser(); ap.add_argument('job'); ap.add_argument('preset')
ap.add_argument('--max', type=float); ap.add_argument('--hook'); ap.add_argument('--no-captions', action='store_true')
ap.add_argument('--no-music', action='store_true'); ap.add_argument('--map', dest='map', action='store_true', default=None); ap.add_argument('--no-map', dest='map', action='store_false')
ap.add_argument('--offer', dest='offer', action='store_true', default=None); ap.add_argument('--no-offer', dest='offer', action='store_false')
ap.add_argument('--fix'); ap.add_argument('--text', help='corrected transcript: one line per raw_transcript.srt entry'); ap.add_argument('--before'); ap.add_argument('--after'); ap.add_argument('--drop', default='', help='comma list of line numbers to drop')
A = ap.parse_args()
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = '/mnt/project-files/MISWAK_DENTAL_VIDEO'
PRE = json.load(open(f'{HERE}/../presets.json'))[A.preset]; CAT = json.load(open(f'{ROOT}/20_footage_library/catalog.json'))
W = f'/home/user/jobs/{A.job}'; P = f'{ROOT}/22_jobs/{A.job}'
MAX = A.max if A.max is not None else PRE['max']
END_LEN = 3.0
vis, sfx = [], []

def write(plan, review):
    os.makedirs(f'{P}/02_plan', exist_ok=True); os.makedirs(W, exist_ok=True)
    for d in (W, f'{P}/02_plan'):
        json.dump(plan, open(f'{d}/plan.json', 'w'), ensure_ascii=False, indent=1)
    open(f'{P}/02_plan/PLAN_REVIEW.md', 'w').write(review); print(review)

# ---------------- music-led formats (no voice): A reveal, C POV, D wait-for-reveal
if PRE.get('voice') is False:
    before = A.before or 'lib/photos/case2_before_hd.jpg'; after = A.after or 'lib/photos/case2_after_hd.jpg'
    t = 0.0
    def add(v): vis.append(v)
    if PRE['structure'] == 'A':
        add({'t': 'photo', 'a': 0, 'b': 1.6, 'src': before, 'z0': 1.0, 'z1': 1.12}); add({'t': 'hook', 'a': 0.1, 'b': 1.6, 'text': A.hook or 'হাসি বদলে যাবে?'})
        add({'t': 'broll', 'a': 1.6, 'b': 3.2, 'clip': 'lib/clips/P03.mp4', 'z0': 1.15, 'z1': 1.3}); add({'t': 'headline', 'a': 1.7, 'b': 3.1, 'text': 'সমস্যা: দাঁতের ফাঁক', 'bg': '#D30308', 'color': '#fff', 'top': 1250})
        t = 3.2
        for c, d, r in [('P01', 1.0, 1.3), ('P04', 1.1, 1.6), ('P05', 0.6, 1), ('P06', 1.3, 2), ('P07', 1.1, 1.6), ('P08', 1.3, 2.5), ('P09', 1.2, 1.6)]:
            add({'t': 'broll', 'a': round(t, 2), 'b': round(t + d, 2), 'clip': f'lib/clips/{c}.mp4', 'rate': r, 'z0': 1.08, 'z1': 1.16}); sfx.append([t, 'whoosh_1491', 0.18]); t += d
        add({'t': 'flash', 'a': round(t, 2)}); sfx.append([t, 'pop_2358', 0.35])
        add({'t': 'ba', 'a': round(t, 2), 'b': round(t + 4.5, 2), 'before': before, 'after': after, 'toggles': 4}); t += 4.5
        add({'t': 'split', 'a': round(t, 2), 'b': round(t + 2.5, 2), 'top': after, 'bottom': before}); t += 2.5
    elif PRE['structure'] == 'C':
        add({'t': 'broll', 'a': 0, 'b': 1.5, 'clip': 'lib/clips/P03.mp4', 'z0': 1.2, 'z1': 1.3}); add({'t': 'headline', 'a': 0.1, 'b': 1.5, 'text': A.hook or 'POV: ফাঁকা দাঁত বন্ধ হচ্ছে', 'top': 280})
        t = 1.5
        for c, d, r in [('P01', 0.6, 2), ('P02', 0.5, 1.4), ('P04', 0.7, 2.5), ('P05', 0.45, 1.2), ('P06', 0.8, 3.5), ('P07', 0.7, 2.6), ('P08', 0.9, 4.5), ('P09', 0.8, 3), ('P10', 0.6, 2)]:
            add({'t': 'broll', 'a': round(t, 2), 'b': round(t + d, 2), 'clip': f'lib/clips/{c}.mp4', 'rate': r, 'z0': 1.12, 'z1': 1.18}); sfx.append([t, 'pop_2354', 0.2]); t += d
        t += 0.0; add({'t': 'broll', 'a': round(t, 2), 'b': round(t + 2.5, 2), 'clip': 'lib/clips/P09.mp4', 'rate': 0.8, 'z0': 1.1, 'z1': 1.2}); add({'t': 'headline', 'a': round(t + 0.2, 2), 'b': round(t + 2.4, 2), 'text': 'আগে → এখন', 'top': 300}); t += 2.5
        add({'t': 'flash', 'a': round(t, 2)}); add({'t': 'ba', 'a': round(t, 2), 'b': round(t + 3, 2), 'before': before, 'after': after, 'toggles': 3}); t += 3
    else:  # D wait for the reveal
        add({'t': 'photo', 'a': 0, 'b': 2.2, 'src': before, 'z0': 1.0, 'z1': 1.1}); add({'t': 'hook', 'a': 0.1, 'b': 2.2, 'text': A.hook or 'শেষটা দেখুন!'})
        t = 2.2
        for c, d, r in [('P03', 1.2, 1), ('P01', 0.9, 1.5), ('P04', 0.9, 2), ('P05', 0.6, 1), ('P06', 1.1, 3), ('P07', 1.0, 2), ('P08', 1.2, 3.5), ('P09', 1.2, 2.5), ('P10', 0.9, 1.2)]:
            add({'t': 'broll', 'a': round(t, 2), 'b': round(t + d, 2), 'clip': f'lib/clips/{c}.mp4', 'rate': r, 'z0': 1.1, 'z1': 1.18}); t += d
        add({'t': 'progress', 'a': 0, 'b': round(t, 2), 'text': 'শেষটা দেখুন'}); add({'t': 'flash', 'a': round(t, 2)}); sfx.append([t, 'pop_2358', 0.35])
        add({'t': 'split', 'a': round(t, 2), 'b': round(t + 4, 2), 'top': after, 'bottom': before}); t += 4
    end = round(t, 2); total = round(end + END_LEN, 2)
    plan = {'total': total, 'source': None, 'voice': None, 'segs': [], 'visuals': vis, 'end': end, 'captions': [], 'showCaptions': False,
            'music': None if A.no_music else {'src': PRE['music'], 'gap': 0.5}, 'sfx': sfx}
    write(plan, f"# Plan {A.job} ({PRE['bn']}, structure {PRE['structure']})\n\nTotal {total}s, end card at {end}s. Before {before} / after {after}.\n")
    sys.exit()

# ---------------- voice-led formats
S = json.load(open(f'{W}/words.json'))
fix = json.load(open(A.fix)) if A.fix else {}
CT = [l.strip() for l in open(A.text) if l.strip()] if A.text else None
if CT and len(CT) != len(S): sys.exit(f'--text has {len(CT)} lines but the transcript has {len(S)} entries')
words = []
for k, s in enumerate(S):
    ws = s['words']
    if CT:  # put the corrected words on Whisper's timing: same count -> 1:1, else by relative character position
        cw = CT[k].split()
        if len(cw) == len(ws):
            words += [{'w': c, 'a': x[0], 'b': x[1], 'p': 1} for c, x in zip(cw, ws)]; continue
        L = [len(x[2]) + 1 for x in ws]; tot = sum(L); acc = [sum(L[:i]) / tot for i in range(len(L) + 1)]
        def tm(r):
            for i in range(len(ws)):
                if r <= acc[i + 1] + 1e-9:
                    f0 = (r - acc[i]) / max(1e-6, acc[i + 1] - acc[i]); return ws[i][0] + f0 * (ws[i][1] - ws[i][0])
            return ws[-1][1]
        C = [len(c) + 1 for c in cw]; ct = sum(C); pos = 0
        for c, n in zip(cw, C):
            words.append({'w': c, 'a': round(tm(pos / ct), 3), 'b': round(tm((pos + n - 1) / ct), 3), 'p': 1}); pos += n
        continue
    for a, b, w, p in ws:
        words.append({'w': fix.get(w, w), 'a': a, 'b': b, 'p': p})
# sentences (selection units): split on । ? ! or a pause > 0.45 s; captions: each sentence in chunks of <= 5 words
lines, cur = [], []
for i, w in enumerate(words):
    cur.append(w)
    gap = words[i + 1]['a'] - w['b'] if i + 1 < len(words) else 9
    if re.search(r'[।?!]$', w['w']) or gap > 0.45 or len(cur) >= 14:
        lines.append(cur); cur = []
if cur: lines.append(cur)
for n in [int(x) for x in A.drop.split(',') if x]: lines[n - 1] = None
lines = [l for l in lines if l]
def chunks(l):
    n = max(1, -(-len(l) // 5)); k = -(-len(l) // n); return [l[i:i + k] for i in range(0, len(l), k)]
txt = lambda l: ' '.join(w['w'] for w in l)
K_HOOK = ['?', 'সমস্যা', 'লজ্জা', 'চিন্তিত', 'জানেন', 'আঁকাবাঁকা', 'ফাঁকা', 'কষ্ট']
K_OFFER = ['ফ্রি', 'বিনামূল্যে', 'বিনা মূল্যে', 'ফি নেই']
K_LOC = ['সীতাকুণ্ড', 'বার আউলিয়া', 'বারআউলিয়া', 'মিসওয়াক']
K_CTA = ['কল', 'যোগাযোগ', 'চলে আসুন', 'বুকিং', 'নাম্বার']
K_INTRO = ['আমি ডাক্তার', 'রোকেয়া', 'আমি ডা']
K_HL = K_HOOK[1:] + K_OFFER + K_LOC + ['এক ঘণ্টায়', 'সুন্দর', 'হাসি', 'আত্মবিশ্বাস', 'ব্রেস', 'অর্থোডন্টিক', 'সমাধান', 'কিস্তি']
has = lambda l, K: any(k in txt(l) for k in K)
def score(i, l):
    s = 1.0
    if i == 0: s += 2
    if has(l, K_HOOK): s += 2
    if has(l, K_OFFER): s += 3
    if has(l, K_LOC): s += 2.5
    if has(l, K_CTA): s += 2
    if has(l, K_INTRO): s += 2.5
    if 'আসসালামু' in txt(l) or 'ধন্যবাদ' in txt(l): s -= 3
    return s
# segments for a set of lines, pause-trimmed (gaps > pause shortened to `pause`)
pad = 0.06
def build(keep):
    segs = []
    for i in keep:
        l = lines[i]; s = max(0, l[0]['a'] - pad)
        for j, w in enumerate(l):
            nxt = l[j + 1]['a'] if j + 1 < len(l) else None
            if nxt is None or nxt - w['b'] > PRE['pause']:
                segs.append([s, w['b'] + pad]); s = (nxt - pad) if nxt else None
    out, o = [], 0.0
    for s, e in segs:
        if out and s - out[-1]['e'] < 0.02: out[-1]['e'] = e; continue
        out.append({'s': round(s, 3), 'e': round(e, 3), 'o': 0}); 
    for g in out: g['o'] = round(o, 3); o += round(g['e'] - g['s'], 3)
    return out, o
keep = list(range(len(lines)))
segs, T = build(keep)
while MAX and T + END_LEN > MAX and len(keep) > 2:
    worst = min(keep[1:], key=lambda i: (score(i, lines[i]), -i)); keep.remove(worst); segs, T = build(keep)
def O(t):
    for g in segs:
        if g['s'] - 0.001 <= t <= g['e'] + 0.001: return g['o'] + t - g['s']
    return None
caps = []
for i in keep:
    for ch in chunks(lines[i]):
        ws = [{'w': w['w'], 'a': round(O(w['a']) or 0, 3), 'b': round(O(w['b']) or 0, 3), 'hl': any(k in w['w'] for k in K_HL)} for w in ch]
        caps.append({'a': ws[0]['a'], 'b': ws[-1]['b'], 'words': ws, 'n': i + 1})
# punch-in jump cuts on the talking face (viral)
if PRE.get('punch'):
    for k, g in enumerate(segs): g['z'] = 1.0 if k % 2 == 0 else 1.14
# ---------------- B-roll by meaning: catalog keywords vs line text, own footage first, no repeats until needed
clips = CAT['clips']; used = {}
LOWW = {'চিকিৎসা', 'ডাক্তার', 'সমাধান', 'ট্রিটমেন্ট', 'চেম্বার', 'আধুনিক', 'সুন্দর', 'মিসওয়াক'}
def pick(text, avoid, question):
    best, bs = None, -9
    for c in clips:
        if c['id'].startswith('D'): continue            # doctor face clips are not B-roll
        sc = sum(0.7 if k in LOWW else 2 for k in c['kw'] if k in text) + (0.6 if c['licence'] == 'own' else 0) - 1.6 * used.get(c['id'], 0)
        if question and 'problem' in c['use']: sc += 1.2
        if c.get('note', '').startswith('low'): sc -= 0.4
        if c['id'] in avoid: sc -= 5
        if sc > bs: best, bs = c, sc
    return best, bs
GENERIC = {'smile': ['S05', 'S06', 'S04'], 'clinic': ['C01', 'C02'], 'care': ['S09', 'E01', 'S07']}
want_map = A.map if A.map is not None else True; want_offer = A.offer if A.offer is not None else True
review = [f"# Plan {A.job} ({PRE['bn']})\n", f"Lines kept {len(keep)}/{len(lines)}, talk {T:.1f}s + end card {END_LEN}s = {T+END_LEN:.1f}s (max {MAX or 'none'})\n",
          '| # | out time | text | visual |', '|---|---|---|---|']
face_sent = {keep[0]} | {i for i in keep if has(lines[i], K_INTRO)}
face_lines = {k for k, c in enumerate(caps) if c['n'] - 1 in face_sent}
last = []
for k, c in enumerate(caps):
    text = ' '.join(w['w'] for w in c['words']); full = txt(lines[c['n'] - 1]); a, b = c['a'], c['b'] + 0.12; desc = 'doctor face'
    sent_caps = [x for x in caps if x['n'] == c['n']]; sb = sent_caps[-1]['b'] + 0.12
    if (want_map and has(lines[c['n'] - 1], ['সীতাকুণ্ড'])) or (want_offer and has(lines[c['n'] - 1], K_OFFER)):
        if c is not sent_caps[0]:  # one map/offer card per sentence, spanning all its caption chunks
            review.append(f"| {c['n']} | {a:.2f}-{b:.2f} | {text} | (same card) |"); continue
        a, b = sent_caps[0]['a'], sb
    if want_map and has(lines[c['n'] - 1], ['সীতাকুণ্ড']):
        vis.append({'t': 'map', 'a': round(a, 2), 'b': round(max(b, a + 2.8), 2)}); desc = 'MAP pin Sitakunda'
    elif want_offer and has(lines[c['n'] - 1], K_OFFER):
        vis.append({'t': 'offer', 'a': round(a, 2), 'b': round(max(b, a + 2.6), 2)}); desc = 'FREE stamp + footnote'
    elif k in face_lines or (PRE['faceLines'] == 'alternate' and keep.index(c['n'] - 1) % 2 == 0):
        pass
    else:
        t = a; parts = []
        while t < b - 0.3:
            e = min(b, t + PRE['chunk']); 
            if b - e < 0.6: e = b
            cl, sc = pick(full, last, '?' in full)
            if sc < 1.2:  # nothing matches the meaning -> calm generic by position
                pool = GENERIC['clinic'] if has(lines[c['n'] - 1], K_CTA + K_LOC) else GENERIC['smile'] if k > len(caps) / 2 else GENERIC['care']
                cid = min(pool, key=lambda x: used.get(x, 0)); cl = next(x for x in clips if x['id'] == cid)
            used[cl['id']] = used.get(cl['id'], 0) + 1; last = [cl['id']]
            vis.append({'t': 'broll', 'a': round(t, 2), 'b': round(e, 2), 'clip': f"lib/clips/{cl['id']}.mp4", 'from': round(0.3 * (used[cl['id']] - 1), 2)})
            if PRE['sfx'] == 'punchy' or (PRE['sfx'] == 'light' and not parts): sfx.append([round(t, 2), 'whoosh_1491', 0.14])
            parts.append(f"{cl['id']} ({cl['subject'][:38]})"); t = e
        desc = 'B-roll ' + ' + '.join(parts)
    review.append(f"| {c['n']} | {a:.2f}-{b:.2f} | {text} | {desc} |")
if PRE.get('hook') and caps:
    h = A.hook or (txt(lines[keep[0]]) if has(lines[keep[0]], K_HOOK) and len(txt(lines[keep[0]])) < 34 else None)
    if h: vis.append({'t': 'hook', 'a': 0.0, 'b': round(min(2.2, caps[0]['b'] + 0.3), 2), 'text': h}); review.insert(2, f'Hook text: {h}\n')
for c in caps: c.pop('n')
end = round(T + 0.15, 2); total = round(end + END_LEN, 2)
plan = {'total': total, 'layout': PRE.get('layout', 'full'), 'source': 'job/source.mp4', 'voice': 'job/voice.wav', 'segs': segs,
        'captions': caps, 'showCaptions': not A.no_captions, 'visuals': vis, 'end': end,
        'music': None if A.no_music else {'src': PRE['music'], 'bed': 0.05, 'gap': 0.18}, 'sfx': sfx}
dropped = [f"- {i+1}: {txt(l)}" for i, l in enumerate(lines) if i not in keep]
review.append('\nDropped lines (to fit the length):\n' + ('\n'.join(dropped) or '- none'))
write(plan, '\n'.join(review) + '\n')
