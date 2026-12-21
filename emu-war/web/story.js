// Shot plan & animation for "The War Australia Lost to Birds" (1932)
// Exact duration: 82.27 s = 2468 frames @ 30 fps
import { M, clamp, lerp, lerp3, ramp, camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30, TOTAL = 2468, DECK = 0;
export const SHOTS = [
  { id: 'hook',     a: 0,    b: 200,  light: 'day' },
  { id: 'farm',     a: 201,  b: 380,  light: 'day' },
  { id: 'invasion', a: 381,  b: 598,  light: 'day' },
  { id: 'beg',      a: 599,  b: 678,  light: 'day' },
  { id: 'minister', a: 679,  b: 1035, light: 'day' },
  { id: 'ambush',   a: 1036, b: 1225, light: 'golden' },
  { id: 'fire_jam', a: 1226, b: 1396, light: 'golden' },
  { id: 'truck',    a: 1397, b: 1572, light: 'day' },
  { id: 'chase',    a: 1573, b: 1748, light: 'day' },
  { id: 'tactics',  a: 1749, b: 1965, light: 'night' },
  { id: 'scatter',  a: 1966, b: 2129, light: 'night' },
  { id: 'retreat',  a: 2130, b: 2315, light: 'golden' },
  { id: 'payoff',   a: 2316, b: 2467, light: 'golden' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lights ----------
export const LIGHTS = {
  day: {
    az: 135, el: 44, sky: '#c9e0fa', ground: '#b57b4e', hemi: 1.2,
    sun: '#fff2db', sunI: 2.4, fog: '#e3d0ba', fogNear: 65, fogFar: 650,
    skyTop: '#2e78cf', skyHor: '#f0cfa8', sat: 1.12,
    waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.18, shadowExt: 22,
  },
  golden: {
    az: 15, el: 12, sky: '#a896c8', ground: '#8c5436', hemi: 1.05,
    sun: '#ffb060', sunI: 2.8, fog: '#ebb07e', fogNear: 55, fogFar: 580,
    skyTop: '#5d5ca8', skyHor: '#ffc076', sunDisc: '#fff0c4', sunSize: 0.004, sat: 1.15, gain: '#fff0dd',
    waterDeep: '#35567c', waterShal: '#d9986a', glint: '#ffe0a2', vig: 0.25, shadowExt: 22,
  },
  night: {
    az: 110, el: 50, sky: '#6e9cd6', ground: '#1a385c', hemi: 1.35,
    sun: '#d8eaff', sunI: 1.6, fog: '#1b3b60', fogNear: 45, fogFar: 420,
    skyTop: '#102440', skyHor: '#234a78', sat: 1.08, gain: '#dceaff',
    waterDeep: '#18365c', waterShal: '#306496', glint: '#c4e2ff', vig: 0.28, shadowExt: 20,
  },
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'hook') L.shadowExt = lerp(12, 32, M.smooth(ramp(f, 95, 165)));
  if (S.id === 'invasion') L.shadowExt = 26;
  if (S.id === 'chase') L.shadowExt = 28;
  return L;
};

// Zone anchors
const DAM_Z = -34;
const TRACK_Z = 30;
const BP_Z = 72;

// Truck motion helper shared by worldAt, camAt, actorsAt, fxAt
const truckXAt = (f) => {
  if (f < 1397) return -18;
  if (f <= 1572) return lerp(-10, -2, M.easeOut(ramp(f, 1397, 1510)));
  if (f <= 1748) return -2 + (f - 1572) * 0.16;
  return 0;
};
const truckBounceAt = (f) => {
  if (f >= 1573 && f <= 1748) return Math.abs(Math.sin((f - 1573) * 0.42)) * 0.26;
  if (f >= 1532 && f < 1545) return Math.sin((f - 1532) / 13 * Math.PI) * 0.16;
  return 0;
};
const truckRollAt = (f) => {
  if (f >= 1573 && f <= 1748) return Math.sin((f - 1573) * 0.31) * 0.085;
  return 0;
};

// ---------- cameras ----------
const CAMS = {
  hook: [
    { f: 0,   pos: [0.0,  1.6,  8.2],  look: [0.0, 1.35, -0.5], fov: 40 },
    { f: 95,  pos: [0.0,  1.58, 7.6],  look: [0.0, 1.38, -0.5], fov: 38 },
    { f: 162, pos: [2.6,  3.6,  14.8], look: [0.0, 1.3,  -2.5], fov: 44, ease: 'easeOut' },
    { f: 200, pos: [-0.6, 3.0,  12.6], look: [-0.3, 1.3, -2.5], fov: 40 },
  ],
  farm: [
    { f: 201, pos: [-21.0, 3.6, 13.6], look: [-23.4, 1.9, -3.5], fov: 46 },
    { f: 260, pos: [-23.6, 2.9, 11.0], look: [-24.2, 1.7, -3.0], fov: 42 },
    { f: 380, pos: [-24.4, 2.3, 8.8],  look: [-24.2, 1.5, -2.0], fov: 39 },
  ],
  invasion: [
    { f: 381, pos: [-4.5, 1.95, 7.8],  look: [0.5, 1.3, -2.2], fov: 42 },
    { f: 525, pos: [1.5,  2.15, 9.2],  look: [0.0, 1.25, -2.2], fov: 44 },
    { f: 598, pos: [3.2,  2.35, 9.8],  look: [0.0, 1.2, -2.2], fov: 43, roll: -2.5 },
  ],
  beg: [
    { f: 599, pos: [-24.2, 1.7,  7.2], look: [-24.2, 1.38, -0.5], fov: 42 },
    { f: 678, pos: [-24.2, 1.65, 6.4], look: [-24.2, 1.4,  -0.5], fov: 40 },
  ],
  minister: [
    { f: 679,  pos: [27.0, 2.0,  7.0],  look: [27.2, 1.45, -0.2], fov: 38 },
    { f: 750,  pos: [27.0, 1.95, 6.4],  look: [27.2, 1.45, -0.2], fov: 37 },
    { f: 840,  pos: [28.4, 2.35, 11.4], look: [28.2, 1.35, 0.2],  fov: 43 },
    { f: 1035, pos: [28.3, 2.25, 10.6], look: [28.2, 1.35, 0.2],  fov: 41 },
  ],
  ambush: [
    { f: 1036, pos: [0.0, 3.8, DAM_Z + 17.5], look: [0.0, 1.0, DAM_Z - 1.5], fov: 45 },
    { f: 1225, pos: [0.0, 3.1, DAM_Z + 14.5], look: [0.0, 1.0, DAM_Z - 1.5], fov: 42 },
  ],
  fire_jam: [
    { f: 1226, pos: [-2.0, 1.72, DAM_Z + 6.4], look: [-4.3, 1.22, DAM_Z - 0.2], fov: 38 },
    { f: 1265, pos: [-2.2, 1.7,  DAM_Z + 6.6], look: [-4.3, 1.22, DAM_Z - 0.2], fov: 36 },
    { f: 1280, pos: [2.8,  1.85, DAM_Z + 7.8], look: [3.2,  1.25, DAM_Z - 1.5], fov: 40, ease: 'easeOut' },
    { f: 1320, pos: [3.2,  1.85, DAM_Z + 7.4], look: [3.4,  1.25, DAM_Z - 1.5], fov: 38 },
    { f: 1335, pos: [-2.0, 1.65, DAM_Z + 5.6], look: [-4.1, 1.28, DAM_Z - 0.2], fov: 35, roll: -3.0, ease: 'easeOut' },
    { f: 1396, pos: [-2.1, 1.62, DAM_Z + 5.2], look: [-4.1, 1.28, DAM_Z - 0.2], fov: 34, roll: -3.5 },
  ],
  truck: [
    { f: 1397, pos: [-6.0, 2.35, TRACK_Z + 13.0], look: [-6.0, 1.4, TRACK_Z], fov: 44 },
    { f: 1525, pos: [-2.0, 2.1,  TRACK_Z + 11.8], look: [-2.0, 1.4, TRACK_Z], fov: 42 },
    { f: 1572, pos: [-1.8, 1.95, TRACK_Z + 9.4],  look: [-2.1, 1.45, TRACK_Z], fov: 38, roll: 3.0 },
  ],
  chase: [
    { f: 1573, pos: [-1.4, 2.25, TRACK_Z + 12.8], look: [-0.8, 1.35, TRACK_Z], fov: 44 },
    { f: 1748, pos: [26.2, 2.25, TRACK_Z + 12.5], look: [27.0, 1.35, TRACK_Z], fov: 43 },
  ],
  tactics: [
    { f: 1749, pos: [-4.6, 2.25, BP_Z + 10.6], look: [-4.6, 1.25, BP_Z], fov: 42 },
    { f: 1875, pos: [-4.4, 2.15, BP_Z + 9.8],  look: [-4.5, 1.25, BP_Z], fov: 40 },
    { f: 1900, pos: [3.2,  2.1,  BP_Z + 9.2],  look: [3.2,  1.35, BP_Z], fov: 40, roll: -2.5, ease: 'easeOut' },
    { f: 1965, pos: [3.1,  2.0,  BP_Z + 8.6],  look: [3.2,  1.35, BP_Z], fov: 38, roll: -2.0 },
  ],
  scatter: [
    { f: 1966, pos: [0.0, 9.8,  BP_Z + 13.0], look: [0.0, 0.8, BP_Z], fov: 46 },
    { f: 2129, pos: [0.0, 12.2, BP_Z + 15.2], look: [0.0, 0.8, BP_Z], fov: 48 },
  ],
  retreat: [
    { f: 2130, pos: [-0.8, 2.0,  TRACK_Z + 11.4], look: [-0.8, 1.3, TRACK_Z], fov: 43 },
    { f: 2315, pos: [-2.6, 1.95, TRACK_Z + 10.8], look: [-2.6, 1.3, TRACK_Z], fov: 41 },
  ],
  payoff: [
    { f: 2316, pos: [0.0, 2.3, 4.2], look: [0.0, 2.15, -5.2], fov: 41 },
    { f: 2390, pos: [0.0, 2.1, 2.6], look: [0.0, 2.25, -5.2], fov: 37, roll: 3.0 },
    { f: 2467, pos: [0.0, 2.0, 1.9], look: [0.0, 2.3,  -5.2], fov: 35, roll: 3.5 },
  ],
};

const KICKS = [
  { f: 512, a: 0.04 }, { f: 536, a: 0.03 },
  { f: 716, a: 0.025 },
  { f: 1232, a: 0.045 }, { f: 1240, a: 0.04 }, { f: 1248, a: 0.045 },
  { f: 1332, a: 0.05 },
  { f: 2320, a: 0.055 },
];

export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.001, kicks: KICKS });
  // white flash on big place/time transitions
  c.flash =
    (f >= 679 && f < 684) ? (1 - (f - 679) / 5) * 0.65 :
    (f >= 1749 && f < 1754) ? (1 - (f - 1749) / 5) * 0.7 :
    (f >= 2316 && f < 2321) ? (1 - (f - 2316) / 5) * 0.5 : 0;
  // subtle bounce on chase camera
  if (S.id === 'chase') {
    c.pos = [c.pos[0], c.pos[1] + Math.sin(f * 0.6) * 0.06, c.pos[2]];
    c.shadowAt = [truckXAt(f), 1, TRACK_Z];
  } else if (S.id === 'minister') c.shadowAt = [28, 1, 0];
  else if (S.id === 'farm' || S.id === 'beg') c.shadowAt = [-24, 1, -1];
  else if (S.id === 'ambush' || S.id === 'fire_jam') c.shadowAt = [0, 1, DAM_Z];
  else if (S.id === 'tactics' || S.id === 'scatter') c.shadowAt = [0, 1, BP_Z];
  else if (S.id === 'payoff') c.shadowAt = [0, 1.5, -5.5];
  else if (S.id === 'truck' || S.id === 'retreat') c.shadowAt = [0, 1, TRACK_Z];
  return c;
};

// ---------- lens (DOF) ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  switch (S.id) {
    case 'hook':     return { focus: dist(C.pos, [0, 1.4, 0]), cinf: lerp(10, 0, M.smooth(ramp(f, 95, 145))) };
    case 'beg':      return { focus: dist(C.pos, [-24.2, 1.4, -0.5]), cinf: 7 };
    case 'minister': return { focus: dist(C.pos, [27.4, 1.5, 0.2]), cinf: lerp(8, 2, M.smooth(ramp(f, 750, 840))) };
    case 'fire_jam': return { focus: dist(C.pos, [-4.1, 1.3, DAM_Z - 0.2]), cinf: 8 };
    case 'payoff':   return { focus: dist(C.pos, [0, 2.2, -5.5]), cinf: 9 };
    default:         return { focus: 12, cinf: 0 };
  }
};

// ---------- world state ----------
export const worldAt = (f) => {
  const S = shotAt(f);
  const fenceFall = f < 508 ? 0 : f < 599 ? clamp((f - 508) / 36, 0, 1.4) : 1.4;
  const firing = S.id === 'fire_jam' && f >= 1230 && f <= 1256;
  return {
    fenceFall: (S.id === 'payoff') ? 1.4 : (S.id === 'hook' ? 0 : fenceFall),
    gunRecoil: firing ? Math.abs(Math.sin((f - 1230) * 1.4)) : 0,
    showTruck: S.id === 'truck' || S.id === 'chase',
    truckX: truckXAt(f),
    truckBounce: truckBounceAt(f),
    truckRoll: truckRollAt(f),
  };
};

// ---------- actors (2D cards) ----------
const H = (T, who, o, pos, extra = {}) => {
  const id = idle(extra.f || 0, o.seed || 1);
  const opts = { bob: q(id.bob, 3), tilt: q(id.tilt, 1), headTilt: q(id.headTilt, 1), ...o };
  return { key: 'h_' + who + JSON.stringify(opts), draw: (p) => T.romanFront(p, who, opts), x: pos[0], y: pos[1], z: pos[2], ...extra };
};
const E = (T, o, pos, extra = {}) => {
  const opts = { ...o };
  return { key: 'e_' + JSON.stringify(opts), draw: (p) => T.emuCard(p, opts), x: pos[0], y: pos[1], z: pos[2], ...extra };
};

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'golden' ? '#ffe0c0' : S.light === 'night' ? '#c8e0ff' : '#ffffff';

  switch (S.id) {
    case 'hook': {
      const droop = f >= 175 ? M.smooth(ramp(f, 175, 195)) : 0;
      out.push(H(T, 'aussie', { seed: 3, f, expr: droop > 0.3 ? 'tired' : 'stubborn', L: 'hip', R: droop > 0.3 ? 'hang' : 'point', blink: blinkAt(f, 3), tilt: q(-droop * 8, 1) }, [-0.72, 0, 0.2], { tint, order: 3 }));
      out.push(E(T, { seed: 1, facing: -1, expr: 'smug', step: q(((f * 0.04) % 1), 2), bob: q(Math.sin(f * 0.14) * 0.04 + droop * 0.06, 2), neckTilt: q(Math.sin(f * 0.1) * 3, 1), blink: blinkAt(f, 11) }, [0.76, 0, -0.1], { tint, s: 1.18, order: 3 }));
      // swarming emus revealed behind on pull-back
      for (let i = 0; i < 8; i++) {
        const ex = -4.5 + i * 1.3 + Math.sin(f * 0.05 + i) * 0.25 + (f > 162 ? (i % 2 ? 1 : -1) * (f - 162) * 0.03 : 0), ez = -3.6 - (i % 3) * 1.8;
        out.push(E(T, { seed: 20 + i, facing: i % 2 ? -1 : 1, step: q(((f * 0.07 + i * 0.19) % 1), 2), expr: 'smug' }, [ex, 0, ez], { tint, s: 0.92 + (i % 2) * 0.1, order: 2 }));
      }
      break;
    }
    case 'farm': {
      out.push(H(T, 'farmerA', { seed: 14, f, expr: 'nervous', L: 'mop', R: 'hip', blink: blinkAt(f, 14) }, [-25.0, 0, -0.5], { tint }));
      out.push(H(T, 'farmerB', { seed: 15, f, expr: 'tired', L: 'hang', R: 'cheek', blink: blinkAt(f, 15) }, [-23.4, 0, -0.8], { tint }));
      // distant emus peeking on horizon
      for (let i = 0; i < 4; i++) out.push(E(T, { seed: 30 + i, facing: -1, step: q(((f * 0.05 + i * 0.2) % 1), 2) }, [-18.5 + i * 1.4, 0, -4.5], { tint, s: 0.9 }));
      break;
    }
    case 'invasion': {
      const t = ramp(f, 381, 598);
      for (let i = 0; i < 12; i++) {
        const row = Math.floor(i / 4), col = i % 4;
        const ex = -3.6 + col * 2.2 + Math.sin(i * 1.7) * 0.4;
        const ez = -6.5 + row * 1.6 + t * 5.8;
        out.push(E(T, { seed: 40 + i, facing: col < 2 ? 1 : -1, run: true, step: q(((f * 0.14 + i * 0.23) % 1), 2), expr: 'angry', neckTilt: q(Math.sin(f * 0.25 + i) * 4, 1) }, [ex, 0, ez], { tint, s: 1.0 + (i % 3) * 0.08 }));
      }
      break;
    }
    case 'beg': {
      const wv = q(f * 0.4, 1);
      out.push(H(T, 'farmerA', { seed: 14, f, expr: 'shock', L: 'wave', R: 'wave', wv, blink: blinkAt(f, 14) }, [-24.9, 0, -0.4], { tint }));
      out.push(H(T, 'farmerB', { seed: 15, f, expr: 'nervous', L: 'up', R: 'wave', wv: q(f * 0.4 + 1, 1), blink: blinkAt(f, 15) }, [-23.4, 0, -0.6], { tint }));
      break;
    }
    case 'minister': {
      const stamp = f >= 714 && f < 726;
      out.push(H(T, 'minister', { seed: 21, f, expr: f > 950 ? 'grin' : 'stern', L: 'hip', R: stamp ? 'point' : 'thumb', blink: blinkAt(f, 21), bob: stamp ? 0.03 : 0 }, [27.2, 0.35, -0.4], { tint, ground: 0.35 }));
      const salute = f < 940;
      out.push(H(T, 'aussie', { seed: 3, f, expr: salute ? 'stern' : 'grin', R: salute ? 'salute' : 'thumb', L: 'hip', blink: blinkAt(f, 3) }, [28.7, 0.35, 0.15], { tint, ground: 0.35 }));
      out.push(H(T, 'aussieB', { seed: 4, f, expr: salute ? 'stern' : 'grin', R: salute ? 'salute' : 'up', L: 'hip', blink: blinkAt(f, 4) }, [29.8, 0.35, -0.35], { tint, ground: 0.35 }));
      break;
    }
    case 'ambush': {
      // soldiers crouched behind sandbag left
      out.push(H(T, 'aussie', { seed: 3, f, expr: 'squint', L: 'hold', R: 'hold', blink: blinkAt(f, 3) }, [-2.1, -0.15, DAM_Z - 0.1], { tint, s: 0.96 }));
      out.push(H(T, 'aussieB', { seed: 4, f, expr: 'nervous', L: 'hip', R: 'cheek', blink: blinkAt(f, 4) }, [-2.9, -0.15, DAM_Z - 1.3], { tint, s: 0.94 }));
      // emus strolling calmly toward dam water
      const t = ramp(f, 1036, 1225);
      for (let i = 0; i < 6; i++) {
        const ex = 3.2 - t * 2.2 + (i % 3) * 0.85, ez = DAM_Z - 3.6 + Math.floor(i / 3) * 1.8;
        out.push(E(T, { seed: 50 + i, facing: -1, step: q(((f * 0.05 + i * 0.21) % 1), 2), expr: 'smug' }, [ex, 0, ez], { tint, s: 0.96 }));
      }
      break;
    }
    case 'fire_jam': {
      const jam = f >= 1330;
      const fire = f >= 1230 && f <= 1256;
      out.push(H(T, 'aussie', {
        seed: 3, f,
        expr: jam ? 'shock' : fire ? 'angry' : 'squint',
        L: jam ? 'temple' : 'hold',
        R: jam ? 'cheek' : 'hold',
        bob: fire ? q(Math.sin(f * 1.8) * 0.025, 3) : 0,
        blink: jam ? 0 : blinkAt(f, 3),
      }, [-4.6, 0, DAM_Z - 0.1], { tint, order: 3 }));
      // scattering / dizzy emus
      for (let i = 0; i < 5; i++) {
        const dizzy = f >= 1272 && i < 2;
        const ex = 2.6 + i * 0.95 + (f > 1256 && !dizzy ? (f - 1256) * 0.08 : 0);
        const ez = DAM_Z - 2.1 + (i % 2) * 1.5;
        out.push(E(T, { seed: 60 + i, facing: dizzy ? -1 : 1, run: !dizzy && f > 1256, dizzy, step: q(((f * 0.16 + i * 0.2) % 1), 2), expr: 'shock' }, [ex, 0, ez], { tint, s: 1.0 }));
      }
      break;
    }
    case 'truck': {
      const tx = truckXAt(f), ty = 1.02 + truckBounceAt(f);
      out.push(H(T, 'aussie', { seed: 3, f, expr: f > 1532 ? 'shock' : 'grin', L: 'hold', R: f > 1532 ? 'up' : 'hold', blink: blinkAt(f, 3) }, [tx - 1.15, ty, TRACK_Z], { tint, ground: 1.0, order: 4 }));
      break;
    }
    case 'chase': {
      const tx = truckXAt(f), tb = truckBounceAt(f), tr = truckRollAt(f);
      // leaning wildly on back of bouncing truck!
      out.push(H(T, 'aussie', { seed: 3, f, expr: 'shock', L: 'up', R: 'hold', tilt: q(Math.sin(f * 0.48) * 14, 1), bob: 0.02 }, [tx - 1.15, 1.02 + tb, TRACK_Z], { tint, roll: tr * 1.4, order: 4 }));
      // emus effortlessly outrunning the truck!
      for (let i = 0; i < 4; i++) {
        const sp = 0.22 + (i % 2) * 0.04;
        const ex = tx + 1.5 + i * 1.7 + ((f - 1573) * (sp - 0.16)) * 0.35;
        const ez = TRACK_Z + (i % 2 === 0 ? -2.4 : 2.3);
        out.push(E(T, { seed: 70 + i, facing: 1, run: true, step: q(((f * 0.22 + i * 0.27) % 1), 2), expr: 'smug' }, [ex, 0, ez], { tint, s: 1.04, order: i % 2 === 0 ? 2 : 5 }));
      }
      break;
    }
    case 'tactics': {
      // 3 soldiers marching in stiff lockstep
      const w = walk(f, 1749, 0.45, 0.7);
      for (let i = 0; i < 3; i++) {
        out.push(H(T, 'aussie', { seed: 3 + i, f, expr: 'stern', L: 'hang', R: 'hang', step: q(w.phase, 2) }, [-6.2 + i * 1.55, 0, BP_Z], { tint }));
      }
      // NINJA EMU on right!
      const jump = f >= 1888 ? Math.abs(Math.sin((f - 1888) * 0.14)) * 1.3 : 0;
      const spin = f >= 1888 && f < 1940 ? Math.sin((f - 1888) * 0.35) * 0.3 : 0;
      out.push(E(T, { seed: 99, facing: -1, ninja: true, run: true, step: q(((f * 0.18) % 1), 2), expr: 'angry' }, [3.2, jump, BP_Z], { tint, s: 1.18, roll: spin, order: 4 }));
      break;
    }
    case 'scatter': {
      const t = ramp(f, 1980, 2115);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.25;
        const r = 0.5 + M.easeOut(t) * 6.0;
        out.push(E(T, { seed: 80 + i, facing: Math.cos(a) >= 0 ? 1 : -1, run: true, ninja: true, step: q(((f * 0.25 + i * 0.13) % 1), 2), expr: 'smug' }, [Math.cos(a) * r, 0, BP_Z + Math.sin(a) * r], { tint, s: 1.08 }));
      }
      break;
    }
    case 'retreat': {
      const w = walk(f, 2130, 0.45, 0.75);
      out.push(H(T, 'aussie', { seed: 3, f, expr: 'tired', step: q(w.phase, 2), tilt: -5, L: 'hang', R: 'hang' }, [-0.2 - w.dist * 0.55, 0, TRACK_Z], { tint }));
      out.push(H(T, 'aussieB', { seed: 4, f, expr: 'tired', step: q((w.phase + 0.4) % 1, 2), tilt: -4 }, [-1.3 - w.dist * 0.55, 0, TRACK_Z - 0.8], { tint }));
      out.push(H(T, 'minister', { seed: 21, f, expr: 'sad', L: 'flag', R: 'hang', wv: q(f * 0.18, 1) }, [-2.2 - w.dist * 0.55, 0, TRACK_Z + 0.6], { tint }));
      break;
    }
    case 'payoff': {
      const wink = f >= 2425 && f < 2450 ? 1 : blinkAt(f, 1);
      // Giant triumphant emu perched atop the golden wheat mound munching wheat!
      out.push(E(T, {
        seed: 1, facing: -1, expr: 'smug', wheat: true,
        blink: wink, bob: q(Math.sin(f * 0.12) * 0.03, 3), neckTilt: q(Math.sin(f * 0.08) * 2.5, 1),
      }, [0.0, 0.88, -5.2], { tint, s: 1.38, ground: 0.88, order: 4 }));
      // Two celebrating emus flanking below
      out.push(E(T, { seed: 2, facing: 1, expr: 'smug', step: q(((f * 0.08) % 1), 2) }, [-2.0, 0.35, -6.2], { tint, s: 0.95, ground: 0.35 }));
      out.push(E(T, { seed: 3, facing: -1, expr: 'smug', step: q(((f * 0.08 + 0.5) % 1), 2) }, [2.0, 0.35, -6.2], { tint, s: 0.95, ground: 0.35 }));
      break;
    }
  }
  return out;
};

// ---------- 2D effects ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 6, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'invasion' && f >= 510 && f < 565) {
    const k = q(ramp(f, 510, 565), 2);
    out.push(FX('dustI1_' + k, (p) => T.fxDust(p, k, '#e8bc8e'), [-2.2, 0.2, -1.8], 2.2));
    out.push(FX('dustI2_' + k, (p) => T.fxDust(p, k, '#e8bc8e'), [2.4, 0.2, -1.8], 2.0));
  }
  if (S.id === 'fire_jam' && f >= 1230 && f <= 1256 && (f % 4 < 2)) {
    out.push(FX('muz_' + (f % 4), (p) => T.fxMuzzle(p, f * 0.7), [-2.55, 0.92, DAM_Z - 0.15], 0.95));
  }
  if (S.id === 'fire_jam' && f >= 1330) {
    const k = q(((f - 1330) / 36) % 1, 2);
    out.push(FX('smk_' + k, (p) => T.fxSmoke(p, k), [-3.2, 1.05, DAM_Z - 0.15], 1.15));
  }
  if (S.id === 'chase') {
    const tx = truckXAt(f);
    const k = q(((f * 0.05) % 1), 2);
    out.push(FX('cdust_' + k, (p) => T.fxDust(p, k, '#e0ac7c'), [tx - 2.6, 0.1, TRACK_Z], 2.1));
    out.push(FX('spd_' + (f % 6), (p) => T.fxSpeed(p, q(f * 0.08, 2)), [tx + 2.2, 1.2, TRACK_Z + 1.5], 2.4));
  }
  if (S.id === 'tactics' && f >= 1886 && f < 1922) {
    const k = q(ramp(f, 1886, 1922), 2);
    out.push(FX('nin_' + k, (p) => T.fxNinja(p, k), [3.2, 0.15, BP_Z - 0.4], 1.15, { order: 1 }));
  }
  if (S.id === 'scatter' && f >= 1978 && f < 2016) {
    const k = q(ramp(f, 1978, 2016), 2);
    out.push(FX('ns_' + k, (p) => T.fxNinja(p, k), [0, 0.3, BP_Z], 2.1, { order: 1 }));
  }
  return out;
};
