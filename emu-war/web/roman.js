FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };
FACE.smug = { eye: ["lid", "lid"], brow: [2, -2], mouth: "grin" };
FACE.tired = { eye: ["dash", "dash"], brow: [-3, 3], mouth: "frown" };
FACE.angry = { eye: ["slit", "slit"], brow: [5, -4], mouth: "o" };
FACE.sad = { eye: ["lid", "lid"], brow: [-3, 2], mouth: "frown" };

// ---------------- 1932 Outback / Emu War Cast ----------------
const BRASS = "#d9a845", LEATHER = "#6e4326";
export const OUTFITS = {
  aussie:   { tunic: "#8c7a48", skin: "#f4c7a0", slouch: true, belt: "#5a3a22", moustache: "#5a3b26", boots: "#4a3220" },
  aussieB:  { tunic: "#827242", skin: "#eac09a", slouch: true, belt: "#5a3a22", boots: "#4a3220" },
  aussieC:  { tunic: "#94804e", skin: "#e0b08a", slouch: true, belt: "#5a3a22", moustache: "#3a2518", boots: "#4a3220" },
  minister: { tunic: "#384152", skin: "#f5ccb0", tie: "#b8282b", shirt: "#f4f1e8", bowler: true, stout: true, moustache: "#524840", boots: "#232024" },
  farmerA:  { tunic: "#4b7499", skin: "#f0be96", straw: true, apron: "#6e4c2e", boots: "#4a3220" },
  farmerB:  { tunic: "#b88a58", skin: "#e6b48c", straw: true, bandana: "#b8322f", moustache: "#5a3a20", stout: true, boots: "#4a3220" },
};

const drawSlouchHat = (p, H, cx, hc, light, thick, ow, u) => {
  const brimY = hc - H.b * 0.44;
  // crown behind/above brim
  const cr = [[cx - H.a * 0.72, brimY + 2 * u], [cx - H.a * 0.56, brimY - H.b * 0.62], [cx, brimY - H.b * 0.76], [cx + H.a * 0.56, brimY - H.b * 0.62], [cx + H.a * 0.72, brimY + 2 * u]];
  p.shadedFill(cr, "#756338", "#4d4024", light, H.a * 0.7, 0.35);
  p.inkRing(cr, ow * 0.85, thick);
  // pugaree band
  p.band([[cx - H.a * 0.7, brimY - 4 * u], [cx + H.a * 0.7, brimY - 4 * u]], "#a8925a", 10 * u, 1.8 * u, "round");
  // wide slouch brim: turned up dramatically on the left side!
  const brim = [
    [cx - H.a * 1.18, brimY - H.b * 0.42],
    [cx - H.a * 0.72, brimY - 2 * u],
    [cx + H.a * 1.38, brimY + 4 * u],
    [cx + H.a * 1.3, brimY + 18 * u],
    [cx - H.a * 0.82, brimY + 14 * u],
    [cx - H.a * 1.24, brimY - H.b * 0.28],
  ];
  p.shadedFill(brim, "#6e5c34", "#463a20", light, H.a * 1.2, 0.3);
  p.inkRing(brim, ow * 0.85, thick);
  // brass rising-sun badge on the turned-up brim
  p.dot(cx - H.a * 0.9, brimY - H.b * 0.2, 6.5 * u, BRASS);
  p.dot(cx - H.a * 0.9, brimY - H.b * 0.2, 3 * u, "#fff3c4");
};

const drawStrawHat = (p, H, cx, hc, light, thick, ow, u) => {
  const brimY = hc - H.b * 0.46;
  const br = ellPts(cx, brimY + 4 * u, H.a * 1.48, H.b * 0.22, 0, 360, 0, 36);
  p.shadedFill(br, "#d8b464", "#9e7c36", light, H.a * 1.4, 0.3);
  p.inkRing(br, ow * 0.85, thick);
  const cr = ellPts(cx, brimY, H.a * 0.82, H.b * 0.62, 180, 360, 0, 32);
  p.shadedFill(cr, "#e0be6e", "#a8863c", light, H.a * 0.8, 0.35);
  p.inkRing(cr, ow * 0.85, thick);
  p.band([[cx - H.a * 0.8, brimY - 4 * u], [cx + H.a * 0.8, brimY - 4 * u]], "#8c3a2c", 9 * u, 1.5 * u, "round");
};

const drawBowler = (p, H, cx, hc, light, thick, ow, u) => {
  const brimY = hc - H.b * 0.46;
  const cr = ellPts(cx, brimY, H.a * 0.86, H.b * 0.72, 180, 360, 0, 36);
  p.shadedFill(cr, "#2d3038", "#17181d", light, H.a * 0.8, 0.35);
  p.inkRing(cr, ow * 0.9, thick);
  p.band([[cx - H.a * 0.84, brimY - 4 * u], [cx + H.a * 0.84, brimY - 4 * u]], "#1a1b20", 8 * u, 1.5 * u, "round");
  const br = ellPts(cx, brimY + 4 * u, H.a * 1.18, H.b * 0.16, 0, 360, 0, 32);
  p.shadedFill(br, "#333640", "#181a20", light, H.a * 1.1, 0.3);
  p.inkRing(br, ow * 0.85, thick);
};

/** front-facing cartoon human character. */
export const romanFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? (OUTFITS[key] || OUTFITS.aussie) : key;
  const {
    expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3,
    L = "hang", R = "hang", tilt = 0, headTilt = 0,
    bob = 0, nohelmet = false, light = rad(-120), step = 0, flag = false,
  } = opts;
  const lid = lidOf(blink), skin = O.skin ?? SKIN;
  const H = headBlob(seed, 118, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.14 : 1.08, legsL = 1.38, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const legCol = mix(O.tunic, INK, 0.58), armCol = mix(O.tunic, INK, 0.45);
  p.rot = null;
  // ---- legs ----
  for (const side of [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 34 * (step ? 1 : 0);
    const hx = cx + side * 16 * u, fx = cx + side * 22 * u, fy = sole - 4 * u - up;
    p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), 6.2 * u, legCol);
    const boot = O.boots || "#4a3220";
    p.stroke([[fx - side * 4 * u, fy], [fx + side * 14 * u, fy + 0.5 * u]], 8 * u + 3, INK);
    p.stroke([[fx - side * 4 * u, fy], [fx + side * 14 * u, fy + 0.5 * u]], 8 * u, boot);
  }
  // ---- upper body ----
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: (0.42 * W) / 1.06 * (O.stout ? 1.15 : 1), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.19 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "salute": return { pts: [s, [X(26), s[1] - 0.16 * HH], [cx + side * (H.a * 0.72), hc - 0.34 * H.b]], front: true };
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.1 * HH]], front: false, finger: true };
      case "up": return { pts: [s, [X(14), s[1] - 0.32 * HH], [X(24), s[1] - 0.78 * HH]], front: false };
      case "wave": return { pts: [s, [X(18), s[1] - 0.22 * HH], [X(30 + 14 * Math.sin(opts.wv || 0)), s[1] - 0.65 * HH]], front: false };
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]], front: false };
      case "belly": return { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
      case "temple": return { pts: [s, [X(26), s[1] + 0.02 * HH], [cx + side * (H.a + 8 * u), hc - 0.1 * HH]], front: true };
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false };
      case "thumb": return { pts: [s, [X(20), s[1] + 0.12 * HH], [X(44), s[1] - 0.12 * HH]], front: false, thumb: true };
      case "hold": return { pts: [s, [X(14), s[1] + 0.2 * HH], [X(32), s[1] + 0.05 * HH]], front: true };
      case "flag": return { pts: [s, [X(18), s[1] - 0.15 * HH], [X(34), s[1] - 0.45 * HH]], front: true, flag: true };
      case "mop": return { pts: [s, [X(22), s[1] - 0.18 * HH], [cx + side * 0.1 * H.a, hc - 0.35 * H.b]], front: true };
      case "cross": return { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true };
      default: return { pts: [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]], front: false };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  const drawArm = (a) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.4 * u, armCol);
    const [hx, hy] = a.pts[2];
    p.dot(hx, hy, 5.5 * u);
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u); }
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - cx) * 5 * u, hy - 14 * u]], 2.8 * u);
    if (a.flag || flag) {
      const px = hx, py = hy;
      p.band([[px, py + 45 * u], [px, py - 115 * u]], "#6a4a2a", 3.2 * u, 1.2 * u, "round");
      const wv = Math.sin(opts.wv || 0) * 10 * u;
      p.poly([[px, py - 112 * u], [px + 85 * u, py - 102 * u + wv], [px + 80 * u, py - 52 * u + wv * 0.7], [px, py - 58 * u]], "#f7f5f0", 2.2 * u);
    }
  };
  for (const a of arms) if (!a.front) drawArm(a);
  // pants / coat tails
  const sk = [[tcx - 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 0.96 * T.a, torsoBot + 0.28 * HH], [tcx - 0.96 * T.a, torsoBot + 0.28 * HH]];
  p.gradFill(sk, O.tunic, mul(O.tunic, SH_CLOTH), light); p.poly(sk, null, ow * 0.8);
  // torso
  p.gradFill(tp, O.tunic, mul(O.tunic, SH_CLOTH), light);
  p.clip(tp, () => {
    if (O.shirt) {
      p.poly([[tcx - 0.25 * T.a, chin - 0.05 * HH], [tcx + 0.25 * T.a, chin - 0.05 * HH], [tcx, chin + 0.42 * HH]], O.shirt, 1.5 * u);
      p.poly([[tcx - 4 * u, chin + 0.05 * HH], [tcx + 4 * u, chin + 0.05 * HH], [tcx + 6 * u, chin + 0.48 * HH], [tcx, chin + 0.56 * HH], [tcx - 6 * u, chin + 0.48 * HH]], O.tie || "#b8282b", 1.2 * u);
    }
    if (O.belt) {
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.24 * HH], [tcx + 1.4 * T.a, torsoBot - 0.24 * HH]], O.belt, 0.08 * HH, 1.6 * u);
      p.poly(rrect(tcx - 8 * u, torsoBot - 0.3 * HH, tcx + 8 * u, torsoBot - 0.18 * HH, 2 * u), BRASS, 1.4 * u);
      // cross strap
      p.band([[tcx - 0.72 * T.a, chin - 0.05 * HH], [tcx + 0.65 * T.a, torsoBot - 0.22 * HH]], O.belt, 0.06 * HH, 1.4 * u);
      // brass buttons
      for (let i = 0; i < 3; i++) p.dot(tcx, chin + (0.22 + i * 0.22) * HH, 2.5 * u, BRASS);
    }
    if (O.apron) {
      p.poly([[tcx - 0.58 * T.a, torsoBot - 0.28 * HH], [tcx + 0.58 * T.a, torsoBot - 0.28 * HH], [tcx + 0.66 * T.a, torsoBot + 0.26 * HH], [tcx - 0.66 * T.a, torsoBot + 0.26 * HH]], O.apron, 1.6 * u);
      p.band([[tcx - 0.52 * T.a, chin + 0.05 * HH], [tcx - 0.52 * T.a, torsoBot - 0.26 * HH]], O.apron, 0.05 * HH, 1.2 * u);
      p.band([[tcx + 0.52 * T.a, chin + 0.05 * HH], [tcx + 0.52 * T.a, torsoBot - 0.26 * HH]], O.apron, 0.05 * HH, 1.2 * u);
    }
    if (O.bandana) {
      p.poly([[tcx - 0.55 * T.a, chin - 0.02 * HH], [tcx + 0.55 * T.a, chin - 0.02 * HH], [tcx, chin + 0.26 * HH]], O.bandana, 1.6 * u);
    }
  });
  p.inkRing(tp, ow, thick);
  for (const a of arms) if (a.front) drawArm(a);
  // ---- head ----
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  const hp = blobPts(cx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (O.slouch && !nohelmet) drawSlouchHat(p, H, cx, hc, light, thick, ow, u);
  else if (O.straw && !nohelmet) drawStrawHat(p, H, cx, hc, light, thick, ow, u);
  else if (O.bowler && !nohelmet) drawBowler(p, H, cx, hc, light, thick, ow, u);
  faceFront(p, cx, hc, W, expr, facing, look, lid, !!(O.slouch || O.straw || O.bowler), skin, O.moustache, !!O.stout);
  p.rot = null;
};

/** Cartoon Emu card on 600x1000 canvas, feet planted at y=975. */
export const emuCard = (p, opts = {}) => {
  const {
    step = 0, facing = 1, bob = 0, neckTilt = 0, expr = "smug",
    blink = 0, run = false, ninja = false, wheat = false, dizzy = false,
    seed = 1, light = rad(-120),
  } = opts;
  const cx = 300, sole = 975, u = 2.4;
  const dir = facing >= 0 ? 1 : -1;
  const thick = thickAngle(light), ow = 10;
  p.rot = null;

  const g = p.g;
  g.save();
  if (dir < 0) { g.translate(600, 0); g.scale(-1, 1); }

  const bodyX = cx - (run ? 24 : 0), bodyY = 585 - bob * 160;
  const hipY = bodyY + 115;

  // ---- long skinny emu legs ----
  for (const s of [-1, 1]) {
    const ph = (step + (s > 0 ? 0.5 : 0)) % 1;
    const lift = Math.max(0, Math.sin(ph * Math.PI * 2)) * (run ? 130 : 48) * (step ? 1 : 0);
    const swing = Math.sin(ph * Math.PI * 2) * (run ? 120 : 38) * (step ? 1 : 0);
    const hx = bodyX + s * 28, fx = bodyX + s * 18 + swing, fy = sole - 8 - lift;
    const kx = (hx + fx) / 2 - (run ? 38 : 24), ky = (hipY + fy) / 2 - 10;
    p.stroke([[hx, hipY], [kx, ky], [fx, fy]], 14 + 4, INK);
    p.stroke([[hx, hipY], [kx, ky], [fx, fy]], 14, "#574a40");
    // 3-toed emu foot
    p.stroke([[fx - 12, fy], [fx + 38, fy + 2]], 10, "#473c33");
    p.stroke([[fx - 4, fy], [fx + 28, fy - 12]], 8, "#473c33");
  }

  // ---- shaggy tail feathers ----
  const tail = [
    [bodyX - 115, bodyY - 20],
    [bodyX - 185, bodyY + 20],
    [bodyX - 165, bodyY + 85],
    [bodyX - 110, bodyY + 125],
    [bodyX - 60, bodyY + 60],
  ];
  p.shadedFill(tail, "#4a3b32", "#2d231d", light, 90, 0.35);
  p.inkRing(tail, ow * 0.9, thick);

  // ---- plump shaggy body ----
  const B = { a: 148, b: 122, nTop: 2.3, nBot: 1.9, egg: -0.18, asym: 0.05, rot: run ? 0.22 : -0.05, noise: 0.02, seed: seed + 3 };
  const bp = blobPts(bodyX, bodyY, B);
  p.shadedFill(bp, "#665244", "#3d3027", light, 145, 0.35);
  p.clip(bp, () => {
    // layered feather texture arcs
    for (let row = 0; row < 5; row++) {
      for (let col = -3; col <= 3; col++) {
        const fx = bodyX + col * 42 + (row % 2) * 20;
        const fy = bodyY - 55 + row * 38;
        p.stroke([[fx - 16, fy], [fx, fy + 18], [fx + 16, fy]], 5, "rgba(35,26,20,0.45)");
      }
    }
    p.ell(bodyX + 20, bodyY - 55, 80, 35, "rgba(255,245,220,0.12)", 0);
  });
  p.inkRing(bp, ow, thick);

  // ---- tall curved neck + head ----
  const nLean = (run ? 98 : 30) + neckTilt * 4;
  const nx0 = bodyX + 68, ny0 = bodyY - 40;
  const nx1 = nx0 + nLean * 0.5, ny1 = ny0 - 150;
  const hx = nx0 + nLean, hy = (run ? ny0 - 205 : ny0 - 265) + Math.abs(neckTilt) * 2;
  const neckPts = curve([nx0, ny0], [nx1, ny1], [hx, hy]);
  p.stroke(neckPts, 48 + ow * 1.3, INK);
  p.stroke(neckPts, 48, "#6e5c4e");
  p.stroke(neckPts, 24, "#857262");

  // blue-gray emu neck cheek patch
  p.ell(hx - 4, hy + 18, 22, 26, "#6a8096", 0);

  // shaggy crown tuft feathers
  p.poly([[hx - 28, hy - 34], [hx - 42, hy - 68], [hx - 14, hy - 48], [hx - 10, hy - 78], [hx + 6, hy - 46], [hx + 18, hy - 66], [hx + 18, hy - 30]], "#382e28", 6);

  // head oval
  const headP = ellPts(hx + 6, hy, 44, 38, 0, 360, 0, 32);
  p.shadedFill(headP, "#7a685a", "#4a3e34", light, 44, 0.35);
  p.inkRing(headP, ow * 0.85, thick);

  // ---- ninja headband (for Shot 10!) ----
  if (ninja) {
    p.band([[hx - 40, hy - 18], [hx + 46, hy - 14]], "#d92b2b", 18, 4, "round");
    const fl = Math.sin(step * Math.PI * 4) * 18;
    p.poly([[hx - 36, hy - 20], [hx - 98, hy - 42 + fl], [hx - 86, hy - 14 + fl]], "#d92b2b", 5);
    p.poly([[hx - 36, hy - 12], [hx - 115, hy + 6 - fl * 0.8], [hx - 102, hy + 24 - fl * 0.8]], "#b82020", 5);
  }

  // ---- beak ----
  const beak = [[hx + 34, hy - 8], [hx + 98, hy + 6], [hx + 32, hy + 22]];
  p.shadedFill(beak, "#4d4b4a", "#2b2928", light, 35, 0.3);
  p.inkRing(beak, ow * 0.7, thick);
  p.stroke([[hx + 36, hy + 8], [hx + 86, hy + 8]], 4, "#1e1b1a");

  // ---- golden wheat stalk in beak (payoff!) ----
  if (wheat) {
    p.stroke([[hx + 64, hy + 8], [hx + 150, hy - 48]], 7, "#e0b83a");
    for (let i = 0; i < 4; i++) {
      const wx = hx + 110 + i * 13, wy = hy - 22 - i * 8;
      p.ell(wx, wy, 10, 5, "#f2cf4e", 2.5);
      p.ell(wx - 4, wy - 7, 9, 4.5, "#f7dc6f", 2.5);
    }
  }

  // ---- expressive cartoon eye ----
  const ex = hx + 18, ey = hy - 4;
  if (dizzy) {
    p.ell(ex, ey, 14, 14, "#fff", 4);
    p.stroke([[ex - 6, ey - 6], [ex + 6, ey + 6]], 4, INK);
    p.stroke([[ex + 6, ey - 6], [ex - 6, ey + 6]], 4, INK);
    // dizzy stars above head
    for (let i = 0; i < 3; i++) {
      const a = step * Math.PI * 2 + i * 2.09;
      p.dot(hx + Math.cos(a) * 48, hy - 68 + Math.sin(a) * 14, 8, "#ffe04a");
    }
  } else if (blink > 0.4) {
    p.stroke([[ex - 12, ey], [ex + 12, ey]], 6, INK);
  } else {
    p.ell(ex, ey, 14, 14, "#f7b52c", 4);
    p.dot(ex + 4, ey, expr === "shock" ? 4.5 : 7, INK);
    p.dot(ex + 6, ey - 4, 2.8, "#fff");
    if (expr === "smug") {
      p.poly([[ex - 15, ey - 15], [ex + 15, ey - 15], [ex + 15, ey - 2], [ex - 15, ey - 4]], "#6e5c4e", 0);
      p.stroke([[ex - 14, ey - 4], [ex + 15, ey - 2]], 5, INK);
    }
    if (expr === "angry") {
      p.stroke([[ex - 14, ey - 16], [ex + 14, ey - 8]], 6, INK);
    }
  }

  g.restore();
};

/** loose helmet / hat stub for compatibility */
export const helmetCard = (p) => {};

// ---------------- 2D FX cards ----------------
export const fxZ = (p, t) => {
  const g = p.g; g.save(); g.font = "900 120px Arial Black, Arial"; g.lineJoin = "round";
  for (let i = 0; i < 3; i++) {
    const k = (t + i / 3) % 1, x = 220 + i * 70 + Math.sin(k * 6) * 20, y = 700 - k * 500, s = 0.5 + k * 0.7;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - k) * 2.5);
    g.lineWidth = 16; g.strokeStyle = INK; g.strokeText("Z", 0, 0); g.fillStyle = "#ffffff"; g.fillText("Z", 0, 0); g.restore();
  }
  g.restore();
};
export const fxLeaf = (p, col) => { p.poly([[300, 380], [420, 470], [300, 620], [180, 470]], col, 14); p.stroke([[300, 400], [300, 600]], 8); };
export const fxDust = (p, k, col = "#e8c8a0") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 90 + 150 * k; p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12); }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
};
export const fxSmoke = (p, k) => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 0.9 - k * 0.85);
  for (let i = 0; i < 5; i++) {
    const r = 65 + 70 * k, y = 600 - k * 340 - i * 48, x = 300 + Math.sin(k * 6 + i * 1.6) * 45;
    p.ell(x, y, r * (0.7 + i * 0.12), r * 0.55, i % 2 ? "#4a4648" : "#6b6668", 10);
  }
  g.restore();
};
export const fxMuzzle = (p, t = 0) => {
  const pts = [];
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2 + t;
    const r = i % 2 === 0 ? 220 : 85;
    pts.push([300 + Math.cos(a) * r, 500 + Math.sin(a) * r]);
  }
  p.poly(pts, "#ff9d2e", 14);
  p.ell(300, 500, 85, 85, "#fff7b0", 0);
};
export const fxNinja = (p, k) => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2, r = 80 + 170 * k;
    p.ell(300 + Math.cos(a) * r, 500 + Math.sin(a) * r, 105 + 40 * k, 105 + 40 * k, i % 2 ? "#f0ecff" : "#d0c8eb", 12);
  }
  g.restore();
};
export const fxSpeed = (p, t = 0) => {
  for (let i = 0; i < 6; i++) {
    const y = 240 + i * 95 + Math.sin(i * 2.1 + t * 5) * 15;
    const len = 180 + (i % 3) * 90;
    const x0 = 60 + ((t * 420 + i * 130) % 240);
    p.stroke([[x0, y], [x0 + len, y]], 12, "#ffffff");
  }
};
export const fxDrip = (p) => p.ell(300, 500, 40, 64, "#9fd4ff", 10);
export const fxWood = (p) => { p.poly([[200, 420], [400, 400], [420, 560], [230, 600]], "#5b3d22", 14); };
export const headCenter = (seed = 3) => { const H = headBlob(seed, 118, 0), HH = 2 * H.b; return 975 - 1.38 * HH - 1.08 * HH - H.b; };
