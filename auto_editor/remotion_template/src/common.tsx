import React from 'react';
import {AbsoluteFill, OffthreadVideo, Img, Sequence, staticFile, useCurrentFrame, interpolate, Easing} from 'remotion';

export const FPS = 30;
// Miswak brand palette (from the clinic poster): blue #194FA2, navy, red accent
export const C = {blue: '#194FA2', sky: '#5AB8FF', navy: '#0A2550', deep: '#0B2A5B', bg: '#F4F6FA', white: '#FFFFFF', line: '#D8DFEA', red: '#D30308', yellow: '#FFD23F', grey: '#5B6B76'};
export const BN = "'Hind Siliguri','Noto Sans Bengali',sans-serif";
export const EN = "'Poppins',sans-serif";
export const f = (s: number) => Math.round(s * FPS);
export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ramp = (fr: number, a: number, d = 0.45) => interpolate(fr, [f(a), f(a + d)], [0, 1], {...clamp, easing: ease});
export const win = (fr: number, a: number, b: number, d = 0.3) => Math.min(ramp(fr, a, d), 1 - ramp(fr, b - d, d));
export const pop = (fr: number, a: number, d = 0.35) => interpolate(fr, [f(a), f(a + d)], [0, 1], {...clamp, easing: Easing.out(Easing.back(2.2))});
export const rise = (fr: number, a: number, px = 24, d = 0.45) => {const o = ramp(fr, a, d); return {opacity: o, transform: `translateY(${(1 - o) * px}px)`};};

export type Word = {w: string; s: number; e: number; hl: boolean};
export type Line = {n: number; start: number; end: number; words: Word[]};

// scene window with optional hard cut (fade frames)
export const Scene: React.FC<{a: number; b: number; fade?: number; drift?: number; children: React.ReactNode}> = ({a, b, fade = 4, drift = 0, children}) => {
  const fr = useCurrentFrame();
  if (fr < f(a) || fr >= f(b)) return null;
  const o = fade ? interpolate(fr, [f(a), f(a) + fade], [0, 1], clamp) : 1;
  const z = 1 + drift * interpolate(fr, [f(a), f(b)], [0, 1], clamp);
  return <AbsoluteFill style={{opacity: o, transform: drift ? `scale(${z})` : undefined}}>{children}</AbsoluteFill>;
};

// full-frame video starting at scene time a, with slow push-in
export const BVideo: React.FC<{src: string; a: number; b: number; from?: number; z0?: number; z1?: number; filter?: string; origin?: string}> = ({src, a, b, from = 0, z0 = 1.02, z1 = 1.1, filter, origin = '50% 50%'}) => {
  const fr = useCurrentFrame();
  const z = interpolate(fr, [f(a), f(b)], [z0, z1], clamp);
  return (
    <Sequence from={f(a)} layout="none">
      <AbsoluteFill style={{overflow: 'hidden'}}>
        <OffthreadVideo src={staticFile(src)} startFrom={f(from)} muted style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, transformOrigin: origin, filter}} />
      </AbsoluteFill>
    </Sequence>
  );
};

export const Tag: React.FC<{bn: string; en?: string; a: number; style?: React.CSSProperties; big?: boolean}> = ({bn, en, a, style, big}) => {
  const fr = useCurrentFrame(); const o = ramp(fr, a, 0.45);
  return (
    <div style={{position: 'absolute', opacity: o, transform: `translateY(${(1 - o) * 16}px)`, ...style}}>
      <div style={{background: 'rgba(255,255,255,0.95)', borderRadius: 20, padding: big ? '12px 30px 16px' : '8px 22px 12px', boxShadow: '0 8px 24px rgba(10,37,80,0.18)', textAlign: 'center'}}>
        <div style={{fontFamily: BN, fontWeight: 700, fontSize: big ? 54 : 40, color: C.navy, lineHeight: 1.25, whiteSpace: 'nowrap'}}>{bn}</div>
        {en && <div style={{fontFamily: EN, fontWeight: 500, fontSize: big ? 26 : 22, color: C.blue, letterSpacing: 0.5}}>{en}</div>}
      </div>
    </div>
  );
};

export const BrandPill: React.FC<{a?: number; dark?: boolean; top?: number}> = ({a = 0.15, dark = true, top = 40}) => {
  const fr = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top, left: 32, opacity: ramp(fr, a)}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(255,255,255,0.95)', borderRadius: 40, padding: '6px 20px 6px 8px', boxShadow: dark ? '0 4px 16px rgba(0,0,0,0.25)' : '0 2px 10px rgba(10,37,80,0.12)'}}>
        <Img src={staticFile('logo_mark.png')} style={{height: 46}} />
        <span style={{fontFamily: EN, fontWeight: 700, fontSize: 25, color: C.red}}>MISWAK</span>
        <span style={{fontFamily: EN, fontWeight: 600, fontSize: 25, color: C.blue}}>Dental Surgery</span>
      </div>
    </div>
  );
};

export const PhoneIcon: React.FC<{size: number; color?: string}> = ({size, color = '#fff'}) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path fill={color} d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1z" /></svg>
);
// generic chat bubble with handset (not the WhatsApp trademark)
export const WaIcon: React.FC<{size: number; color?: string}> = ({size, color = '#fff'}) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path d="M12 2.6a9.3 9.3 0 0 0-8 14.1L2.8 21.4l4.8-1.2A9.3 9.3 0 1 0 12 2.6z" fill="none" stroke={color} strokeWidth={1.8} strokeLinejoin="round" /><path fill={color} d="M8.6 7.6c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .5.4l.7 1.7c.1.2 0 .4-.1.6l-.5.6c-.1.1-.2.3 0 .5.4.7 1 1.4 1.7 1.9.5.4 1 .6 1.3.8.2.1.4 0 .5-.1l.6-.8c.2-.2.3-.2.6-.1l1.6.8c.2.1.4.2.4.4 0 .5-.2 1.1-.6 1.4-.5.4-1.2.6-1.9.4-1.4-.4-2.6-1.1-3.7-2.1-1-1-1.8-2.1-2.2-3.4-.2-.8 0-1.6.4-2.2z" /></svg>
);
export const PinIcon: React.FC<{size: number; color?: string}> = ({size, color = C.red}) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path fill={color} d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.6A2.6 2.6 0 1 1 12 6.4a2.6 2.6 0 0 1 0 5.2z" /></svg>
);
export const Check: React.FC<{size: number; color: string; draw: number}> = ({size, color, draw}) => (
  <svg width={size} height={size} viewBox="0 0 50 50"><circle cx={25} cy={25} r={23} fill="none" stroke={color} strokeWidth={3} /><path d="M14 26 L22 34 L37 17" stroke={color} strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={40} strokeDashoffset={40 * (1 - draw)} /></svg>
);

export const PhonePill: React.FC<{scale?: number; size?: number}> = ({scale = 1, size = 74}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: 16, background: C.red, borderRadius: 80, padding: `${size * 0.22}px ${size * 0.62}px ${size * 0.28}px`, transform: `scale(${scale})`, boxShadow: '0 16px 44px rgba(211,3,8,0.4)'}}>
    <PhoneIcon size={size * 0.78} /><WaIcon size={size * 0.78} />
    <span style={{fontFamily: EN, fontWeight: 700, fontSize: size, color: C.white, letterSpacing: 1}}>01886-550-770</span>
  </div>
);

// the confirmed offer disclaimer
export const NotFree: React.FC<{dark?: boolean; size?: number}> = ({dark, size = 38}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: 12, background: dark ? 'rgba(255,255,255,0.12)' : '#EEF2F8', borderLeft: `6px solid ${dark ? C.yellow : C.navy}`, borderRadius: 14, padding: '8px 20px 12px'}}>
    <span style={{fontFamily: BN, fontWeight: 700, fontSize: size, color: dark ? C.white : C.navy}}>*অর্থোডন্টিক চিকিৎসা ফ্রি নয়</span>
  </div>
);

// subtitles in three looks
export const Subs: React.FC<{lines: Line[]; look: 'bold' | 'clean'; skip?: number[]; top?: number}> = ({lines, look, skip = [], top = 1500}) => {
  const fr = useCurrentFrame(); const t = fr / FPS;
  const line = lines.find((x) => !skip.includes(x.n) && t >= x.start - 0.05 && t < x.end + 0.12);
  if (!line) return null;
  const a = interpolate(t, [line.start - 0.05, line.start + 0.1], [0, 1], clamp);
  if (look === 'bold') {
    return (
      <div style={{position: 'absolute', left: 50, right: 50, top, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 16px', opacity: a}}>
        {line.words.map((w, i) => {const on = t >= w.s - 0.04 && t < w.e + 0.08; const said = t >= w.s - 0.04; const p = pop(fr, w.s - 0.06, 0.22);
          return <span key={i} style={{fontFamily: BN, fontWeight: 700, fontSize: 64, lineHeight: 1.35, color: on ? C.yellow : C.white, opacity: said ? 1 : 0.0, transform: `scale(${said ? 0.85 + 0.15 * p : 0.85})`, display: 'inline-block', WebkitTextStroke: '0px', textShadow: '0 0 2px #000, 0 4px 0 rgba(10,37,80,0.9), 0 6px 18px rgba(0,0,0,0.55)'}}>{w.w}</span>;})}
      </div>
    );
  }
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top, display: 'flex', justifyContent: 'center', opacity: a, transform: `translateY(${(1 - a) * 10}px)`}}>
      <div style={{background: 'rgba(255,255,255,0.94)', borderRadius: 26, padding: '12px 30px 18px', maxWidth: 960, textAlign: 'center', boxShadow: '0 10px 30px rgba(10,37,80,0.18)'}}>
        <span style={{fontFamily: BN, fontWeight: 600, fontSize: 50, lineHeight: 1.42}}>
          {line.words.map((w, i) => {const said = t >= w.s - 0.04; const key = w.hl && said;
            return <span key={i} style={{color: key ? C.blue : C.navy, opacity: said ? 1 : 0.4, fontWeight: key ? 700 : 600}}>{w.w}{i < line.words.length - 1 ? ' ' : ''}</span>;})}
        </span>
      </div>
    </div>
  );
};

// little sparkle burst
export const Burst: React.FC<{a: number; x: number; y: number; n?: number; color?: string; r?: number}> = ({a, x, y, n = 14, color = C.yellow, r = 260}) => {
  const fr = useCurrentFrame(); const p = interpolate(fr, [f(a), f(a + 0.7)], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  if (p <= 0 || p >= 1) return null;
  return (<>{[...Array(n)].map((_, i) => {const ang = (i / n) * Math.PI * 2 + i * 0.3; const d = r * p * (0.7 + 0.3 * ((i * 7) % 5) / 5);
    return <div key={i} style={{position: 'absolute', left: x + Math.cos(ang) * d - 8, top: y + Math.sin(ang) * d - 8, width: 16, height: 16, borderRadius: i % 2 ? 8 : 3, background: i % 3 === 0 ? C.red : i % 3 === 1 ? color : C.white, opacity: 1 - p, transform: `rotate(${i * 40 + p * 180}deg)`}} />;})}</>);
};

// white flash on hard cuts
export const Flash: React.FC<{at: number[]}> = ({at}) => {
  const fr = useCurrentFrame();
  const o = Math.max(0, ...at.map((a) => interpolate(fr, [f(a) - 1, f(a), f(a) + 5], [0, 0.45, 0], clamp)));
  return o > 0 ? <AbsoluteFill style={{background: '#fff', opacity: o}} /> : null;
};
