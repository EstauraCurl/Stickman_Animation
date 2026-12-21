import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

const W = 720, H = 1280;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- extra painted canvas textures ----------
function outbackDirtTex(seed = 11) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'), r = P.rng(seed);
  g.fillStyle = '#c47d4a'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 320; i++) {
    g.fillStyle = `hsla(${22 + r() * 12}, 48%, ${38 + r() * 20}%, 0.45)`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 6 + r() * 26, 4 + r() * 14, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 160; i++) {
    g.fillStyle = `rgba(92,48,22,0.3)`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 1.5 + r() * 3, 0, 7); g.fill();
  }
  return c;
}
function ammoCrateTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#9a7242'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#5a3d1e'; g.lineWidth = 10; g.strokeRect(10, 10, 236, 236);
  g.lineWidth = 6; g.beginPath(); g.moveTo(0, 86); g.lineTo(256, 86); g.moveTo(0, 170); g.lineTo(256, 170); g.stroke();
  g.fillStyle = '#1f1812'; g.font = 'bold 54px Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('AMMO', 128, 128);
  g.font = 'bold 26px Arial, sans-serif'; g.fillText('1932', 128, 198);
  return c;
}
function blueprintTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#1f446e'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(145,195,245,0.28)'; g.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
  g.strokeStyle = 'rgba(180,220,255,0.55)'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(512, 0); g.moveTo(0, 0); g.lineTo(0, 512); g.stroke();
  return c;
}
function signTex(text = 'WA') {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#d9c496'; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = '#5a3a22'; g.lineWidth = 8; g.strokeRect(6, 6, 244, 116);
  g.fillStyle = '#2b2018'; g.font = 'bold 44px Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 128, 66);
  return c;
}
function flagTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 160; const g = c.getContext('2d');
  g.fillStyle = '#1e3a78'; g.fillRect(0, 0, 256, 160);
  // simplified corner banner + southern cross stars
  g.fillStyle = '#f4f6fa'; g.fillRect(0, 0, 108, 72);
  g.fillStyle = '#c42e2e'; g.fillRect(46, 0, 16, 72); g.fillRect(0, 28, 108, 16);
  g.fillStyle = '#ffffff';
  for (const [x, y, r] of [[54, 118, 13], [190, 42, 9], [220, 74, 8], [186, 118, 10], [160, 78, 8]]) {
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  return c;
}

// ---------- materials ----------
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });
const M = {
  plank: texM(P.planks(1), 1, 2),
  beam: texM(P.beam(2), 1, 2),
  beamDark: texM(P.beam(3, [28, 36, 28]), 1, 2),
  dirt: texM(outbackDirtTex(11), 65, 65),
  track: texM(outbackDirtTex(22), 18, 2, '#d89b6e'),
  houseWall: texM(P.planks(5), 2, 1, '#c8a982'),
  roof: texM(P.roof(9), 2, 2, '#9a4028'),
  ammo: texM(ammoCrateTex(), 1, 1),
  blueprint: texM(blueprintTex(), 12, 12),
  sign: texM(signTex('OUTBACK'), 1, 1),
  flag: new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(flagTex()), side: THREE.DoubleSide }),
  wheat: toon({ color: '#e6b83c' }),
  wheatDark: toon({ color: '#c49228' }),
  trunk: toon({ color: '#c7b8a3' }),
  gumLeaf: toon({ color: '#6b8252' }),
  bush: toon({ color: '#8f7d3c' }),
  hill: toon({ color: '#b56e40' }),
  hillFar: toon({ color: '#9c5e3a' }),
  mesa: toon({ color: '#8e4e32' }),
  iron: toon({ color: '#3b3c40' }),
  metal: toon({ color: '#6d7076' }),
  olive: toon({ color: '#5b633c' }),
  oliveDark: toon({ color: '#424a2b' }),
  sandbag: toon({ color: '#c9b288' }),
  tire: toon({ color: '#262426' }),
  window: toon({ color: '#2b2832' }),
  door: toon({ color: '#5a3922' }),
};

// ---------- ink / normal-depth contract ----------
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});
const waterNd = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }`,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};

// Reusable 3D Lewis Machine Gun builder!
function makeLewisGun(parent, x, y, z, rotY = 0, withTripod = true) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY; parent.add(g);
  const gun = new THREE.Group(); g.add(gun); gun.position.y = withTripod ? 0.95 : 0;
  // barrel shroud (thick cooling jacket)
  const br = add(new THREE.CylinderGeometry(0.11, 0.11, 1.35, 10), M.iron, 0.52, 0.06, 0, gun); br.rotation.z = Math.PI / 2;
  // receiver
  add(box(0.6, 0.22, 0.2), M.iron, -0.15, 0.04, 0, gun);
  // wooden stock
  const st = add(box(0.48, 0.16, 0.12), M.beam, -0.62, -0.02, 0, gun); st.rotation.z = 0.18;
  // iconic round flat drum magazine on top!
  add(new THREE.CylinderGeometry(0.24, 0.24, 0.09, 14), M.metal, 0.06, 0.2, 0, gun);
  add(new THREE.CylinderGeometry(0.06, 0.06, 0.13, 10), M.iron, 0.06, 0.2, 0, gun);
  // sights
  add(box(0.06, 0.12, 0.04), M.metal, 1.1, 0.18, 0, gun);
  if (withTripod) {
    for (const [ang, len] of [[0, 1.18], [2.1, 1.18], [-2.1, 1.18]]) {
      const leg = add(new THREE.CylinderGeometry(0.035, 0.04, len, 6), M.iron, Math.cos(ang) * 0.26, 0.45, Math.sin(ang) * 0.26, g);
      leg.rotation.z = Math.cos(ang) * 0.48; leg.rotation.x = -Math.sin(ang) * 0.48;
    }
  }
  return { root: g, gun };
}

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- world ----------
const DECK = 0;
const world = new THREE.Group(); scene.add(world);

// Vast red-ochre outback ground
const ground = add(new THREE.PlaneGeometry(1400, 1400), M.dirt, 0, 0, 0, world, { cast: false });
ground.rotation.x = -Math.PI / 2;

// Golden wheat field patches helper
const wheatStalks = [];
function addWheatPatch(cx, cz, w, d, count, seed = 1) {
  const r = P.rng(seed);
  for (let i = 0; i < count; i++) {
    const x = cx + (r() - 0.5) * w, z = cz + (r() - 0.5) * d;
    const h = 0.65 + r() * 0.4;
    const s = add(box(0.085, h, 0.075), i % 3 === 0 ? M.wheatDark : M.wheat, x, h / 2, z, world, { cast: false });
    s.rotation.y = r() * Math.PI;
    s.userData.baseRot = (r() - 0.5) * 0.14;
    s.userData.phase = r() * 6.28;
    wheatStalks.push(s);
  }
}
// Main wheat field (hook, invasion, payoff)
addWheatPatch(-2.2, -4.5, 16, 10, 95, 101);
addWheatPatch(3.2, -6.5, 12, 8, 55, 102);
// Payoff golden wheat hill
const payoffHill = add(new THREE.SphereGeometry(3.8, 16, 10), M.wheat, 0, -2.5, -5.5, world, { cast: false });
payoffHill.scale.set(1.2, 0.9, 1.0);

// Timber fence line in main wheat field (pivoted panels topple during invasion!)
const fencePanels = [];
for (let i = 0; i < 6; i++) {
  const fx = -7.5 + i * 3.0;
  const p = new THREE.Group(); p.position.set(fx, 0, -2.2); world.add(p);
  add(box(0.16, 1.25, 0.16), M.beam, -1.5, 0.625, 0, p);
  add(box(3.0, 0.14, 0.12), M.plank, 0, 0.98, 0, p);
  add(box(3.0, 0.14, 0.12), M.plank, 0, 0.52, 0, p);
  fencePanels.push(p);
}

// === ZONE 2: FARMHOUSE & WINDMILL (x=-26, z=0) ===
const farm = new THREE.Group(); farm.position.set(-26, 0, -4.5); world.add(farm);
add(tbox(6.2, 3.2, 4.6, 2), M.houseWall, 0, 1.6, 0, farm);
const fr = add(new THREE.ConeGeometry(4.6, 2.0, 4), M.roof, 0, 4.2, 0, farm); fr.rotation.y = Math.PI / 4; fr.scale.set(1.15, 1, 0.92);
add(box(1.1, 2.0, 0.15), M.door, 0, 1.0, 2.34, farm);
for (const s of [-1, 1]) add(box(0.95, 0.95, 0.12), M.window, s * 1.9, 1.75, 2.34, farm);
// Windmill next to farmhouse
const wm = new THREE.Group(); wm.position.set(-19.5, 0, -6.5); world.add(wm);
for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
  const leg = add(box(0.18, 6.8, 0.18), M.beamDark, sx * 0.65, 3.3, sz * 0.65, wm);
  leg.rotation.z = sx * 0.11; leg.rotation.x = -sz * 0.11;
}
add(box(0.7, 0.5, 0.7), M.iron, 0, 6.8, 0, wm);
const wmRotor = new THREE.Group(); wmRotor.position.set(0, 6.8, 0.55); wm.add(wmRotor);
for (let i = 0; i < 6; i++) {
  const b = new THREE.Group(); b.rotation.z = i * Math.PI / 3; wmRotor.add(b);
  add(box(0.32, 1.6, 0.08), M.metal, 0, 1.05, 0, b);
}
addWheatPatch(-25, -2.5, 12, 3.5, 36, 202);

// === ZONE 3: COMMAND POST (x=28, z=0) ===
const cmd = new THREE.Group(); cmd.position.set(28, 0, 0); world.add(cmd);
add(tbox(10, 0.35, 6.5, 2), M.plank, 0, 0.175, 0, cmd);
// flag pole
add(new THREE.CylinderGeometry(0.08, 0.09, 6.5, 8), M.beamDark, -3.8, 3.25, -2.5, cmd);
const flagCloth = add(new THREE.PlaneGeometry(2.2, 1.35, 6, 4), M.flag, -2.7, 5.75, -2.5, cmd);
flagCloth.userData.cloth = flagCloth.geometry.attributes.position.array.slice();
// AMMO crates
for (const [x, y, z, r] of [[2.8, 0.75, -1.5, 0.12], [2.8, 1.55, -1.5, -0.08], [3.7, 0.75, -1.1, 0.25], [-2.2, 0.75, -1.4, -0.2]]) {
  const cr = add(box(0.85, 0.85, 0.85), M.ammo, x, y, z, cmd); cr.rotation.y = r;
}
// Two tripod Lewis guns on display
makeLewisGun(cmd, -1.1, 0.35, 0.9, -0.3);
makeLewisGun(cmd, 1.4, 0.35, 0.9, -0.45);

// === ZONE 4: WATERING DAM / AMBUSH (x=0, z=-34) ===
const damZ = -34;
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2c6c8c') }, shal: { value: new THREE.Color('#5aaec4') }, glint: { value: new THREE.Color('#effaff') } };
const waterMat = new THREE.ShaderMaterial({
  uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...waterU }, fog: true,
  vertexShader: `#include <fog_pars_vertex>
    varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`,
  fragmentShader: `#include <fog_pars_fragment>
    uniform float t; uniform vec3 deep, shal, glint; varying vec3 vW;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
    void main(){ vec2 p = vW.xz*vec2(.35,.22) + vec2(0., -t*.25);
      float n = noise(p) * .6 + noise(p*2.3 + 7.) * .4;
      vec3 c = mix(deep, shal, .35 + .4*n);
      float streak = smoothstep(.72, .78, noise(vW.xz*vec2(.8,.2) + vec2(0., -t*.6)));
      c = mix(c, glint, streak*.7);
      gl_FragColor = vec4(c,1.);
      #include <fog_fragment>
    }`,
});
const pond = new THREE.Mesh(new THREE.CircleGeometry(6.8, 28), waterMat);
pond.rotation.x = -Math.PI / 2; pond.position.set(1.5, 0.04, damZ - 1.5); pond.userData.nd = waterNd; pond.receiveShadow = false; scene.add(pond);
// sandbag barricade + ambush gun
for (let i = 0; i < 4; i++) {
  for (let r = 0; r < 2; r++) {
    const sb = add(new THREE.SphereGeometry(0.42, 10, 8), M.sandbag, -4.4 + (r * 0.15), 0.25 + r * 0.35, damZ - 1.5 + i * 0.72, world);
    sb.scale.set(0.85, 0.55, 1.15);
  }
}
const ambushGun = makeLewisGun(world, -3.7, 0, damZ - 0.15, 0);

// === ZONE 5: DIRT TRACK & 1930s ARMY TRUCK (z=30) ===
const trackZ = 30;
const track = add(new THREE.PlaneGeometry(140, 6.2), M.track, 0, 0.02, trackZ, world, { cast: false });
track.rotation.x = -Math.PI / 2;

const truckGroup = new THREE.Group(); truckGroup.position.set(0, 0, trackZ); scene.add(truckGroup);
const truckBody = new THREE.Group(); truckGroup.add(truckBody);
// chassis + flatbed
add(box(4.8, 0.25, 2.0), M.oliveDark, 0, 0.72, 0, truckBody);
add(box(2.7, 0.22, 2.1), M.plank, -0.95, 0.92, 0, truckBody);
// side rails
for (const sz of [-1, 1]) add(box(2.7, 0.48, 0.14), M.olive, -0.95, 1.2, sz * 0.98, truckBody);
add(box(0.14, 0.48, 2.1), M.olive, -2.28, 1.2, 0, truckBody);
// cab + hood
add(box(1.35, 1.35, 1.9), M.olive, 1.0, 1.5, 0, truckBody);
add(box(0.12, 0.58, 1.6), M.window, 1.64, 1.72, 0, truckBody);
add(box(1.15, 0.78, 1.45), M.olive, 1.98, 1.18, 0, truckBody);
// headlights
for (const sz of [-0.52, 0.52]) add(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 10), M.wheat, 2.55, 1.2, sz, truckBody).rotation.z = Math.PI / 2;
// mounted gun in truck bed
const truckGun = makeLewisGun(truckBody, -0.65, 1.02, 0, 0, true);
// wheels
const truckWheels = [];
for (const [wx, wz] of [[-1.4, -1.08], [-1.4, 1.08], [1.75, -1.08], [1.75, 1.08]]) {
  const wh = add(new THREE.CylinderGeometry(0.48, 0.48, 0.34, 14), M.tire, wx, 0.48, wz, truckGroup);
  wh.rotation.x = Math.PI / 2;
  truckWheels.push(wh);
}

// === ZONE 6: BLUEPRINT TACTICAL STAGE (x=0, z=72) ===
const bpZ = 72;
const bpFloor = add(new THREE.PlaneGeometry(54, 54), M.blueprint, 0, 0.03, bpZ, world, { cast: false });
bpFloor.rotation.x = -Math.PI / 2;

// === OUTBACK TREES, HILLS, MESAS, CLOUDS ===
function gumTree(x, z, h = 6.5) {
  const g = new THREE.Group(); g.position.set(x, 0, z); world.add(g);
  const t = add(new THREE.CylinderGeometry(0.18, 0.28, h * 0.72, 7), M.trunk, 0, h * 0.36, 0, g); t.rotation.z = 0.06;
  const c1 = add(new THREE.SphereGeometry(2.1, 10, 8), M.gumLeaf, 0.2, h * 0.78, 0, g); c1.scale.set(1.2, 0.65, 1.1);
  const c2 = add(new THREE.SphereGeometry(1.5, 10, 8), M.gumLeaf, -0.9, h * 0.7, 0.4, g); c2.scale.set(1.0, 0.6, 1.0);
}
const rt = P.rng(77);
for (let i = 0; i < 28; i++) {
  const x = (rt() - 0.5) * 140, z = (rt() - 0.5) * 110;
  if (Math.abs(z) < 8 && Math.abs(x) < 38) continue;
  if (Math.abs(z - trackZ) < 6) continue;
  if (Math.abs(z - damZ) < 10 && Math.abs(x) < 14) continue;
  if (Math.abs(z - bpZ) < 28 && Math.abs(x) < 28) continue;
  gumTree(x, z, 5.5 + rt() * 3.5);
}
// distant red hills & flat-topped mesas
for (let i = 0; i < 16; i++) {
  const a = rt() * Math.PI * 2, d = 140 + rt() * 160;
  const h = add(new THREE.SphereGeometry(35 + rt() * 45, 16, 10), i % 2 ? M.hill : M.hillFar, Math.cos(a) * d, -14, Math.sin(a) * d, world, { cast: false });
  h.scale.set(1.3, 0.45 + rt() * 0.25, 1.1);
}
for (let i = 0; i < 8; i++) {
  const a = rt() * Math.PI * 2, d = 260 + rt() * 140, hh = 32 + rt() * 28, r_ = 38 + rt() * 30;
  add(new THREE.CylinderGeometry(r_ * 0.78, r_, hh, 7), M.mesa, Math.cos(a) * d, hh / 2 - 2, Math.sin(a) * d, world, { cast: false });
}

// clouds
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 14; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 580 + r() * 240; m.position.set(Math.cos(a) * d, 110 + r() * 150, Math.sin(a) * d); m.scale.setScalar(150 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// ---------- cards ----------
const CW = 450, CH = 750, CM = 2.25;
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.55));
class Card {
  constructor() {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 2.2 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.1 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;
      if (card) ds = 1e4;
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9);
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<16;i++){ float fi = float(i); float r = sqrt((fi+.5)/16.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }` }));
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  waterU.deep.value.set(L.waterDeep); waterU.shal.value.set(L.waterShal); waterU.glint.value.set(L.glint);
}
function placeSun(L, focus) {
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function worldState(S, f) {
  // gentle wind sway on wheat
  for (const w of wheatStalks) w.rotation.z = w.userData.baseRot + Math.sin(f * 0.08 + w.userData.phase) * 0.08;
  // spinning windmill
  wmRotor.rotation.z = -f * 0.04;
  // waving flag at command post
  const pa = flagCloth.geometry.attributes.position, base = flagCloth.userData.cloth;
  for (let i = 0; i < pa.count; i++) { const x = base[i * 3], y = base[i * 3 + 1]; pa.setZ(i, Math.sin(f * 0.16 + x * 2.5 + y * 1.2) * 0.12 * (x + 1.1)); }
  pa.needsUpdate = true;
  // toppling fence panels in invasion
  fencePanels.forEach((p, i) => {
    const k = Math.min(1, Math.max(0, (S.fenceFall || 0) * 1.5 - i * 0.14));
    p.rotation.x = k * k * 1.45;
  });
  // ambush gun recoil
  ambushGun.gun.position.x = S.gunRecoil ? -S.gunRecoil * 0.14 : 0;
  // army truck animation
  truckGroup.visible = !!S.showTruck;
  truckGroup.position.x = S.truckX || 0;
  truckBody.position.y = S.truckBounce || 0;
  truckBody.rotation.z = S.truckRoll || 0;
  for (const wh of truckWheels) wh.rotation.y = -(S.truckX || 0) * 1.8;
  waterU.t.value = f / 30;
}

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false && a.y < 1.5) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? 0) + 0.03, a.z); c.blob.scale.set(1.05 * s, 0.65 * s, 1); }
  });
}

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip || o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  const D = dofAt(f);
  inkU.px.value = 2.4; inkU.flash.value = C.flash || 0; inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
