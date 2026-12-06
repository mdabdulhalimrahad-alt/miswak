import React, {useMemo, useEffect} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';

// Original procedural 3D dentition (no third-party model). Units: cm-ish.
type ToothType = 'central' | 'lateral' | 'canine' | 'premolar' | 'molar';
const SPEC: Record<ToothType, {w: number; d: number; h: number}> = {
  central: {w: 0.86, d: 0.70, h: 1.05},
  lateral: {w: 0.66, d: 0.60, h: 0.92},
  canine: {w: 0.76, d: 0.78, h: 1.0},
  premolar: {w: 0.70, d: 0.86, h: 0.80},
  molar: {w: 1.0, d: 1.05, h: 0.72},
};
const LOWER: Record<ToothType, {w: number; d: number; h: number}> = {
  central: {w: 0.53, d: 0.58, h: 0.9},
  lateral: {w: 0.59, d: 0.6, h: 0.92},
  canine: {w: 0.68, d: 0.72, h: 1.0},
  premolar: {w: 0.70, d: 0.78, h: 0.78},
  molar: {w: 1.08, d: 1.02, h: 0.7},
};
const sstep = (a: number, b: number, x: number) => {const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t);};

function toothGeometry(type: ToothType, s: {w: number; d: number; h: number}) {
  const R = 40, V = 36;
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const v0 = -0.35; // root portion hidden in gum
  for (let j = 0; j <= V; j++) {
    const v = v0 + (1 - v0) * (j / V);
    const vc = Math.max(0, v);
    let w: number, d: number;
    if (type === 'central' || type === 'lateral') {
      w = s.w * (0.66 + 0.34 * sstep(0, 0.55, vc));
      d = s.d * (1 - 0.72 * Math.pow(vc, 1.4));
    } else if (type === 'canine') {
      w = s.w * (0.7 + 0.3 * sstep(0, 0.45, vc)) * (1 - 0.8 * sstep(0.72, 1.0, vc));
      d = s.d * (1 - 0.5 * Math.pow(vc, 1.6));
    } else {
      w = s.w * (0.78 + 0.22 * sstep(0, 0.5, vc));
      d = s.d * (0.8 + 0.2 * sstep(0, 0.5, vc));
    }
    if (v < 0) {const r = 1 + v * 0.9; w *= r; d *= r;}
    // round the incisal end
    const endR = Math.sqrt(Math.max(0, 1 - Math.pow(sstep(0.8, 1.0, vc), 2)));
    const edgeK = 0.03 + 0.97 * endR;
    const wE = w * (type === 'canine' || type === 'premolar' || type === 'molar' ? edgeK : 0.82 + 0.18 * edgeK);
    const dE = d * edgeK;
    for (let i = 0; i <= R; i++) {
      const th = (i / R) * Math.PI * 2;
      const c = Math.cos(th), sn = Math.sin(th);
      const n = type === 'molar' || type === 'premolar' ? 3.0 : 2.6;
      const x = Math.sign(c) * Math.pow(Math.abs(c), 2 / n) * wE / 2;
      let z = Math.sign(sn) * Math.pow(Math.abs(sn), 2 / n) * dE / 2;
      // labial convexity bulge
      if (z > 0) z *= 1 + 0.08 * Math.sin(Math.PI * vc);
      let y = -v * s.h; // upper tooth: crown points down (negative y)
      // cusp/occlusal sculpting
      if (type === 'molar' || type === 'premolar') y -= 0.05 * s.h * Math.cos(th * 2) * sstep(0.85, 1, vc);
      pos.push(x, y, z);
      // enamel shading: warmer at the neck, cooler/translucent at the incisal edge
      const e = sstep(0.55, 1.0, vc), nk = 1 - sstep(0.0, 0.35, vc);
      col.push(1.0 - 0.09 * e, 0.975 - 0.06 * e - 0.03 * nk, 0.93 - 0.0 * e - 0.08 * nk);
    }
  }
  for (let j = 0; j < V; j++) for (let i = 0; i < R; i++) {
    const a = j * (R + 1) + i, b = a + R + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const ORDER: ToothType[] = ['central', 'lateral', 'canine', 'premolar', 'premolar', 'molar'];

type Place = {x: number; z: number; rotY: number; type: ToothType};
function archPlaces(widths: Record<ToothType, {w: number}>, gap: number, spread = 1): Place[] {
  // parabolic arch z = -k x^2, laid out by arc length
  const k = 0.16 * spread;
  const out: Place[] = [];
  for (const side of [1, -1]) {
    let s = gap / 2;
    for (const t of ORDER) {
      const w = widths[t].w;
      s += w / 2;
      // solve x for arc length s (numeric)
      let x = 0, acc = 0;
      while (acc < s) {const dx = 0.005; const dz = 2 * k * x * dx; acc += Math.sqrt(dx * dx + dz * dz); x += dx;}
      const z = -k * x * x;
      const rotY = Math.atan(2 * k * x) * side;
      out.push({x: x * side, z, rotY, type: t});
      s += w / 2 + 0.02;
    }
  }
  return out;
}

const Env: React.FC = () => {
  const {gl, scene} = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const tex = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = tex;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.32;
    return () => {tex.dispose(); pm.dispose();};
  }, [gl, scene]);
  return null;
};

// labial surface depth at ~45% crown height, per tooth type
const bz = (type: ToothType) => {
  const s = SPEC[type], vc = 0.47;
  let d: number;
  if (type === 'central' || type === 'lateral') d = s.d * (1 - 0.72 * Math.pow(vc, 1.4));
  else if (type === 'canine') d = s.d * (1 - 0.5 * Math.pow(vc, 1.6));
  else d = s.d * (0.8 + 0.2 * sstep(0, 0.5, vc));
  return (d / 2) * (1 + 0.08 * Math.sin(Math.PI * vc));
};
const Wire: React.FC<{up: Place[]; crowd: (side: number, i: number) => {dz: number; dy: number; ry: number; rz: number}; mat: THREE.Material; op: number}> = ({up, crowd, mat, op}) => {
  const pts: THREE.Vector3[] = [];
  const o = new THREE.Object3D();
  const list = up.map((p, n) => ({p, side: n < ORDER.length ? 1 : -1, i: n % ORDER.length})).filter((q) => q.i < 5).sort((a, b) => a.p.x - b.p.x);
  for (const {p, side, i} of list) {
    const c = crowd(side, i); const s = SPEC[p.type];
    o.position.set(p.x, c.dy, p.z + c.dz); o.rotation.set(0.08, -p.rotY + c.ry, c.rz); o.updateMatrix();
    pts.push(new THREE.Vector3(0, -0.47 * s.h, bz(p.type) + 0.085).applyMatrix4(o.matrix));
  }
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.02, 8, false);
  (mat as THREE.MeshStandardMaterial).opacity = op;
  return <mesh geometry={geo} material={mat} />;
};

export type TeethMode = 'aligned' | 'crowded' | 'gap' | 'bite' | 'scan';

const Dentition: React.FC<{mode: TeethMode; t: number; lower: boolean; braces?: number; wire?: number}> = ({mode, t, lower, braces = 0, wire = 0}) => {
  const metal = useMemo(() => new THREE.MeshStandardMaterial({color: '#dfe4ea', metalness: 0.35, roughness: 0.28}), []);
  const tieMat = useMemo(() => new THREE.MeshStandardMaterial({color: '#5AB8FF', roughness: 0.4}), []);
  const wireMat = useMemo(() => new THREE.MeshStandardMaterial({color: '#cfd6de', metalness: 0.4, roughness: 0.25, transparent: true}), []);
  const enamel = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#ffffff', vertexColors: true, roughness: 0.24, clearcoat: 0.7, clearcoatRoughness: 0.12, sheen: 0.4, sheenColor: new THREE.Color('#fff8ea'), envMapIntensity: 0.9}), []);
  const gum = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#d9808a', roughness: 0.4, clearcoat: 0.35, clearcoatRoughness: 0.3, sheen: 0.6, sheenColor: new THREE.Color('#ffb3b8'), envMapIntensity: 0.6, side: THREE.DoubleSide}), []);
  const geos = useMemo(() => {
    const m: Record<string, THREE.BufferGeometry> = {};
    for (const t of Object.keys(SPEC) as ToothType[]) {m['u_' + t] = toothGeometry(t, SPEC[t]); m['l_' + t] = toothGeometry(t, LOWER[t]);}
    return m;
  }, []);
  const gapW = mode === 'gap' ? 0.32 * t : 0.02;
  const up = archPlaces(SPEC, gapW);
  const lo = archPlaces(LOWER, 0.02, 1.25);

  // crowding offsets (index within one side: 0 central,1 lateral,2 canine...)
  const crowd = (side: number, i: number) => {
    if (mode !== 'crowded') return {dz: 0, dy: 0, ry: 0, rz: 0};
    const k = t;
    const tbl: Record<string, {dz: number; dy: number; ry: number; rz: number}> = {
      '1_0': {dz: 0.06, dy: 0, ry: 0.28, rz: 0.04}, '-1_0': {dz: -0.04, dy: 0, ry: -0.18, rz: -0.03},
      '1_1': {dz: -0.28, dy: 0.04, ry: -0.6, rz: 0.08}, '-1_1': {dz: -0.24, dy: 0.02, ry: 0.55, rz: -0.06},
      '1_2': {dz: 0.34, dy: 0.07, ry: 0.35, rz: -0.1}, '-1_2': {dz: 0.28, dy: 0.05, ry: -0.3, rz: 0.08},
      '1_3': {dz: -0.08, dy: 0, ry: 0.25, rz: 0}, '-1_3': {dz: -0.06, dy: 0, ry: -0.2, rz: 0},
    };
    const o = tbl[`${side}_${i}`] || {dz: 0, dy: 0, ry: 0, rz: 0};
    return {dz: o.dz * k * 1.5, dy: o.dy * k * 1.4, ry: o.ry * k * 1.3, rz: o.rz * k * 1.3};
  };

  const archGum = (places: Place[], upper: boolean) => {
    // gum sheet following the arch with scalloped margin
    const sorted = [...places].sort((a, b) => a.x - b.x);
    const N = 220, H = 14;
    const xs = sorted.map((p) => p.x);
    const minX = xs[0] - 0.45, maxX = xs[xs.length - 1] + 0.45;
    const k = upper ? 0.16 : 0.2;
    const pos: number[] = [], idx: number[] = [];
    for (let j = 0; j <= H; j++) {
      const tt = j / H; // 0 = margin, 1 = top
      for (let i = 0; i <= N; i++) {
        const x = minX + (maxX - minX) * (i / N);
        const z = -k * x * x;
        // scallop: margin lowest (toward crowns) between teeth
        let nearest = 9, wNear = 0.8;
        for (const p of sorted) {const dd = Math.abs(p.x - x); if (dd < nearest) {nearest = dd; wNear = (upper ? SPEC : LOWER)[p.type].w;}}
        const q = Math.min(1, nearest / (wNear * 0.5));
        const outside = Math.max(0, nearest - wNear * 0.5);
        const papilla = Math.pow(q, 3.2) * (1 - 0.45 * sstep(0.0, 0.09, outside));
        const margin = -0.02 + 0.3 * papilla; // how far gum reaches down over the crown
        const y = (upper ? 1 : -1) * (-margin + tt * 0.6);
        const nx = -2 * k * x, nz = 1; const nl = Math.hypot(nx, nz);
        const bulge = 0.1 + 0.16 * Math.sin(Math.PI * Math.min(1, tt * 1.3)) - 0.05 * tt;
        pos.push(x + (nx / nl) * bulge, y, z + (nz / nl) * bulge + 0.02);
      }
    }
    for (let j = 0; j < H; j++) for (let i = 0; i < N; i++) {const a = j * (N + 1) + i, b = a + N + 1; idx.push(a, b, a + 1, b, b + 1, a + 1);}
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  };
  const gumU = useMemo(() => archGum(up, true), [gapW]); // eslint-disable-line
  const gumL = useMemo(() => archGum(lo, false), []); // eslint-disable-line

  return (
    <group>
      <group position={[0, 0.62, 0]}>
        {up.map((p, n) => {
          const side = n < ORDER.length ? 1 : -1; const i = n % ORDER.length; const c = crowd(side, i);
          const s = SPEC[p.type]; const hasB = i < 5; const bp = Math.min(1, Math.max(0, braces * 6 - i)); // brackets appear centre-out
          return (
            <group key={n} position={[p.x, c.dy, p.z + c.dz]} rotation={[0.08, -p.rotY + c.ry, c.rz]}>
              <mesh geometry={geos['u_' + p.type]} material={enamel} />
              {hasB && bp > 0 && (
                <group position={[0, -0.47 * s.h, bz(p.type) + 0.03]} scale={[bp, bp, bp]}>
                  <mesh material={metal}><boxGeometry args={[0.22, 0.2, 0.07]} /></mesh>
                  <mesh material={metal} position={[0, 0, 0.045]}><boxGeometry args={[0.26, 0.06, 0.04]} /></mesh>
                  <mesh material={tieMat} position={[0, 0, 0.04]} rotation={[0, 0, Math.PI / 4]}><torusGeometry args={[0.085, 0.022, 8, 20]} /></mesh>
                </group>
              )}
            </group>
          );
        })}
        {wire > 0 && <Wire up={up} crowd={crowd} mat={wireMat} op={wire} />}
        <mesh geometry={gumU} material={gum} />
      </group>
      {lower && (
        <group position={[0, -1.08, -0.16]}>
          {lo.map((p, n) => <mesh key={n} geometry={geos['l_' + p.type]} material={enamel} position={[p.x, 0, p.z]} rotation={[Math.PI - 0.06, p.rotY, 0]} />)}
          <mesh geometry={gumL} material={gum} />
        </group>
      )}
    </group>
  );
};

export const Teeth3D: React.FC<{mode: TeethMode; start: number; dur: number; lower?: boolean; camFrom?: [number, number, number]; camTo?: [number, number, number]; w?: number; h?: number; scan?: boolean; look?: [number, number, number]; dark?: boolean; close?: boolean; mDelay?: number; mDur?: number; tFixed?: number; braces?: number; wire?: number}> = ({mode, start, dur, lower = true, camFrom = [5.5, 1.6, 15.5], camTo = [-3.0, 0.8, 13.5], w, h, scan = false, look = [0, 0.05, -0.4], dark = false, close = false, mDelay = 4 / 30, mDur = 0.8, tFixed, braces = 0, wire = 0}) => {
  const sc = dark ? '#5AB8FF' : '#14A3A0';
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const p = interpolate(frame, [start * fps, (start + dur) * fps], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const morph0 = interpolate(frame, [(start + mDelay) * fps, (start + mDelay + mDur) * fps], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const morph = close ? 1 - morph0 : morph0;
  const cam = camFrom.map((v, i) => v + (camTo[i] - v) * p) as [number, number, number];
  const sx = interpolate(frame, [start * fps + 6, (start + dur) * fps - 6], [-3.4, 3.4], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)});
  return (
    <ThreeCanvas width={w ?? width} height={h ?? height} style={{background: 'radial-gradient(circle at 50% 42%, #FFFFFF 0%, #F1F4F4 55%, #DDE5E6 100%)'}} camera={{position: cam, fov: 30}} gl={{antialias: true, preserveDrawingBuffer: true, alpha: false, premultipliedAlpha: false}} onCreated={({gl}) => gl.setClearColor(dark ? '#0B2A5B' : '#EEF2F3', 1)}>

      <CamLook look={look} cam={cam} />
      <ambientLight intensity={dark ? 0.32 : 0.25} />
      <directionalLight position={[3, 4, 6]} intensity={1.6} color="#fffaf2" />
      <directionalLight position={[-4, 1, -3]} intensity={dark ? 1.3 : 0.8} color={dark ? "#9CCBFF" : "#dff3f2"} />
      <directionalLight position={[0, -3, 4]} intensity={0.35} />
      <Dentition mode={mode} t={tFixed ?? (mode === 'aligned' || mode === 'bite' || mode === 'scan' ? 0 : morph)} lower={lower} braces={braces} wire={wire} />
      {scan && (
        <group position={[sx, 0, 0]}>
          <mesh><boxGeometry args={[0.035, 3.4, 4.2]} /><meshBasicMaterial color={sc} transparent opacity={0.85} /></mesh>
          <mesh position={[-0.35, 0, 0]}><boxGeometry args={[0.7, 3.4, 4.2]} /><meshBasicMaterial color={sc} transparent opacity={0.08} depthWrite={false} /></mesh>
        </group>
      )}
    </ThreeCanvas>
  );
};
const CamLook: React.FC<{look: [number, number, number]; cam: [number, number, number]}> = ({look, cam}) => {const {camera} = useThree(); camera.position.set(...cam); camera.lookAt(...look); return null;};
