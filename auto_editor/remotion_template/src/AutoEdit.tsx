// Miswak auto-editor: ONE generic composition driven by plan.json (written by scripts/plan.py, reviewed by Claude).
// Every format (ad, viral reel, content, card layout, smile reveal, POV, wait-for-reveal) is just a different plan.
import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Img, Sequence, staticFile, useCurrentFrame, interpolate, Easing, CalculateMetadataFunction} from 'remotion';
import {C, BN, EN, f, clamp, ramp, pop, PhoneIcon} from './common';
import {TopBar, EndCard, MapPin, FreeStamp, NavyBG, LightBG} from './kit';
import {Teeth3D, TeethMode} from './Teeth3D';
import {fontCss} from './fonts.css';

const FPS = 30;
export type Seg = {s: number; e: number; o: number; z?: number};
export type W = {w: string; a: number; b: number; hl?: boolean};
export type Cap = {a: number; b: number; words: W[]};
export type Vis =
  | {t: 'broll'; a: number; b: number; clip: string; from?: number; rate?: number; z0?: number; z1?: number; label?: string}
  | {t: 'photo'; a: number; b: number; src: string; z0?: number; z1?: number; origin?: string; label?: string; dark?: boolean}
  | {t: 'ba'; a: number; b: number; before: string; after: string; toggles?: number; origin?: string; zoom?: number}
  | {t: 'split'; a: number; b: number; top: string; bottom: string}
  | {t: 'headline'; a: number; b: number; text: string; top?: number; size?: number; bg?: string; color?: string; rot?: number}
  | {t: 'hook'; a: number; b: number; text: string; sub?: string}
  | {t: 'offer'; a: number; b: number; dark?: boolean}
  | {t: 'map'; a: number; b: number}
  | {t: 'teeth3d'; a: number; b: number; mode: TeethMode; braces?: number; wire?: number; dark?: boolean}
  | {t: 'stopwatch'; a: number; b: number; minutes?: number}
  | {t: 'progress'; a: number; b: number; text?: string}
  | {t: 'flash'; a: number; b?: number}
  | {t: 'footnote'; a: number; b: number; text: string};
export type Plan = {
  total: number; layout?: 'full' | 'card'; source?: string | null; voice?: string | null; segs: Seg[];
  captions?: Cap[]; showCaptions?: boolean; visuals: Vis[]; end?: number | null; topbar?: boolean;
  music?: {src: string; from?: number; bed?: number; gap?: number} | null; sfx?: [number, string, number?][];
  cta?: string; bg?: 'light' | 'navy';
};

// ---------- base: the talking source, cut by segs (video + voice share one cut list => always in sync)
const Talk: React.FC<{p: Plan}> = ({p}) => !p.source ? null : (<>{p.segs.map((g, i) => {
  const d = Math.round((g.e - g.s) * FPS);
  return (
    <Sequence key={i} from={Math.round(g.o * FPS)} durationInFrames={d} layout="none">
      <AbsoluteFill style={{overflow: 'hidden'}}>
        <OffthreadVideo src={staticFile(p.source!)} startFrom={Math.round(g.s * FPS)} muted style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${g.z ?? 1})`, transformOrigin: '50% 30%'}} />
      </AbsoluteFill>
    </Sequence>);})}</>);
const Voice: React.FC<{p: Plan}> = ({p}) => !p.voice ? null : (<>{p.segs.map((g, i) => {
  const d = Math.round((g.e - g.s) * FPS);
  return (
    <Sequence key={i} from={Math.round(g.o * FPS)} durationInFrames={d} layout="none">
      <Audio src={staticFile(p.voice!)} startFrom={Math.round(g.s * FPS)} volume={(fr) => Math.min(1, (fr + 1) / 2, (d - fr) / 2)} />
    </Sequence>);})}</>);

// ---------- visual layers
const inWin = (fr: number, a: number, b: number) => fr >= f(a) && fr < f(b);
const BRoll: React.FC<{v: Extract<Vis, {t: 'broll'}>}> = ({v}) => {
  const fr = useCurrentFrame(); if (!inWin(fr, v.a, v.b)) return null;
  const z = interpolate(fr, [f(v.a), f(v.b)], [v.z0 ?? 1.04, v.z1 ?? 1.12], clamp);
  return (
    <Sequence from={f(v.a)} durationInFrames={f(v.b) - f(v.a)} layout="none">
      <AbsoluteFill style={{overflow: 'hidden'}}>
        <OffthreadVideo src={staticFile(v.clip)} startFrom={f(v.from ?? 0)} playbackRate={v.rate ?? 1} muted style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`}} />
        {v.label && <Label text={v.label} />}
      </AbsoluteFill>
    </Sequence>);
};
const Label: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', bottom: 330, right: 40, fontFamily: BN, fontWeight: 600, fontSize: 30, color: '#fff', background: 'rgba(6,22,52,0.6)', borderRadius: 14, padding: '4px 16px 8px'}}>{text}</div>
);
const Photo: React.FC<{v: Extract<Vis, {t: 'photo'}>}> = ({v}) => {
  const fr = useCurrentFrame(); if (!inWin(fr, v.a, v.b)) return null;
  const z = interpolate(fr, [f(v.a), f(v.b)], [v.z0 ?? 1.0, v.z1 ?? 1.08], {...clamp, easing: Easing.inOut(Easing.quad)});
  return (
    <AbsoluteFill style={{background: v.dark ? '#071B3E' : '#0B1020', overflow: 'hidden'}}>
      <Img src={staticFile(v.src)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(40px) brightness(0.55)', transform: 'scale(1.2)'}} />
      <Img src={staticFile(v.src)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', transform: `scale(${z})`, transformOrigin: v.origin ?? '50% 50%'}} />
      {v.label && <Label text={v.label} />}
    </AbsoluteFill>);
};
// before/after toggle on the beat, white flash at the first switch (R01/R04/R06/R08 technique, our own case photos only)
const BA: React.FC<{v: Extract<Vis, {t: 'ba'}>}> = ({v}) => {
  const fr = useCurrentFrame(); if (!inWin(fr, v.a, v.b)) return null;
  const n = (v.toggles ?? 4) + 1; const step = (v.b - v.a) / n; const k = Math.floor((fr / FPS - v.a) / step);
  const after = k % 2 === 1 || k >= n - 1; const z = v.zoom ?? 1.25;
  const flash = interpolate(fr % Math.round(step * FPS), [0, 1, 5], [0, 0.55, 0], clamp);
  return (
    <AbsoluteFill style={{background: '#0B1020', overflow: 'hidden'}}>
      <Img src={staticFile(after ? v.after : v.before)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, transformOrigin: v.origin ?? '50% 50%'}} />
      <div style={{position: 'absolute', top: 260, left: 0, right: 0, textAlign: 'center'}}>
        <span style={{fontFamily: BN, fontWeight: 700, fontSize: 72, color: after ? '#fff' : C.navy, background: after ? C.blue : '#fff', borderRadius: 26, padding: '2px 40px 12px', boxShadow: '0 10px 30px rgba(0,0,0,0.3)'}}>{after ? 'পরে' : 'আগে'}</span>
      </div>
      <AbsoluteFill style={{background: '#fff', opacity: k > 0 ? flash : 0}} />
    </AbsoluteFill>);
};
const Split: React.FC<{v: Extract<Vis, {t: 'split'}>}> = ({v}) => {
  const fr = useCurrentFrame(); if (!inWin(fr, v.a, v.b)) return null;
  const o = ramp(fr, v.a, 0.3);
  const half = (src: string, top: number, lab: string, after: boolean) => (
    <div style={{position: 'absolute', left: 0, right: 0, top, height: 956, overflow: 'hidden'}}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.05 + 0.05 * o})`}} />
      <span style={{position: 'absolute', left: 36, bottom: 30, fontFamily: BN, fontWeight: 700, fontSize: 56, color: '#fff', background: after ? C.blue : 'rgba(6,22,52,0.75)', borderRadius: 20, padding: '0 28px 8px'}}>{lab}</span>
    </div>);
  return <AbsoluteFill style={{background: C.navy, opacity: o}}>{half(v.top, 0, 'পরে', true)}{half(v.bottom, 964, 'আগে', false)}</AbsoluteFill>;
};
const Headline: React.FC<{v: Extract<Vis, {t: 'headline'}>}> = ({v}) => {
  const fr = useCurrentFrame(); if (!inWin(fr, v.a, v.b)) return null;
  const p = pop(fr, v.a, 0.35); const out = 1 - ramp(fr, v.b - 0.18, 0.18);
  return (
    <div style={{position: 'absolute', top: v.top ?? 300, left: 50, right: 50, display: 'flex', justifyContent: 'center', opacity: Math.min(1, p * 1.4) * out, transform: `scale(${0.6 + 0.4 * p}) rotate(${v.rot ?? -2}deg)`}}>
      <div style={{fontFamily: BN, fontWeight: 700, fontSize: v.size ?? 84, lineHeight: 1.3, color: v.color ?? C.navy, background: v.bg ?? '#fff', borderRadius: 30, padding: '6px 40px 18px', textAlign: 'center', boxShadow: '0 16px 44px rgba(0,0,0,0.3)'}}>{v.text}</div>
    </div>);
};
const Hook: React.FC<{v: Extract<Vis, {t: 'hook'}>}> = ({v}) => {
  const fr = useCurrentFrame(); if (!inWin(fr, v.a, v.b)) return null;
  const p = pop(fr, v.a + 0.05, 0.4); const out = 1 - ramp(fr, v.b - 0.2, 0.2);
  return (
    <div style={{position: 'absolute', top: 250, left: 40, right: 40, textAlign: 'center', opacity: out}}>
      <div style={{display: 'inline-block', transform: `scale(${0.5 + 0.5 * p}) rotate(-3deg)`, fontFamily: BN, fontWeight: 700, fontSize: 92, color: '#fff', background: C.red, borderRadius: 28, padding: '4px 40px 18px', boxShadow: '0 18px 50px rgba(211,3,8,0.45)'}}>{v.text}</div>
      {v.sub && <div style={{marginTop: 20, opacity: ramp(fr, v.a + 0.35, 0.3), fontFamily: BN, fontWeight: 700, fontSize: 56, color: C.navy, background: '#fff', display: 'inline-block', borderRadius: 20, padding: '0 28px 10px'}}>{v.sub}</div>}
    </div>);
};
const Offer: React.FC<{v: Extract<Vis, {t: 'offer'}>}> = ({v}) => {
  const fr = useCurrentFrame(); if (!inWin(fr, v.a, v.b)) return null;
  return (<AbsoluteFill style={{opacity: ramp(fr, v.a, 0.2)}}>{v.dark === false ? <LightBG /> : <NavyBG />}
    <div style={{position: 'absolute', top: 560, left: 0, right: 0}}><FreeStamp a={v.a + 0.1} dark={v.dark !== false} /></div></AbsoluteFill>);
};
const Stopwatch: React.FC<{v: Extract<Vis, {t: 'stopwatch'}>}> = ({v}) => {
  const fr = useCurrentFrame(); if (!inWin(fr, v.a, v.b)) return null;
  const m = Math.round(interpolate(fr, [f(v.a), f(v.b) - 8], [0, v.minutes ?? 60], clamp));
  const ang = (m / 60) * 360;
  return (
    <div style={{position: 'absolute', top: 300, right: 50, width: 230, height: 230, borderRadius: '50%', background: '#fff', boxShadow: '0 14px 40px rgba(0,0,0,0.35)', opacity: ramp(fr, v.a, 0.2)}}>
      <svg width={230} height={230}><circle cx={115} cy={115} r={96} fill="none" stroke="#E3E9F3" strokeWidth={16} />
        <circle cx={115} cy={115} r={96} fill="none" stroke={C.red} strokeWidth={16} strokeDasharray={`${(ang / 360) * 603} 603`} transform="rotate(-90 115 115)" strokeLinecap="round" /></svg>
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
        <span style={{fontFamily: EN, fontWeight: 700, fontSize: 66, color: C.navy, lineHeight: 1}}>{m}</span><span style={{fontFamily: BN, fontWeight: 600, fontSize: 30, color: C.grey}}>মিনিট</span></div>
    </div>);
};
const Progress: React.FC<{v: Extract<Vis, {t: 'progress'}>}> = ({v}) => {
  const fr = useCurrentFrame(); if (!inWin(fr, v.a, v.b)) return null;
  const p = interpolate(fr, [f(v.a), f(v.b)], [0, 1], clamp);
  return (<div style={{position: 'absolute', top: 175, left: 40, right: 40}}>
    <div style={{height: 16, borderRadius: 8, background: 'rgba(255,255,255,0.5)'}}><div style={{width: `${p * 100}%`, height: '100%', borderRadius: 8, background: C.red}} /></div>
    {v.text && <div style={{marginTop: 10, textAlign: 'center', fontFamily: BN, fontWeight: 700, fontSize: 44, color: '#fff', textShadow: '0 3px 12px rgba(0,0,0,0.6)'}}>{v.text}</div>}</div>);
};
const FlashV: React.FC<{v: Extract<Vis, {t: 'flash'}>}> = ({v}) => {
  const fr = useCurrentFrame(); const o = interpolate(fr, [f(v.a) - 1, f(v.a) + 1, f(v.a) + 6], [0, 0.9, 0], clamp);
  return o > 0 ? <AbsoluteFill style={{background: '#fff', opacity: o}} /> : null;
};
const Foot: React.FC<{v: Extract<Vis, {t: 'footnote'}>}> = ({v}) => {
  const fr = useCurrentFrame(); if (!inWin(fr, v.a, v.b)) return null;
  return <div style={{position: 'absolute', bottom: 250, left: 0, right: 0, textAlign: 'center', opacity: ramp(fr, v.a, 0.3)}}><span style={{fontFamily: BN, fontWeight: 600, fontSize: 32, color: '#fff', background: 'rgba(6,22,52,0.7)', borderRadius: 12, padding: '2px 18px 6px'}}>{v.text}</span></div>;
};
const T3: React.FC<{v: Extract<Vis, {t: 'teeth3d'}>}> = ({v}) => {
  const fr = useCurrentFrame(); if (!inWin(fr, v.a, v.b)) return null;
  return (<AbsoluteFill><Sequence from={f(v.a)} durationInFrames={f(v.b) - f(v.a)} layout="none"><AbsoluteFill><Teeth3D mode={v.mode} start={0} dur={v.b - v.a} braces={v.braces} wire={v.wire} dark={v.dark} /></AbsoluteFill></Sequence>
    <div style={{position: 'absolute', bottom: 260, left: 0, right: 0, textAlign: 'center'}}><span style={{fontFamily: BN, fontWeight: 600, fontSize: 30, color: v.dark ? '#fff' : C.navy, background: v.dark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.85)', borderRadius: 12, padding: '2px 16px 6px'}}>3D চিত্র · উদাহরণ</span></div></AbsoluteFill>);
};

// background layers (full screen) vs overlays (on top of everything)
const BG_T = ['broll', 'photo', 'ba', 'split', 'offer', 'map', 'teeth3d'];
const Layer: React.FC<{v: Vis}> = ({v}) => {
  switch (v.t) {
    case 'broll': return <BRoll v={v} />; case 'photo': return <Photo v={v} />; case 'ba': return <BA v={v} />; case 'split': return <Split v={v} />;
    case 'offer': return <Offer v={v} />; case 'map': return <MapPin a={v.a} b={v.b} />; case 'teeth3d': return <T3 v={v} />;
    case 'headline': return <Headline v={v} />; case 'hook': return <Hook v={v} />; case 'stopwatch': return <Stopwatch v={v} />;
    case 'progress': return <Progress v={v} />; case 'flash': return <FlashV v={v} />; case 'footnote': return <Foot v={v} />;
  }
};

// ---------- word-highlight captions (exact Whisper word times, verified text)
const Captions: React.FC<{caps: Cap[]; top: number}> = ({caps, top}) => {
  const fr = useCurrentFrame(); const t = fr / FPS;
  const cur = caps.find((c) => t >= c.a - 0.05 && t < c.b + 0.12); if (!cur) return null;
  return (
    <div style={{position: 'absolute', left: 48, right: 48, top, display: 'flex', justifyContent: 'center', opacity: interpolate(t, [cur.a - 0.05, cur.a + 0.06], [0, 1], clamp)}}>
      <div style={{background: 'rgba(6,22,52,0.84)', borderRadius: 26, padding: '10px 28px 16px', textAlign: 'center', maxWidth: 984, boxShadow: '0 10px 30px rgba(0,0,0,0.3)'}}>
        {cur.words.map((w, i) => {const on = t >= w.a - 0.03 && t < w.b + 0.05; const said = t >= w.a - 0.03;
          return <span key={i} style={{fontFamily: BN, fontWeight: 700, fontSize: 58, lineHeight: 1.36, color: on ? C.yellow : w.hl ? '#9FD3FF' : '#fff', opacity: said ? 1 : 0.4, display: 'inline-block', transform: `scale(${on ? 1.08 : 1})`, marginRight: 12}}>{w.w}</span>;})}
      </div>
    </div>);
};

const CTA: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', bottom: 70, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 14, background: C.red, borderRadius: 60, padding: '12px 36px 16px', boxShadow: '0 12px 34px rgba(211,3,8,0.4)'}}>
      <PhoneIcon size={44} /><span style={{fontFamily: BN, fontWeight: 700, fontSize: 48, color: '#fff'}}>{text}</span></div></div>
);

// music: low under speech, up in gaps and on the end card
const Music: React.FC<{p: Plan}> = ({p}) => {
  if (!p.music) return null; const m = p.music; const caps = p.captions ?? []; const end = p.end ?? p.total;
  const voiced = !!p.voice;
  return <Audio src={staticFile(m.src)} startFrom={f(m.from ?? 0)} loop volume={(fr) => {
    const t = fr / FPS; const talking = voiced && caps.some((c) => t >= c.a - 0.25 && t < c.b + 0.25);
    const v = t >= end ? (m.gap ?? 0.22) * 1.3 : talking ? (m.bed ?? 0.05) : voiced ? (m.gap ?? 0.18) : (m.gap ?? 0.5);
    return v * Math.min(1, fr / 10) * Math.min(1, (f(p.total) - fr) / 24);}} />;
};

export const AutoEdit: React.FC<Plan> = (p) => {
  const bg = p.visuals.filter((v) => BG_T.includes(v.t)); const ov = p.visuals.filter((v) => !BG_T.includes(v.t));
  const card = p.layout === 'card'; const end = p.end ?? null;
  const stage = (<><Talk p={p} />{bg.map((v, i) => <Layer key={i} v={v} />)}</>);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <style>{fontCss}</style>
      {card ? (<AbsoluteFill><LightBG />
        <div style={{position: 'absolute', top: 230, left: 50, width: 980, height: 1240, borderRadius: 44, overflow: 'hidden', boxShadow: '0 0 0 8px #fff, 0 24px 60px rgba(10,37,80,0.3)'}}>{stage}</div></AbsoluteFill>) : stage}
      {ov.map((v, i) => <Layer key={'o' + i} v={v} />)}
      {p.showCaptions !== false && p.captions && <Captions caps={p.captions} top={card ? 1500 : 1440} />}
      {card && <CTA text={p.cta ?? 'কল করুন 01886-550-770'} />}
      {p.topbar !== false && <TopBar until={end ?? 999} />}
      {end !== null && <EndCard a={end} />}
      <Voice p={p} /><Music p={p} />
      {(p.sfx ?? []).map(([t, s, v], i) => <Sequence key={'s' + i} from={Math.max(0, f(t) - 2)} durationInFrames={f(2)} layout="none"><Audio src={staticFile('sfx/' + s + '.mp3')} volume={v ?? 0.3} /></Sequence>)}
    </AbsoluteFill>);
};

export const calcMeta: CalculateMetadataFunction<Plan> = ({props}) => ({durationInFrames: Math.round(props.total * FPS), fps: FPS, width: 1080, height: 1920});
