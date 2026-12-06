import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Img, Sequence, staticFile, useCurrentFrame, interpolate, Easing} from 'remotion';
import {geoMercator, geoPath} from 'd3-geo';
import geo from './geo.json';
import linesJson from './lines.json';
import {C, BN, EN, f, clamp, ramp, pop, PhoneIcon, WaIcon, PinIcon, Check} from './common';

export const FPS = 30;
export type Seg = [number, number];
export type TL = {s: number; e: number; oF: number; dF: number}[];
export type Line = {n: number; start: number; end: number; text: string};
export const LINES = linesJson as Line[];
export const bn = (n: number | string) => String(n).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);

// ---- timeline: cut list of SOURCE times -> output frames (voice + doctor video share it => always in sync)
export const mk = (segs: Seg[], lead = 0): TL => {
  let o = Math.round(lead * FPS);
  return segs.map(([s, e]) => {const d = Math.round((e - s) * FPS); const r = {s, e, oF: o, dF: d}; o += d; return r;});
};
export const tlEnd = (tl: TL) => (tl[tl.length - 1].oF + tl[tl.length - 1].dF) / FPS;
export const T = (tl: TL, src: number) => {
  for (const g of tl) if (src >= g.s - 0.02 && src <= g.e + 0.02) return g.oF / FPS + (Math.min(Math.max(src, g.s), g.e) - g.s);
  return -100;
};
// map a scene boundary: inside a kept part -> its output time; a cut time -> the nearest kept part in SOURCE order
// (start: next part's start, end: previous part's end), so a fully-cut scene gets zero length
export const O = (tl: TL, src: number, isEnd = false) => {
  const inside = tl.filter((g) => (isEnd ? src > g.s + 0.01 && src <= g.e + 0.02 : src >= g.s - 0.02 && src < g.e - 0.01));
  if (inside.length) {const g = inside[0]; return g.oF / FPS + (Math.min(Math.max(src, g.s), g.e) - g.s);}
  if (isEnd) {const prev = tl.filter((g) => g.e <= src).sort((x, y) => y.e - x.e)[0]; return prev ? (prev.oF + prev.dF) / FPS : 0;}
  const next = tl.filter((g) => g.s >= src).sort((x, y) => x.s - y.s)[0]; return next ? next.oF / FPS : tlEnd(tl);
};
export const Voice: React.FC<{tl: TL; gain?: number}> = ({tl, gain = 1}) => (<>{tl.map((g, i) => (
  <Sequence key={i} from={g.oF} durationInFrames={g.dF} layout="none">
    <Audio src={staticFile('audio/voice.wav')} startFrom={Math.round(g.s * FPS)} volume={(fr) => gain * Math.min(1, (fr + 1) / 3, (g.dF - fr) / 3)} />
  </Sequence>))}</>);

// doctor (top crop of her own video, captions-free area), same cut list as the voice
export const DocVideo: React.FC<{tl: TL; style?: React.CSSProperties}> = ({tl, style}) => (<>{tl.map((g, i) => (
  <Sequence key={i} from={g.oF} durationInFrames={g.dF} layout="none">
    <OffthreadVideo src={staticFile('doc_top.mp4')} startFrom={Math.round(g.s * FPS)} muted style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', ...style}} />
  </Sequence>))}</>);

export const visible = (t: number, wins: [number, number][]) => wins.some(([a, b]) => t >= a && t < b);
export const DocCard: React.FC<{tl: TL; wins: [number, number][]; top?: number; w?: number; h?: number; ring?: string; label?: React.ReactNode}> = ({tl, wins, top = 190, w = 1000, h = 704, ring = '#fff', label}) => {
  const fr = useCurrentFrame(); const t = fr / FPS;
  const cur = wins.find(([a, b]) => t >= a && t < b);
  if (!cur) return null;
  const o = Math.min(ramp(fr, cur[0], 0.25), 1 - ramp(fr, cur[1] - 0.2, 0.2));
  const s = 0.94 + 0.06 * ramp(fr, cur[0], 0.35);
  return (
    <div style={{position: 'absolute', top, left: (1080 - w) / 2, width: w, height: h, borderRadius: 40, overflow: 'hidden', opacity: o, transform: `scale(${s})`, boxShadow: `0 0 0 8px ${ring}, 0 24px 60px rgba(0,0,0,0.35)`}}>
      <DocVideo tl={tl} style={{transform: `scale(${1.02 + 0.03 * interpolate(fr, [f(cur[0]), f(cur[1])], [0, 1], clamp)})`, transformOrigin: '50% 35%'}} />
      {label}
    </div>
  );
};

// ---- persistent brand bar: logo always + phone always
export const TopBar: React.FC<{dark?: boolean; until?: number}> = ({until = 999}) => {
  const fr = useCurrentFrame(); if (fr / FPS >= until) return null;
  const o = ramp(fr, 0, 0.3);
  return (
    <div style={{position: 'absolute', top: 58, left: 28, right: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: o}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(255,255,255,0.97)', borderRadius: 50, padding: '6px 22px 6px 8px', boxShadow: '0 4px 18px rgba(0,0,0,0.25)'}}>
        <Img src={staticFile('logo_mark.png')} style={{height: 58}} />
        <span style={{fontFamily: EN, fontWeight: 700, fontSize: 27, color: C.red}}>MISWAK</span>
        <span style={{fontFamily: EN, fontWeight: 600, fontSize: 27, color: C.blue}}>Dental Surgery</span>
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 8, background: C.red, borderRadius: 50, padding: '12px 22px', boxShadow: '0 4px 18px rgba(211,3,8,0.4)'}}>
        <PhoneIcon size={30} />
        <span style={{fontFamily: EN, fontWeight: 700, fontSize: 29, color: '#fff'}}>01886-550-770</span>
      </div>
    </div>
  );
};

// ---- subtitles: line timing from the verified SRT, word highlight spread over the line
export const Subs: React.FC<{tl: TL; top?: number; hl?: string[]; skip?: number[]; size?: number; light?: boolean}> = ({tl, top = 1440, hl = [], skip = [], size = 54, light}) => {
  const fr = useCurrentFrame(); const t = fr / FPS;
  const items = LINES.filter((l) => !skip.includes(l.n)).map((l) => ({l, a: T(tl, l.start), b: T(tl, l.end)})).filter((x) => x.a >= 0 && x.b >= 0 && x.b > x.a);
  const cur = items.find((x) => t >= x.a - 0.05 && t < x.b + 0.15);
  if (!cur) return null;
  const words = cur.l.text.split(' ');
  const tot = words.reduce((s, w) => s + w.length + 2, 0); let acc = 0;
  const times = words.map((w) => {const s = cur.a + (cur.b - cur.a) * (acc / tot); acc += w.length + 2; return s;});
  const o = interpolate(t, [cur.a - 0.05, cur.a + 0.08], [0, 1], clamp);
  return (
    <div style={{position: 'absolute', left: 48, right: 48, top, display: 'flex', justifyContent: 'center', opacity: o}}>
      <div style={{background: light ? 'rgba(255,255,255,0.95)' : 'rgba(6,22,52,0.82)', borderRadius: 26, padding: '10px 28px 16px', textAlign: 'center', maxWidth: 984, boxShadow: '0 10px 30px rgba(0,0,0,0.3)'}}>
        {words.map((w, i) => {const said = t >= times[i] - 0.03; const key = hl.some((h) => w.includes(h));
          const col = light ? (key ? C.red : C.navy) : (key ? C.yellow : '#fff');
          return <span key={i} style={{fontFamily: BN, fontWeight: 700, fontSize: size, lineHeight: 1.38, color: col, opacity: said ? 1 : 0.38, display: 'inline-block', transform: `translateY(${said ? 0 : 4}px)`, marginRight: 13}}>{w}</span>;})}
      </div>
    </div>
  );
};

// ---- backgrounds
export const NavyBG: React.FC<{tint?: string}> = ({tint = C.blue}) => {
  const fr = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `linear-gradient(170deg, #071B3E 0%, ${C.deep} 45%, ${tint} 100%)`}}>
      {[0, 1, 2, 3, 4].map((i) => {const x = 120 + i * 210 + Math.sin(fr / 60 + i) * 40; const y = 300 + ((i * 377 + fr * (0.6 + i * 0.15)) % 1500);
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: 180 + i * 30, height: 180 + i * 30, borderRadius: '50%', background: i % 2 ? 'rgba(90,184,255,0.10)' : 'rgba(255,255,255,0.06)', filter: 'blur(6px)'}} />;})}
    </AbsoluteFill>
  );
};
export const LightBG: React.FC = () => {
  const fr = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #FFFFFF 0%, #EEF3FB 60%, #DCE7F7 100%)'}}>
      {[0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', left: 80 + i * 260 + Math.sin(fr / 50 + i) * 30, top: 400 + ((i * 431 + fr * 0.8) % 1400), width: 200, height: 200, borderRadius: '50%', background: i % 2 ? 'rgba(25,79,162,0.07)' : 'rgba(211,3,8,0.05)'}} />)}
    </AbsoluteFill>
  );
};

// ---- generic animated pieces
export const Pop: React.FC<{a: number; b?: number; top: number; children: React.ReactNode; from?: 'up' | 'scale' | 'left' | 'right'; left?: number; right?: number}> = ({a, b = 999, top, children, from = 'scale', left = 40, right = 40}) => {
  const fr = useCurrentFrame(); const t = fr / FPS;
  if (t < a || t >= b) return null;
  const p = from === 'scale' ? pop(fr, a, 0.35) : ramp(fr, a, 0.4);
  const out = 1 - ramp(fr, b - 0.18, 0.18);
  const tr = from === 'scale' ? `scale(${0.55 + 0.45 * p})` : from === 'up' ? `translateY(${(1 - p) * 60}px)` : `translateX(${(1 - p) * (from === 'left' ? -200 : 200)}px)`;
  return <div style={{position: 'absolute', top, left, right, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(p * 1.4, 1) * out, transform: tr}}>{children}</div>;
};
export const Pill: React.FC<{children: React.ReactNode; bg?: string; color?: string; size?: number; rot?: number}> = ({children, bg = C.yellow, color = C.deep, size = 80, rot = 0}) => (
  <div style={{fontFamily: BN, fontWeight: 700, fontSize: size, color, background: bg, borderRadius: size * 0.36, padding: `0 ${size * 0.45}px ${size * 0.18}px`, lineHeight: 1.35, transform: `rotate(${rot}deg)`, boxShadow: '0 14px 40px rgba(0,0,0,0.28)', whiteSpace: 'nowrap'}}>{children}</div>
);
export const Big: React.FC<{children: React.ReactNode; size?: number; color?: string; shadow?: boolean}> = ({children, size = 96, color = '#fff', shadow = true}) => (
  <div style={{fontFamily: BN, fontWeight: 700, fontSize: size, color, lineHeight: 1.25, textAlign: 'center', textShadow: shadow ? '0 6px 24px rgba(0,0,0,0.45)' : undefined}}>{children}</div>
);
export const Card: React.FC<{children: React.ReactNode; w?: number; pad?: string; bg?: string}> = ({children, w, pad = '26px 40px 32px', bg = 'rgba(255,255,255,0.97)'}) => (
  <div style={{width: w, background: bg, borderRadius: 34, padding: pad, boxShadow: '0 18px 50px rgba(0,0,0,0.28)', textAlign: 'center'}}>{children}</div>
);
export const Flash: React.FC<{at: number[]; color?: string}> = ({at, color = '#fff'}) => {
  const fr = useCurrentFrame();
  const o = Math.max(0, ...at.map((a) => interpolate(fr, [f(a) - 1, f(a), f(a) + 5], [0, 0.5, 0], clamp)));
  return o > 0 ? <AbsoluteFill style={{background: color, opacity: o}} /> : null;
};
export const Burst: React.FC<{a: number; x: number; y: number; n?: number; r?: number}> = ({a, x, y, n = 18, r = 360}) => {
  const fr = useCurrentFrame(); const p = interpolate(fr, [f(a), f(a + 0.8)], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  if (p <= 0 || p >= 1) return null;
  return (<>{[...Array(n)].map((_, i) => {const ang = (i / n) * Math.PI * 2 + i * 0.3; const d = r * p * (0.65 + 0.35 * ((i * 7) % 5) / 5);
    return <div key={i} style={{position: 'absolute', left: x + Math.cos(ang) * d - 9, top: y + Math.sin(ang) * d - 9, width: 18, height: 18, borderRadius: i % 2 ? 9 : 3, background: [C.red, C.yellow, '#fff', '#5AB8FF'][i % 4], opacity: 1 - p, transform: `rotate(${i * 40 + p * 200}deg)`}} />;})}</>);
};

// ---- icons (original SVG)
export const IconWorry: React.FC<{s: number}> = ({s}) => (<svg width={s} height={s} viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="#FFD23F" /><circle cx="22" cy="28" r="4" fill="#3B2A00" /><circle cx="42" cy="28" r="4" fill="#3B2A00" /><path d="M14 19 L26 22 M50 19 L38 22" stroke="#3B2A00" strokeWidth="3" strokeLinecap="round" /><path d="M20 47 Q32 37 44 47" stroke="#3B2A00" strokeWidth="4" fill="none" strokeLinecap="round" /><path d="M50 36 q4 8 0 10 q-4 -2 0 -10z" fill="#5AB8FF" /></svg>);
export const IconTaka: React.FC<{s: number}> = ({s}) => (<svg width={s} height={s} viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="#F4B400" stroke="#C98A00" strokeWidth="4" /><text x="32" y="45" textAnchor="middle" fontSize="38" fontWeight="700" fill="#7A4E00" fontFamily="Hind Siliguri">৳</text></svg>);
export const IconClock: React.FC<{s: number; t?: number}> = ({s, t = 0}) => (<svg width={s} height={s} viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="#fff" stroke={C.blue} strokeWidth="5" /><line x1="32" y1="32" x2={32 + 15 * Math.sin(t)} y2={32 - 15 * Math.cos(t)} stroke={C.navy} strokeWidth="4" strokeLinecap="round" /><line x1="32" y1="32" x2={32 + 10 * Math.sin(t / 12)} y2={32 - 10 * Math.cos(t / 12)} stroke={C.red} strokeWidth="5" strokeLinecap="round" /><circle cx="32" cy="32" r="3" fill={C.navy} /></svg>);
export const IconTooth: React.FC<{s: number; color?: string}> = ({s, color = '#fff'}) => (<svg width={s} height={s} viewBox="0 0 64 64"><path d="M32 10c-6-4-16-4-20 3-4 8 0 16 3 24 2 6 2 17 7 17 4 0 4-12 10-12s6 12 10 12c5 0 5-11 7-17 3-8 7-16 3-24-4-7-14-7-20-3z" fill={color} stroke={C.blue} strokeWidth="3" /></svg>);

// ---- crowded-teeth photo (Pexels 12474261, mouth only) with markers
export const TeethPhoto: React.FC<{a: number; b: number; marks?: boolean}> = ({a, b, marks = true}) => {
  const fr = useCurrentFrame(); const t = fr / FPS; if (t < a || t >= b) return null;
  const z = interpolate(fr, [f(a), f(b)], [1.05, 1.18], clamp);
  return (
    <AbsoluteFill>
      <Img src={staticFile('crowded.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(7,27,62,0.55) 0%, rgba(7,27,62,0.05) 30%, rgba(7,27,62,0.05) 60%, rgba(7,27,62,0.75) 100%)'}} />
      {marks && [[430, 930, a + 0.3], [640, 960, a + 0.6], [540, 1050, a + 0.9]].map(([x, y, ta], i) => {const p = pop(fr, ta as number, 0.3); return <div key={i} style={{position: 'absolute', left: (x as number) - 70, top: (y as number) - 70, width: 140, height: 140, borderRadius: '50%', border: `7px solid ${C.red}`, opacity: p, transform: `scale(${0.4 + 0.6 * p})`, boxShadow: '0 0 0 4px rgba(255,255,255,0.6)'}} />;})}
    </AbsoluteFill>
  );
};

export const BRoll: React.FC<{src: string; a: number; b: number; from?: number; z0?: number; z1?: number; dim?: number}> = ({src, a, b, from = 0, z0 = 1.04, z1 = 1.14, dim = 0.35}) => {
  const fr = useCurrentFrame(); const t = fr / FPS; if (t < a || t >= b) return null;
  const z = interpolate(fr, [f(a), f(b)], [z0, z1], clamp);
  return (
    <Sequence from={f(a)} layout="none">
      <AbsoluteFill style={{overflow: 'hidden', opacity: ramp(fr, a, 0.15)}}>
        <OffthreadVideo src={staticFile(src)} startFrom={f(from)} muted style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`}} />
        <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(7,27,62,${dim}) 0%, rgba(7,27,62,0) 30%, rgba(7,27,62,0) 55%, rgba(7,27,62,${dim + 0.35}) 100%)`}} />
      </AbsoluteFill>
    </Sequence>
  );
};

// ---- 12 months grid (her words: "১২ ধাপ বলতে এখানে ১২ মাস")
export const Months: React.FC<{a: number; fill: number; dur?: number; dark?: boolean}> = ({a, fill, dur = 2.2, dark = true}) => {
  const fr = useCurrentFrame();
  const n = interpolate(fr, [f(fill), f(fill + dur)], [0, 12], clamp);
  return (
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 200px)', gap: 22}}>
      {[...Array(12)].map((_, i) => {const on = n > i; const p = pop(fr, a + i * 0.04, 0.3); const flip = interpolate(n, [i, i + 0.6], [0, 1], clamp);
        return <div key={i} style={{height: 150, borderRadius: 26, background: on ? (i === 11 ? C.red : C.blue) : (dark ? 'rgba(255,255,255,0.12)' : '#E3EAF5'), border: `3px solid ${on ? 'transparent' : dark ? 'rgba(255,255,255,0.35)' : '#BFD0EA'}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${(0.5 + 0.5 * p) * (1 + 0.08 * Math.sin(flip * Math.PI))})`, opacity: p, boxShadow: on ? '0 10px 26px rgba(0,0,0,0.25)' : undefined}}>
          <div style={{fontFamily: BN, fontWeight: 700, fontSize: 62, color: on ? '#fff' : dark ? 'rgba(255,255,255,0.7)' : C.navy, lineHeight: 1}}>{bn(i + 1)}</div>
          <div style={{fontFamily: BN, fontWeight: 600, fontSize: 28, color: on ? 'rgba(255,255,255,0.9)' : dark ? 'rgba(255,255,255,0.5)' : C.grey}}>{on ? 'ধাপ ✓' : 'মাস'}</div>
        </div>;})}
    </div>
  );
};

// ---- steps (staircase) "ধাপে ধাপে খরচ"
export const Stairs: React.FC<{a: number; dark?: boolean}> = ({a, dark = true}) => {
  const fr = useCurrentFrame(); const k = 6;
  const bx = interpolate(fr, [f(a + 0.3), f(a + 2.6)], [0, k - 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const step = Math.floor(bx); const frac = bx - step; const hop = Math.sin(frac * Math.PI) * 50;
  return (
    <div style={{position: 'relative', width: 900, height: 470}}>
      {[...Array(k)].map((_, i) => {const p = pop(fr, a + i * 0.07, 0.3); return <div key={i} style={{position: 'absolute', left: i * 150, bottom: 0, width: 140, height: 70 + i * 66, borderRadius: '18px 18px 0 0', background: i <= bx + 0.01 ? `linear-gradient(180deg, ${C.yellow}, #F4B400)` : dark ? 'rgba(255,255,255,0.18)' : '#DCE6F5', transform: `scaleY(${p})`, transformOrigin: 'bottom'}} />;})}
      <div style={{position: 'absolute', left: bx * 150 + 30, bottom: 70 + bx * 66 + 6 + hop, opacity: ramp(fr, a + 0.2, 0.2)}}><IconTaka s={84} /></div>
    </div>
  );
};

// ---- Free-consultation stamp (confirmed offer) + disclaimer
export const FreeStamp: React.FC<{a: number; dark?: boolean}> = ({a, dark = true}) => {
  const fr = useCurrentFrame(); const s = interpolate(fr, [f(a), f(a) + 6], [2.2, 1], {...clamp, easing: Easing.out(Easing.cubic)}); const o = interpolate(fr, [f(a), f(a) + 3], [0, 1], clamp);
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: o}}>
      <div style={{transform: `scale(${s}) rotate(-6deg)`, border: `10px solid ${C.red}`, borderRadius: 30, padding: '4px 44px 16px', background: '#fff', boxShadow: '0 16px 46px rgba(0,0,0,0.3)'}}>
        <div style={{fontFamily: EN, fontWeight: 700, fontSize: 120, color: C.red, letterSpacing: 6, lineHeight: 1.1}}>FREE</div>
        <div style={{fontFamily: BN, fontWeight: 700, fontSize: 52, color: C.navy, textAlign: 'center', marginTop: -6}}>পরামর্শ ফি নেই</div>
      </div>
      <div style={{marginTop: 34, opacity: ramp(fr, a + 0.5, 0.3), fontFamily: BN, fontWeight: 600, fontSize: 34, color: dark ? '#fff' : C.navy, background: dark ? 'rgba(255,255,255,0.14)' : '#EEF2F8', borderLeft: `6px solid ${C.yellow}`, borderRadius: 14, padding: '6px 24px 10px', textAlign: 'center', lineHeight: 1.35}}>ফ্রি কনসালটেশন ও প্রাথমিক অ্যাসেসমেন্ট<br /><span style={{color: dark ? C.yellow : C.red}}>*অর্থোডন্টিক চিকিৎসা ফ্রি নয়</span></div>
    </div>
  );
};

// ---- Simple map with a dropping pin on Sitakunda (no space zoom; Rahad's request)
const SITA: [number, number] = [91.66, 22.62];
export const MapPin: React.FC<{a: number; b: number}> = ({a, b}) => {
  const fr = useCurrentFrame(); const t = fr / FPS; if (t < a || t >= b) return null;
  const W = 1080, H = 1920;
  const z = interpolate(fr, [f(a), f(a + 1.6)], [1, 1.9], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const base = geoMercator().fitExtent([[60, 330], [1020, 1560]], (geo as any).bgd);
  const [px, py] = base(SITA) as [number, number];
  const k = (z - 1) / 0.9; const t0 = base.translate();
  const P = [px + (540 - px) * k, py + (900 - py) * k];
  const proj = geoMercator().scale(base.scale() * z).translate([P[0] - z * (px - t0[0]), P[1] - z * (py - t0[1])]);
  const path = geoPath(proj);
  const [x, y] = proj(SITA) as [number, number];
  const drop = interpolate(fr, [f(a + 1.5), f(a + 1.95)], [-700, 0], {...clamp, easing: Easing.bounce});
  const pinO = interpolate(fr, [f(a + 1.5), f(a + 1.6)], [0, 1], clamp);
  const ring = ((fr - f(a + 1.95)) % 30) / 30;
  const lab = pop(fr, a + 2.05, 0.35);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #CFE6F7 0%, #A9D2EF 100%)', opacity: ramp(fr, a, 0.2)}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {(geo as any).near.features.map((ft: any, i: number) => <path key={i} d={path(ft) || ''} fill="#EEF0EA" stroke="#C9CFC4" strokeWidth={2} />)}
        {(geo as any).div.features.map((ft: any, i: number) => <path key={i} d={path(ft) || ''} fill={ft.properties.name === 'Chittagong' ? '#FFE9A8' : '#FFFFFF'} stroke="#9FB6D6" strokeWidth={2} />)}
        {(geo as any).bgd.features.map((ft: any, i: number) => <path key={i} d={path(ft) || ''} fill="none" stroke={C.blue} strokeWidth={5} />)}
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1650, textAlign: 'center', fontFamily: BN, fontWeight: 600, fontSize: 40, color: '#4C7FB5', opacity: 1 - ramp(fr, a + 0.9, 0.4)}}>বঙ্গোপসাগর</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', opacity: ramp(fr, a + 0.15, 0.3)}}>
        <span style={{fontFamily: BN, fontWeight: 700, fontSize: 64, color: C.navy, background: 'rgba(255,255,255,0.92)', borderRadius: 24, padding: '4px 30px 12px'}}>আমাদের ঠিকানা</span>
      </div>
      {ring > 0 && fr > f(a + 1.95) && <div style={{position: 'absolute', left: x - 90 * ring, top: y - 26 * ring, width: 180 * ring, height: 52 * ring, borderRadius: '50%', border: `5px solid ${C.red}`, opacity: 1 - ring}} />}
      <div style={{position: 'absolute', left: x - 60, top: y - 128 + drop, opacity: pinO, filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.35))'}}><PinIcon size={120} /></div>
      <div style={{position: 'absolute', left: Math.min(Math.max(x - 330, 40), 1080 - 700), top: y + 40, width: 660, opacity: lab, transform: `scale(${0.6 + 0.4 * lab})`, transformOrigin: '50% 0'}}>
        <div style={{background: '#fff', borderRadius: 28, padding: '16px 26px 20px', boxShadow: '0 16px 40px rgba(0,0,0,0.25)', textAlign: 'center', borderTop: `8px solid ${C.red}`}}>
          <div style={{fontFamily: BN, fontWeight: 700, fontSize: 58, color: C.navy}}>সীতাকুণ্ড, চট্টগ্রাম</div>
          <div style={{fontFamily: BN, fontWeight: 600, fontSize: 34, color: C.grey}}>কালাম সেন্টার, বার আউলিয়া</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---- End card: clinic name, number, address, website at the bottom. NO doctor name (rule).
export const EndCard: React.FC<{a: number}> = ({a}) => {
  const fr = useCurrentFrame(); if (fr < f(a)) return null;
  const r = (d: number) => ({opacity: ramp(fr, a + d, 0.4), transform: `translateY(${(1 - ramp(fr, a + d, 0.4)) * 30}px)`});
  const pulse = 1 + 0.035 * Math.sin((fr - f(a)) / 5);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #FFFFFF 0%, #F1F5FC 70%, #DFE8F7 100%)', opacity: ramp(fr, a, 0.2)}}>
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 22, background: `linear-gradient(90deg, ${C.blue} 0 70%, ${C.red} 70% 100%)`}} />
      <div style={{position: 'absolute', top: 200, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${0.6 + 0.4 * pop(fr, a + 0.05, 0.45)})`}}><Img src={staticFile('logo_full.png')} style={{width: 430}} /></div>
      <div style={{position: 'absolute', top: 680, width: '100%', textAlign: 'center', ...r(0.3)}}>
        <div style={{fontFamily: BN, fontWeight: 700, fontSize: 86, color: C.navy, lineHeight: 1.2}}>মিসওয়াক ডেন্টাল সার্জারি</div>
        <div style={{fontFamily: EN, fontWeight: 600, fontSize: 40, color: C.blue, letterSpacing: 1}}>Miswak Dental Surgery</div>
      </div>
      <div style={{position: 'absolute', top: 920, width: '100%', display: 'flex', justifyContent: 'center', ...r(0.5)}}>
        <div style={{display: 'inline-flex', alignItems: 'center', gap: 18, background: C.red, borderRadius: 90, padding: '18px 50px 22px', transform: `scale(${pulse})`, boxShadow: '0 16px 44px rgba(211,3,8,0.4)'}}>
          <PhoneIcon size={64} /><WaIcon size={60} /><span style={{fontFamily: EN, fontWeight: 700, fontSize: 80, color: '#fff', letterSpacing: 1}}>01886-550-770</span>
        </div>
      </div>
      <div style={{position: 'absolute', top: 1110, left: 70, right: 70, textAlign: 'center', ...r(0.7)}}>
        <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10}}><PinIcon size={56} /><span style={{fontFamily: BN, fontWeight: 700, fontSize: 46, color: C.navy}}>কালাম সেন্টার, বার আউলিয়া</span></div>
        <div style={{fontFamily: BN, fontWeight: 500, fontSize: 38, color: C.grey, lineHeight: 1.45, marginTop: 6}}>গুডলাইফ ডায়াগনস্টিক সেন্টার সংলগ্ন, পুলিশ ফাঁড়ি,<br />সীতাকুণ্ড, চট্টগ্রাম</div>
      </div>
      <div style={{position: 'absolute', top: 1420, width: '100%', textAlign: 'center', ...r(0.9)}}>
        <span style={{fontFamily: BN, fontWeight: 700, fontSize: 44, color: '#fff', background: C.blue, borderRadius: 50, padding: '8px 40px 14px'}}>অ্যাপয়েন্টমেন্টের জন্য কল করুন</span>
      </div>
      <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: 150, background: C.navy, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, ...r(1.1)}}>
        <svg width={44} height={44} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="none" stroke="#fff" strokeWidth="1.8" /><path d="M2 12h20M12 2c3 3 4.5 6.5 4.5 10S15 19 12 22M12 2C9 5 7.5 8.5 7.5 12S9 19 12 22" fill="none" stroke="#fff" strokeWidth="1.6" /></svg>
        <span style={{fontFamily: EN, fontWeight: 600, fontSize: 46, color: '#fff', letterSpacing: 1}}>www.miswakdentalsurgery.com</span>
      </div>
    </AbsoluteFill>
  );
};

// ---- audio helpers
export const Music: React.FC<{src: string; total: number; endAt: number; from?: number; bed?: number; peak?: number}> = ({src, total, endAt, from = 0, bed = 0.11, peak = 0.42}) => (
  <Audio src={staticFile('audio/' + src)} startFrom={f(from)} volume={(fr) => {const t = fr / FPS; const v = t < endAt - 0.3 ? bed : peak; return v * Math.min(1, fr / 12) * Math.min(1, (f(total) - fr) / 30);}} />
);
export const Sfx: React.FC<{list: [number, string, number?][]}> = ({list}) => (<>{list.map(([t, s, v], i) => (
  <Sequence key={i} from={Math.max(0, f(t) - 2)} durationInFrames={f(2)} layout="none"><Audio src={staticFile('audio/' + s + '.mp3')} volume={v ?? 0.35} /></Sequence>))}</>);

export {Check};
