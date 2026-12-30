'use strict';

// =========================================================================
// 5. PROCEDURAL GEOMETRY, PARTICLE BUFFERS & WEB AUDIO SPACE AMBIENCE
// =========================================================================
let rngSeed = 20261229;
function rand() {
  let t = rngSeed += 0x6D2B79F5;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function randGauss() {
  let u = 0, v = 0;
  while (u === 0) u = rand();
  while (v === 0) v = rand();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function buildGalaxyData() {
  const stride = 11, data = new Float32Array(STAR_COUNT * stride);
  let idx = 0;
  function pushStar(r, th, y, w, cr, cg, cb, al, sz, ty, ph) {
    if (idx >= STAR_COUNT) return;
    const o = idx * stride;
    data[o]=r; data[o+1]=th; data[o+2]=y; data[o+3]=w;
    data[o+4]=cr; data[o+5]=cg; data[o+6]=cb; data[o+7]=al;
    data[o+8]=sz; data[o+9]=ty; data[o+10]=ph; idx++;
  }
  for (let i = 0; i < 16000; i++) {
    const r = Math.pow(rand(), 1.85) * 10.5, cm = Math.exp(-r / 3.0), g = i < 420;
    pushStar(r, rand() * Math.PI * 2, randGauss() * (2.9 * Math.exp(-r / 6.5) + 0.45) * 0.55, galacticOmega(r),
      1.0, 0.78 + 0.19 * cm + (rand() - 0.5) * 0.08, 0.45 + 0.40 * cm + (rand() - 0.5) * 0.10,
      g ? (0.14 + 0.16 * cm) : (0.38 + 0.42 * cm), g ? (3.2 + rand() * 3.0) : (0.75 + Math.pow(rand(), 2.2) * 1.35), 0.0, rand());
  }
  for (let i = 0; i < 10000; i++) {
    const al = Math.max(-13.8, Math.min(13.8, randGauss() * 5.6)), tp = 1 - 0.35 * Math.abs(al) / 13.8, ac = randGauss() * 1.95 * tp;
    const r = Math.hypot(al, ac), w = rand(), s = i < 240;
    pushStar(r, BAR_ANGLE + Math.atan2(ac, al), randGauss() * 1.15 * tp, galacticOmega(r),
      1.0, 0.80 + w * 0.14, 0.48 + w * 0.24, s ? 0.11 : (0.34 + rand() * 0.36), s ? (3.0 + rand() * 2.5) : (0.75 + Math.pow(rand(), 2.0) * 1.25), 0.0, rand());
  }
  const armCounts = [11500, 11500, 5500, 5500];
  for (let a = 0; a < 4; a++) {
    const arm = ARMS[a];
    for (let i = 0; i < armCounts[a]; i++) {
      const t = Math.pow(rand(), 0.82), r = 10.2 + t * 41.8;
      const th = arm.startAngle - SPIRAL_K * Math.log(r / SPIRAL_R0) + randGauss() * (arm.major ? 0.16 : 0.21) * (0.75 + 0.55 * t);
      const ob = rand() < (arm.major ? 0.08 : 0.045), oB = Math.min(1.0, (r - 9.0) / 14.0), bb = arm.major ? 0.88 : 0.72, mw = rand();
      let cr = (0.52 + 0.42 * mw) * oB + (1 - oB), cg = (0.72 + 0.24 * mw) * oB + 0.86 * (1 - oB), cb = (0.95 + 0.05 * mw) * oB + 0.65 * (1 - oB);
      if (ob) { cr = 0.58; cg = 0.82; cb = 1.0; } else { cr = cr * bb + 0.95 * (1 - bb); cg = cg * bb + 0.92 * (1 - bb); }
      const hz = i < (arm.major ? 220 : 90);
      pushStar(r, th, randGauss() * (0.42 + 0.35 * t), galacticOmega(r), cr, cg, cb,
        (hz ? 0.085 : (ob ? 0.82 : (0.30 + rand() * 0.38))) * (1 - 0.45 * Math.pow(t, 1.8)) * (arm.major ? 1.0 : 0.74),
        hz ? (3.2 + rand() * 2.8) : (ob ? (1.50 + rand() * 0.85) : (0.68 + Math.pow(rand(), 2.1) * 1.15)), 2.0, rand());
    }
  }
  for (let i = 0; i < 2000; i++) {
    const t = rand(), r = 23.2 + t * 7.8;
    pushStar(r, -2.9 * Math.log(r / SUN_RADIUS) + randGauss() * 0.095, randGauss() * 0.38, galacticOmega(r),
      0.68 + rand() * 0.28, 0.84 + rand() * 0.14, 1.0, (0.28 + rand() * 0.36) * Math.sin(Math.PI * t), 0.75 + Math.pow(rand(), 2.0) * 1.1, 2.0, rand());
  }
  const clumps = [
    { r: landmarkById.orion.r, th: landmarkById.orion.theta0, y: landmarkById.orion.y, rad: 1.0 },
    { r: landmarkById.eagle.r, th: landmarkById.eagle.theta0, y: landmarkById.eagle.y, rad: 1.3 },
    { r: landmarkById.carina.r, th: landmarkById.carina.theta0, y: landmarkById.carina.y, rad: 1.5 },
    { r: landmarkById.lagoon.r, th: landmarkById.lagoon.theta0, y: landmarkById.lagoon.y, rad: 1.1 }
  ];
  for (let c = 4; c < 48; c++) {
    const arm = ARMS[rand() < 0.68 ? (rand() < 0.5 ? 0 : 1) : (rand() < 0.5 ? 2 : 3)], r = 13.5 + Math.pow(rand(), 0.9) * 33.5;
    clumps.push({ r, th: arm.startAngle - SPIRAL_K * Math.log(r / SPIRAL_R0) + randGauss() * 0.08, y: randGauss() * 0.22, rad: 0.75 + rand() * 1.1 });
  }
  for (let i = 0; i < 3500; i++) {
    const cl = clumps[i % clumps.length], r = Math.max(8.0, cl.r + randGauss() * cl.rad), h = rand(), puff = (i % 5 === 0);
    pushStar(r, cl.th + (randGauss() * cl.rad) / Math.max(cl.r, 5.0), cl.y + randGauss() * 0.25, galacticOmega(r),
      1.0, 0.28 + h * 0.30, 0.58 + h * 0.28, puff ? (0.16 + rand() * 0.14) : (0.45 + rand() * 0.40), puff ? (2.8 + rand() * 2.5) : (0.95 + rand() * 1.25), 2.0, rand());
  }
  // Omega Centauri & M13 Globular Mini-Clusters
  const lmById = (id) => LANDMARKS.find(x => x.id === id);
  for (const clLM of [lmById('omega'), lmById('m13')]) {
    for (let i = 0; i < 320; i++) {
      const d = Math.pow(rand(), 1.9) * 1.35, phi = rand() * Math.PI * 2, ct = rand() * 2 - 1, st = Math.sqrt(Math.max(0, 1 - ct * ct));
      const sx = clLM.pos0[0] + d * st * Math.cos(phi), sy = clLM.pos0[1] + d * ct, sz = clLM.pos0[2] + d * st * Math.sin(phi);
      pushStar(Math.hypot(sx, sz), xzToTheta(sx, sz), sy, clLM.omega, 1.0, 0.86 + rand() * 0.12, 0.62 + rand() * 0.28, 0.45 + 0.45 * (1 - d / 1.35), 0.75 + rand() * 0.9, 3.0, 0.5);
    }
  }
  while (idx < STAR_COUNT) {
    if (idx > STAR_COUNT - 2000) {
      const r = Math.pow(rand(), 0.72) * 58.0;
      pushStar(r, rand() * Math.PI * 2, randGauss() * (4.5 + 0.14 * r), galacticOmega(r), 0.85 + rand() * 0.15, 0.82 + rand() * 0.14, 0.78 + rand() * 0.20, 0.14 + rand() * 0.18, 0.60 + rand() * 0.75, 1.0, rand());
    } else {
      const r = 3.5 + Math.pow(rand(), 0.85) * 51.0, w = rand();
      pushStar(r, rand() * Math.PI * 2, randGauss() * (0.65 + 0.015 * r), galacticOmega(r), 0.78 + w * 0.20, 0.82 + w * 0.12, 0.88 - w * 0.18, (0.16 + rand() * 0.22) * (1 - 0.55 * (r / 55.0)), 0.62 + Math.pow(rand(), 2.2) * 0.95, 1.0, rand());
    }
  }
  return data;
}

// Generate 80,000 star particles for 5 REAL observed galaxies in our universe!
function buildUniverseGalaxyData(uid) {
  if (uid === 'our') { rngSeed = 20261229; return buildGalaxyData(); }
  rngSeed = uid === 'antennae' ? 77101 : (uid === 'm87' ? 77202 : (uid === 'hoag' ? 77303 : 77404));
  const stride = 11, data = new Float32Array(STAR_COUNT * stride);
  let idx = 0;
  function pushStar(r, th, y, w, cr, cg, cb, al, sz, ty, ph) {
    if (idx >= STAR_COUNT) return;
    const o = idx * stride;
    data[o]=r; data[o+1]=th; data[o+2]=y; data[o+3]=w;
    data[o+4]=cr; data[o+5]=cg; data[o+6]=cb; data[o+7]=al;
    data[o+8]=sz; data[o+9]=ty; data[o+10]=ph; idx++;
  }

  if (uid === 'antennae') {
    // REAL: Antennae Galaxies (NGC 4038 & NGC 4039) — colliding spirals + sweeping tidal tails + pink H II starbursts
    for (let g = 0; g < 2; g++) {
      const cx = g === 0 ? -13 : 13, cz = g === 0 ? -6 : 6, cy = g === 0 ? 2.0 : -2.0;
      for (let i = 0; i < 30000; i++) {
        const isCore = i < 7500;
        let lx, ly, lz, cr, cg, cb, al, sz;
        if (isCore) {
          const r = Math.pow(rand(), 1.8) * 8.5, a = rand() * Math.PI * 2;
          lx = Math.cos(a) * r; ly = randGauss() * 2.0; lz = Math.sin(a) * r;
          cr = 1.0; cg = 0.84; cb = 0.56;
          al = 0.45 + 0.45 * Math.exp(-r / 3.5); sz = 0.85 + rand() * 1.4;
        } else {
          const arm = (i % 2) * Math.PI, t = Math.pow(rand(), 0.78), r = 4.2 + t * 28.0;
          const a = arm + (g === 0 ? 2.7 : -2.5) * Math.log(r / 4.2) + randGauss() * 0.25;
          lx = Math.cos(a) * r; ly = randGauss() * (0.7 + 1.6 * t) + (g === 0 ? 1 : -1) * Math.sin(a) * t * 4.5; lz = Math.sin(a) * r;
          const pink = rand() < 0.16;
          cr = pink ? 1.0 : 0.66; cg = pink ? 0.36 : 0.80; cb = pink ? 0.68 : 1.0;
          al = (pink ? 0.78 : 0.36) * (1 - 0.35 * t); sz = pink ? (1.4 + rand() * 1.5) : (0.7 + rand() * 1.1);
        }
        const wx = cx + lx, wz = cz + lz, rr = Math.hypot(wx, wz);
        pushStar(rr, xzToTheta(wx, wz), cy + ly, galacticOmega(rr) * 0.7, cr, cg, cb, al, sz, 1.0, rand());
      }
    }
    // Iconic long curved "antennae" tidal tails
    while (idx < STAR_COUNT) {
      const s = (idx % 2 === 0) ? 1 : -1, t = rand(), r = 22 + t * 46;
      const th = (s > 0 ? 0.45 : 3.59) - 2.1 * t + randGauss() * 0.14;
      pushStar(r, th, s * t * 13 + randGauss() * 1.8, galacticOmega(r) * 0.6, 0.76, 0.84, 1.0, 0.32 * (1 - 0.58 * t), 0.75 + rand() * 1.25, 1.0, rand());
    }
  } else if (uid === 'm87') {
    // REAL: Messier 87 — Giant Golden Elliptical Galaxy + Famous 5,000-ly Blue-White Relativistic Jet!
    for (let i = 0; i < 11000; i++) {
      // Real one-sided relativistic jet (Doppler-beamed toward observer) + fainter counter-jet
      const isMain = i < 9500, sign = isMain ? 1 : -1;
      const t = Math.pow(rand(), 0.88), dist = 1.6 + t * (isMain ? 54.0 : 22.0);
      const cone = 0.40 + t * 2.6, rOff = Math.abs(randGauss()) * cone, ang = rand() * Math.PI * 2;
      // Tilt jet along ~32° angle for dramatic 3D view
      const lx = rOff * Math.cos(ang), ly = sign * dist, lz = rOff * Math.sin(ang);
      const tilt = 0.56, ct = Math.cos(tilt), st = Math.sin(tilt);
      const wx = lx * ct + ly * st, wy = -lx * st + ly * ct, wz = lz;
      const hot = Math.exp(-t * 2.0);
      pushStar(Math.hypot(wx, wz), xzToTheta(wx, wz), wy, 0.002, 0.55 + 0.45 * hot, 0.82 + 0.18 * hot, 1.0, (isMain ? 0.35 + 0.55 * hot : 0.14) * (1 - 0.4 * t), 1.1 + rand() * 2.0, 1.0, rand());
    }
    // Massive golden-amber 3D elliptical galaxy spheroid (~69,000 stars + globular cluster knots)
    while (idx < STAR_COUNT) {
      const u = rand() * 2 - 1, phi = rand() * Math.PI * 2, s = Math.sqrt(Math.max(0, 1 - u * u));
      const r3 = Math.pow(rand(), 1.95) * 44.0, cm = Math.exp(-r3 / 9.0);
      const wx = r3 * s * Math.cos(phi) * 1.12, wy = r3 * u * 0.86, wz = r3 * s * Math.sin(phi);
      const gc = rand() < 0.03;
      pushStar(Math.hypot(wx, wz), xzToTheta(wx, wz), wy, galacticOmega(Math.max(r3, 2.0)) * 0.28,
        1.0, 0.78 + 0.18 * cm, 0.46 + 0.36 * cm, (gc ? 0.78 : (0.18 + 0.55 * cm)), gc ? (1.4 + rand() * 1.1) : (0.72 + rand() * 1.35), 1.0, rand());
    }
  } else if (uid === 'hoag') {
    // REAL: Hoag's Object (PGC 54559) — Golden Spherical Core + Dark Gap + Detached Blue-White Ring!
    for (let i = 0; i < 24000; i++) {
      const u = rand() * 2 - 1, phi = rand() * Math.PI * 2, s = Math.sqrt(Math.max(0, 1 - u * u));
      const r3 = Math.pow(rand(), 1.8) * 11.5, cm = Math.exp(-r3 / 4.2);
      const wx = r3 * s * Math.cos(phi), wy = r3 * u * 0.88, wz = r3 * s * Math.sin(phi);
      pushStar(Math.hypot(wx, wz), xzToTheta(wx, wz), wy, galacticOmega(Math.max(r3, 1.5)),
        1.0, 0.84 + 0.14 * cm, 0.48 + 0.36 * cm, 0.34 + 0.50 * cm, 0.8 + rand() * 1.5, 0.0, rand());
    }
    for (let i = 0; i < 50000; i++) {
      const r = Math.max(24, 36.5 + randGauss() * 4.0), th = rand() * Math.PI * 2;
      const knot = Math.sin(th * 6.0) * 0.5 + 0.5, pink = rand() < 0.08;
      pushStar(r, th, randGauss() * 0.80, galacticOmega(r),
        pink ? 1.0 : (0.54 + rand() * 0.38), pink ? 0.40 : (0.76 + rand() * 0.22), pink ? 0.74 : 1.0,
        (0.32 + 0.42 * knot) * (pink ? 1.2 : 1.0), pink ? (1.5 + rand() * 1.6) : (0.75 + rand() * 1.25), 1.0, rand());
    }
    while (idx < STAR_COUNT) {
      const r = 12 + rand() * 46;
      pushStar(r, rand() * Math.PI * 2, randGauss() * 2.5, galacticOmega(r), 0.72, 0.80, 0.94, 0.10 + rand() * 0.14, 0.65 + rand() * 0.8, 1.0, rand());
    }
  } else {
    // REAL: Whirlpool Galaxy (M51a & Companion NGC 5195) — Grand-Design 2-Arm Spiral + Golden Companion!
    for (let i = 0; i < 15000; i++) {
      const r = Math.pow(rand(), 1.8) * 9.5, cm = Math.exp(-r / 3.5);
      pushStar(r, rand() * Math.PI * 2, randGauss() * (2.2 * Math.exp(-r / 6) + 0.4), galacticOmega(r), 1.0, 0.84 + 0.14 * cm, 0.56 + 0.34 * cm, 0.38 + 0.48 * cm, 0.8 + rand() * 1.4, 0.0, rand());
    }
    for (let i = 0; i < 51000; i++) {
      // Two razor-sharp grand-design spiral arms studded with pink H II star-forming knots
      const arm = (i % 2) * Math.PI, t = Math.pow(rand(), 0.80), r = 7.5 + t * 38.0;
      const th = arm - 3.6 * Math.log(r / 7.5) + randGauss() * (0.12 + 0.09 * t);
      const pink = rand() < 0.12;
      pushStar(r, th, randGauss() * (0.42 + 0.3 * t), galacticOmega(r),
        pink ? 1.0 : (0.58 + rand() * 0.36), pink ? 0.34 : (0.78 + rand() * 0.20), pink ? 0.68 : 1.0,
        (pink ? 0.76 : (0.34 + rand() * 0.36)) * (1 - 0.38 * t), pink ? (1.4 + rand() * 1.5) : (0.72 + rand() * 1.15), 2.0, rand());
    }
    // Companion galaxy NGC 5195 sitting at the outer tip of one spiral arm!
    const cx = 36.0, cz = 22.0;
    while (idx < STAR_COUNT) {
      const r = Math.pow(rand(), 1.6) * 10.5, a = rand() * Math.PI * 2, cm = Math.exp(-r / 3.8);
      const wx = cx + Math.cos(a) * r, wz = cz + Math.sin(a) * r, rr = Math.hypot(wx, wz);
      pushStar(rr, xzToTheta(wx, wz), randGauss() * 2.2, OMEGA_PATTERN, 1.0, 0.82 + 0.14 * cm, 0.52 + 0.30 * cm, 0.32 + 0.45 * cm, 0.75 + rand() * 1.35, 1.0, rand());
    }
  }
  return data;
}

// Extragalactic Cosmic Web filaments connecting the 5 real observed galaxies
function buildMultiverseWeb() {
  const count = 2600, stride = 9, data = new Float32Array(count * stride);
  for (let i = 0; i < count; i++) {
    const o = i * stride;
    if (i < 1600) {
      // Filaments bridging pairs of Universe Bubbles
      const uA = UNIVERSES[i % UNIVERSES.length], uB = UNIVERSES[(i + 1 + (i % 3)) % UNIVERSES.length];
      const t = rand(), arc = Math.sin(t * Math.PI) * 8.0;
      data[o]   = uA.bubblePos[0] + (uB.bubblePos[0] - uA.bubblePos[0]) * t + randGauss() * 2.4;
      data[o+1] = uA.bubblePos[1] + (uB.bubblePos[1] - uA.bubblePos[1]) * t + arc + randGauss() * 2.4;
      data[o+2] = uA.bubblePos[2] + (uB.bubblePos[2] - uA.bubblePos[2]) * t + randGauss() * 2.4;
      data[o+3] = (uA.bubbleCol[0] + uB.bubbleCol[0]) * 0.5;
      data[o+4] = (uA.bubbleCol[1] + uB.bubbleCol[1]) * 0.5;
      data[o+5] = (uA.bubbleCol[2] + uB.bubbleCol[2]) * 0.5;
      data[o+6] = 0.16 + rand() * 0.30; data[o+7] = 1.1 + rand() * 1.8; data[o+8] = 1.0;
    } else {
      // Ambient quantum foam particles
      const r = 15 + rand() * 85, u = rand() * 2 - 1, phi = rand() * Math.PI * 2, s = Math.sqrt(Math.max(0, 1 - u * u));
      data[o] = r*s*Math.cos(phi); data[o+1] = r*u; data[o+2] = r*s*Math.sin(phi);
      data[o+3] = 0.65; data[o+4] = 0.78; data[o+5] = 1.0; data[o+6] = 0.12 + rand() * 0.22; data[o+7] = 1.0 + rand() * 1.5; data[o+8] = 1.0;
    }
  }
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  return { vb, count };
}

// Dark molecular dust lanes hugging the inner edge of the 4 spiral arms
function buildDustLanes() {
  const data = new Float32Array(DUST_COUNT * 5);
  for (let i = 0; i < DUST_COUNT; i++) {
    const arm = ARMS[i % 4];
    const t = Math.pow(rand(), 0.85), r = 10.5 + t * 38.0;
    // Offset slightly inward (leading edge of arm)
    const th = arm.startAngle - SPIRAL_K * Math.log(r / SPIRAL_R0) + 0.075 + randGauss() * 0.075;
    const o = i * 5;
    data[o] = r; data[o+1] = th; data[o+2] = randGauss() * 0.24;
    data[o+3] = (arm.major ? 0.34 : 0.20) * (1.0 - 0.5 * t);
    data[o+4] = 2.6 + rand() * 2.8;
  }
  const vb = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  return vb;
}

// Satellite Galaxies (LMC, SMC) & Andromeda Galaxy (M31) in Local Group
function buildSatelliteGalaxies() {
  const stride = 9; // pos(3) + col(4) + size(1) + band(1)
  const data = new Float32Array(SAT_GAL_COUNT * stride);
  let idx = 0;
  function push(x, y, z, cr, cg, cb, al, sz) {
    if (idx >= SAT_GAL_COUNT) return;
    const o = idx * stride;
    data[o]=x; data[o+1]=y; data[o+2]=z; data[o+3]=cr; data[o+4]=cg; data[o+5]=cb; data[o+6]=al; data[o+7]=sz; data[o+8]=1.0; idx++;
  }
  // 1. LMC (1,800 stars)
  const lmc = LANDMARKS.find(x => x.id === 'lmc').pos0;
  for (let i = 0; i < 1800; i++) {
    const r = Math.pow(rand(), 1.4) * 11.5, a = rand() * Math.PI * 2;
    const x = lmc[0] + Math.cos(a) * r * 1.25 + randGauss() * 1.4;
    const y = lmc[1] + randGauss() * 2.4;
    const z = lmc[2] + Math.sin(a) * r * 0.75 + randGauss() * 1.4;
    const pink = rand() < 0.06;
    push(x, y, z, pink ? 1.0 : 0.74, pink ? 0.45 : 0.85, pink ? 0.78 : 1.0, 0.24 + rand() * 0.36, 1.0 + rand() * 1.8);
  }
  // 2. SMC (900 stars)
  const smc = LANDMARKS.find(x => x.id === 'smc').pos0;
  for (let i = 0; i < 900; i++) {
    const r = Math.pow(rand(), 1.3) * 6.8, a = rand() * Math.PI * 2;
    push(smc[0] + Math.cos(a) * r + randGauss(), smc[1] + randGauss() * 2.2, smc[2] + Math.sin(a) * r + randGauss(), 0.75, 0.84, 1.0, 0.22 + rand() * 0.32, 0.9 + rand() * 1.5);
  }
  // 3. Andromeda Galaxy M31 (6,300 stars — grand tilted spiral!)
  const m31 = LANDMARKS.find(x => x.id === 'andromeda').pos0;
  const tx = 0.62, tz = -0.45, cx = Math.cos(tx), sx = Math.sin(tx), cz = Math.cos(tz), sz = Math.sin(tz);
  while (idx < SAT_GAL_COUNT) {
    const isCore = idx < 2700 + 2100;
    let lx, ly, lz, cr, cg, cb, al, pSz;
    if (isCore) {
      const r = Math.pow(rand(), 1.8) * 14.0, a = rand() * Math.PI * 2;
      lx = Math.cos(a) * r; ly = randGauss() * (2.6 * Math.exp(-r / 6.0) + 0.4); lz = Math.sin(a) * r;
      cr = 1.0; cg = 0.84; cb = 0.58; al = 0.32 + 0.45 * Math.exp(-r / 5.0); pSz = 1.2 + rand() * 2.0;
    } else {
      const arm = (idx % 2) * Math.PI, t = Math.pow(rand(), 0.85), r = 7.0 + t * 38.0;
      const a = arm + 3.2 * Math.log(r / 7.0) + randGauss() * 0.24;
      lx = Math.cos(a) * r; ly = randGauss() * 0.75; lz = Math.sin(a) * r;
      cr = 0.72 + rand() * 0.25; cg = 0.84 + rand() * 0.14; cb = 1.0; al = (0.24 + rand() * 0.32) * (1 - 0.5 * t); pSz = 1.0 + rand() * 1.6;
    }
    // Tilt Andromeda in 3D
    const y1 = ly * cx - lz * sx, z1 = ly * sx + lz * cx;
    const x2 = lx * cz - y1 * sz, y2 = lx * sz + y1 * cz;
    push(m31[0] + x2, m31[1] + y2, m31[2] + z1, cr, cg, cb, al, pSz);
  }
  const vb = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  return vb;
}

function buildBackgroundStars() {
  const stride = 9, data = new Float32Array(BG_STAR_COUNT * stride);
  const tilt = 60.2 * Math.PI / 180, ct = Math.cos(tilt), st = Math.sin(tilt);
  for (let i = 0; i < BG_STAR_COUNT; i++) {
    const o = i * stride, rad = 420 + rand() * 160;
    if (i < 2400) {
      const u = rand() * 2 - 1, phi = rand() * Math.PI * 2, s = Math.sqrt(Math.max(0, 1 - u * u)), tint = rand();
      data[o]=rad*s*Math.cos(phi); data[o+1]=rad*u; data[o+2]=rad*s*Math.sin(phi);
      data[o+3]=0.76+tint*0.24; data[o+4]=0.82+tint*0.16; data[o+5]=0.92+(1-tint)*0.08;
      data[o+6]=0.24+Math.pow(rand(),2)*0.60; data[o+7]=1.1+Math.pow(rand(),2.5)*2.0; data[o+8]=0.0;
    } else {
      const phi = rand() * Math.PI * 2, lat = randGauss() * 0.13;
      const x0 = rad*Math.cos(lat)*Math.cos(phi), y0 = rad*Math.sin(lat), z0 = rad*Math.cos(lat)*Math.sin(phi);
      const wc = Math.exp(-Math.pow(angleDiff(phi, 1.2), 2) * 1.6);
      data[o]=x0; data[o+1]=y0*ct-z0*st; data[o+2]=y0*st+z0*ct;
      data[o+3]=0.70+0.30*wc; data[o+4]=0.76+0.16*wc; data[o+5]=0.95-0.22*wc;
      data[o+6]=(0.09+0.16*wc)*Math.exp(-lat*lat*28); data[o+7]=1.4+rand()*2.2; data[o+8]=1.0;
    }
  }
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  return vb;
}

function buildSolarBelts() {
  const stride = 8, data = new Float32Array(BELT_PARTICLE_COUNT * stride);
  let idx = 0;
  function push(r, th, y, w, cr, cg, cb, sz) {
    if (idx >= BELT_PARTICLE_COUNT) return;
    const o = idx * stride; data[o]=r; data[o+1]=th; data[o+2]=y; data[o+3]=w; data[o+4]=cr; data[o+5]=cg; data[o+6]=cb; data[o+7]=sz; idx++;
  }
  for (let i = 0; i < 3000; i++) {
    const r = Math.min(36.0, Math.max(27.2, 28.4 + Math.abs(randGauss()) * 2.2 + rand() * 4.5));
    const s = 0.58 + rand() * 0.26;
    push(r, rand() * Math.PI * 2, randGauss() * 0.75, (Math.PI * 2) / (1150 + (r - 27) * 155), s, s * 0.93, s * 0.86, 0.75 + Math.pow(rand(), 2) * 1.6);
  }
  const jup = solarBodyById.jupiter, jW = (Math.PI * 2) / jup.periodDays;
  const jM0 = ((jup.L0Deg - jup.ascDeg - jup.argDeg) * Math.PI / 180) + (jup.ascDeg + jup.argDeg) * Math.PI / 180;
  for (let i = 0; i < 900; i++) {
    const sign = (i % 2 === 0) ? 1 : -1;
    push(jup.a + randGauss() * 1.6, jM0 + sign * (Math.PI / 3) + randGauss() * 0.22, randGauss() * 1.15, jW, 0.78, 0.72, 0.64, 0.8 + rand() * 1.3);
  }
  while (idx < BELT_PARTICLE_COUNT) {
    const r = 88.0 + Math.pow(rand(), 0.85) * 36.0, icy = rand();
    push(r, rand() * Math.PI * 2, randGauss() * (2.2 + (r - 88) * 0.08), (Math.PI * 2) / (72000 + (r - 88) * 2100), 0.58 + icy * 0.28, 0.70 + icy * 0.22, 0.88 + icy * 0.12, 0.85 + Math.pow(rand(), 2) * 1.75);
  }
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  return vb;
}

function buildOortCloud() {
  const stride = 9, data = new Float32Array(OORT_COUNT * stride);
  for (let i = 0; i < OORT_COUNT; i++) {
    const u = rand() * 2 - 1, phi = rand() * Math.PI * 2, s = Math.sqrt(Math.max(0, 1 - u * u));
    const r = 132 + Math.pow(rand(), 0.75) * 72;
    const o = i * stride;
    data[o]=r*s*Math.cos(phi); data[o+1]=r*u; data[o+2]=r*s*Math.sin(phi);
    data[o+3]=0.68; data[o+4]=0.82; data[o+5]=0.98; data[o+6]=0.14+rand()*0.22; data[o+7]=1.1+rand()*1.5; data[o+8]=1.0;
  }
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  return vb;
}

function buildSolarWind() {
  const data = new Float32Array(SOLAR_WIND_COUNT * 4);
  for (let i = 0; i < SOLAR_WIND_COUNT; i++) {
    const phi = rand() * Math.PI * 2, lat = randGauss() * 0.22;
    const o = i * 4;
    data[o] = Math.cos(lat) * Math.cos(phi); data[o+1] = Math.sin(lat); data[o+2] = Math.cos(lat) * Math.sin(phi); data[o+3] = rand();
  }
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  return vb;
}

function buildCometTail() {
  const data = new Float32Array(COMET_TAIL_COUNT * 4);
  for (let i = 0; i < COMET_TAIL_COUNT; i++) {
    const o = i * 4; data[o]=rand(); data[o+1]=randGauss()*0.55; data[o+2]=randGauss()*0.55; data[o+3]=(i%2===0)?1.0:0.0;
  }
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  return vb;
}

function buildSphere(latSegs, lonSegs) {
  const verts = [], indices = [];
  for (let y = 0; y <= latSegs; y++) {
    const phi = (y / latSegs) * Math.PI, sp = Math.sin(phi), cp = Math.cos(phi);
    for (let x = 0; x <= lonSegs; x++) {
      const th = (x / lonSegs) * Math.PI * 2, nx = sp * Math.cos(th), ny = cp, nz = sp * Math.sin(th);
      verts.push(nx, ny, nz, nx, ny, nz);
    }
  }
  for (let y = 0; y < latSegs; y++) for (let x = 0; x < lonSegs; x++) {
    const i0 = y * (lonSegs + 1) + x, i1 = i0 + lonSegs + 1;
    indices.push(i0, i1, i0 + 1, i0 + 1, i1, i1 + 1);
  }
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
  return { vb, ib, count: indices.length };
}

function buildRing(innerR, outerR, segs) {
  const verts = [], indices = [];
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
    verts.push(ca * innerR, 0, sa * innerR, 0, i / segs, ca * outerR, 0, sa * outerR, 1, i / segs);
  }
  for (let i = 0; i < segs; i++) { const k = i * 2; indices.push(k, k+1, k+2, k+1, k+3, k+2); }
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
  return { vb, ib, count: indices.length };
}

function buildKeplerOrbitLine(body, segs) {
  const pts = new Float32Array(segs * 3);
  for (let i = 0; i < segs; i++) {
    const p = keplerPoint(body.a, body.e || 0, body.inclDeg, body.ascDeg, body.argDeg, (i / segs) * Math.PI * 2);
    pts[i*3]=p[0]; pts[i*3+1]=p[1]; pts[i*3+2]=p[2];
  }
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
  return { vb, count: segs };
}

function buildUnitCircleLine(segs) {
  const pts = new Float32Array(segs * 3);
  for (let i = 0; i < segs; i++) { const a = (i / segs) * Math.PI * 2; pts[i*3]=Math.cos(a); pts[i*3+1]=0; pts[i*3+2]=-Math.sin(a); }
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
  return { vb, count: segs };
}

function buildLaniakeaFlow() {
  const count = 4500, stride = 12, data = new Float32Array(count * stride);
  const rep = FLOW_NODES[0].pos, us = FLOW_NODES[1].pos, vir = FLOW_NODES[2].pos, att = FLOW_NODES[3].pos, sha = FLOW_NODES[4].pos;
  // 60 curved 3D Laniakea galaxy-stream filaments
  const streams = [];
  for (let s = 0; s < 60; s++) {
    const spreadX = randGauss() * 14, spreadY = randGauss() * 16, spreadZ = randGauss() * 14;
    const toShapley = s % 2 === 0;
    const start = [rep[0] + spreadX * 1.4, rep[1] + spreadY * 1.3, rep[2] + spreadZ * 1.4];
    const mid = [
      (s % 3 === 0 ? us[0] : vir[0]) + spreadX * 0.9,
      (s % 3 === 0 ? us[1] : vir[1]) + spreadY * 1.1,
      (s % 3 === 0 ? us[2] : vir[2]) + spreadZ * 0.9
    ];
    const end = toShapley
      ? [sha[0] + randGauss() * 7, sha[1] + randGauss() * 7, sha[2] + randGauss() * 7]
      : [att[0] + randGauss() * 6, att[1] + randGauss() * 6, att[2] + randGauss() * 6];
    streams.push({ start, mid, end, spd: 0.65 + rand() * 0.7 });
  }
  for (let i = 0; i < count; i++) {
    const st = streams[i % streams.length], o = i * stride;
    data[o]   = st.start[0]; data[o+1] = st.start[1]; data[o+2] = st.start[2];
    data[o+3] = st.mid[0];   data[o+4] = st.mid[1];   data[o+5] = st.mid[2];
    data[o+6] = st.end[0];   data[o+7] = st.end[1];   data[o+8] = st.end[2];
    data[o+9] = rand(); data[o+10] = 0.85 + Math.pow(rand(), 2.0) * 1.9; data[o+11] = st.spd;
  }
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  return { vb, count };
}

function buildPolyLine(ptsArr) {
  const flat = new Float32Array(ptsArr.length * 3);
  for (let i = 0; i < ptsArr.length; i++) { flat[i*3]=ptsArr[i][0]; flat[i*3+1]=ptsArr[i][1]; flat[i*3+2]=ptsArr[i][2]; }
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, flat, gl.STATIC_DRAW);
  return { vb, count: ptsArr.length };
}

const galaxyBuffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, galaxyBuffer); gl.bufferData(gl.ARRAY_BUFFER, buildGalaxyData(), gl.STATIC_DRAW);
const dustBuffer = buildDustLanes();
const satGalBuffer = buildSatelliteGalaxies();
const multiverseWeb = buildMultiverseWeb();
const laniakeaFlow = buildLaniakeaFlow();
const flowSpineLine = buildPolyLine(FLOW_NODES.map(n => n.pos));
const andromedaVecLine = buildPolyLine([[0, 0, 0], landmarkById.andromeda.pos0]);
const bgBuffer = buildBackgroundStars();
const beltBuffer = buildSolarBelts();
const oortBuffer = buildOortCloud();
const windBuffer = buildSolarWind();
const cometTailBuffer = buildCometTail();
const sphereMesh = buildSphere(44, 60);
const saturnRingMesh = buildRing(solarBodyById.saturn.ringInner, solarBodyById.saturn.ringOuter, 144);
const uranusRingMesh = buildRing(solarBodyById.uranus.ringInner, solarBodyById.uranus.ringOuter, 96);
const jupiterRingMesh = buildRing(solarBodyById.jupiter.ringInner, solarBodyById.jupiter.ringOuter, 96);
const haumeaRingMesh = buildRing(solarBodyById.haumea.ringInner, solarBodyById.haumea.ringOuter, 72);
const unitCircleLine = buildUnitCircleLine(120);
const coronaQuadBuffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, coronaQuadBuffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);

const orbitLines = [];
for (const b of SOLAR_BODIES) if (b.a > 0 && !b.parentId) orbitLines.push({ body: b, line: buildKeplerOrbitLine(b, b.id === 'halley' ? 220 : 168) });

// Shader Locations
const gLoc = { a_polar: gl.getAttribLocation(galaxyProg,'a_polar'), a_color: gl.getAttribLocation(galaxyProg,'a_color'), a_meta: gl.getAttribLocation(galaxyProg,'a_meta'), u_mvp: gl.getUniformLocation(galaxyProg,'u_mvp'), u_time: gl.getUniformLocation(galaxyProg,'u_time'), u_pixelRatio: gl.getUniformLocation(galaxyProg,'u_pixelRatio'), u_camDist: gl.getUniformLocation(galaxyProg,'u_camDist'), u_globalAlpha: gl.getUniformLocation(galaxyProg,'u_globalAlpha') };
const dLoc = { a_polar: gl.getAttribLocation(dustProg,'a_polar'), a_size: gl.getAttribLocation(dustProg,'a_size'), u_mvp: gl.getUniformLocation(dustProg,'u_mvp'), u_time: gl.getUniformLocation(dustProg,'u_time'), u_pixelRatio: gl.getUniformLocation(dustProg,'u_pixelRatio'), u_globalAlpha: gl.getUniformLocation(dustProg,'u_globalAlpha') };
const bLoc = { a_pos: gl.getAttribLocation(bgProg,'a_pos'), a_col: gl.getAttribLocation(bgProg,'a_col'), a_size: gl.getAttribLocation(bgProg,'a_size'), a_band: gl.getAttribLocation(bgProg,'a_band'), u_mvp: gl.getUniformLocation(bgProg,'u_mvp'), u_pixelRatio: gl.getUniformLocation(bgProg,'u_pixelRatio'), u_bandAlpha: gl.getUniformLocation(bgProg,'u_bandAlpha') };
const pLoc = { a_pos: gl.getAttribLocation(planetProg,'a_pos'), a_norm: gl.getAttribLocation(planetProg,'a_norm'), u_mvp: gl.getUniformLocation(planetProg,'u_mvp'), u_model: gl.getUniformLocation(planetProg,'u_model'), u_bodyType: gl.getUniformLocation(planetProg,'u_bodyType'), u_time: gl.getUniformLocation(planetProg,'u_time'), u_camPos: gl.getUniformLocation(planetProg,'u_camPos'), u_tint: gl.getUniformLocation(planetProg,'u_tint'), u_alpha: gl.getUniformLocation(planetProg,'u_alpha'), u_eclipseCasterPos: gl.getUniformLocation(planetProg,'u_eclipseCasterPos'), u_eclipseCasterR: gl.getUniformLocation(planetProg,'u_eclipseCasterR') };
const rLoc = { a_pos: gl.getAttribLocation(ringProg,'a_pos'), a_uv: gl.getAttribLocation(ringProg,'a_uv'), u_mvp: gl.getUniformLocation(ringProg,'u_mvp'), u_model: gl.getUniformLocation(ringProg,'u_model'), u_planetPos: gl.getUniformLocation(ringProg,'u_planetPos'), u_planetRadius: gl.getUniformLocation(ringProg,'u_planetRadius'), u_ringStyle: gl.getUniformLocation(ringProg,'u_ringStyle'), u_alpha: gl.getUniformLocation(ringProg,'u_alpha') };
const shLoc = { a_pos: gl.getAttribLocation(shellProg,'a_pos'), a_norm: gl.getAttribLocation(shellProg,'a_norm'), u_mvp: gl.getUniformLocation(shellProg,'u_mvp'), u_model: gl.getUniformLocation(shellProg,'u_model'), u_camPos: gl.getUniformLocation(shellProg,'u_camPos'), u_color: gl.getUniformLocation(shellProg,'u_color') };
const lLoc = { a_pos: gl.getAttribLocation(lineProg,'a_pos'), u_mvp: gl.getUniformLocation(lineProg,'u_mvp'), u_color: gl.getUniformLocation(lineProg,'u_color') };
const cLoc = { a_quad: gl.getAttribLocation(coronaProg,'a_quad'), u_proj: gl.getUniformLocation(coronaProg,'u_proj'), u_view: gl.getUniformLocation(coronaProg,'u_view'), u_scale: gl.getUniformLocation(coronaProg,'u_scale'), u_alpha: gl.getUniformLocation(coronaProg,'u_alpha'), u_time: gl.getUniformLocation(coronaProg,'u_time') };
const btLoc = { a_ast: gl.getAttribLocation(beltProg,'a_ast'), a_col: gl.getAttribLocation(beltProg,'a_col'), u_mvp: gl.getUniformLocation(beltProg,'u_mvp'), u_days: gl.getUniformLocation(beltProg,'u_days'), u_pixelRatio: gl.getUniformLocation(beltProg,'u_pixelRatio'), u_alpha: gl.getUniformLocation(beltProg,'u_alpha') };
const wLoc = { a_wind: gl.getAttribLocation(windProg,'a_wind'), u_mvp: gl.getUniformLocation(windProg,'u_mvp'), u_earthPos: gl.getUniformLocation(windProg,'u_earthPos'), u_time: gl.getUniformLocation(windProg,'u_time'), u_pixelRatio: gl.getUniformLocation(windProg,'u_pixelRatio'), u_alpha: gl.getUniformLocation(windProg,'u_alpha') };
const cmLoc = { a_tail: gl.getAttribLocation(cometProg,'a_tail'), u_mvp: gl.getUniformLocation(cometProg,'u_mvp'), u_cometPos: gl.getUniformLocation(cometProg,'u_cometPos'), u_velDir: gl.getUniformLocation(cometProg,'u_velDir'), u_time: gl.getUniformLocation(cometProg,'u_time'), u_pixelRatio: gl.getUniformLocation(cometProg,'u_pixelRatio'), u_alpha: gl.getUniformLocation(cometProg,'u_alpha') };
const bhLoc = { a_quad: gl.getAttribLocation(bhProg,'a_quad'), u_res: gl.getUniformLocation(bhProg,'u_res'), u_camPos: gl.getUniformLocation(bhProg,'u_camPos'), u_camRight: gl.getUniformLocation(bhProg,'u_camRight'), u_camUp: gl.getUniformLocation(bhProg,'u_camUp'), u_camFwd: gl.getUniformLocation(bhProg,'u_camFwd'), u_time: gl.getUniformLocation(bhProg,'u_time'), u_diskColA: gl.getUniformLocation(bhProg,'u_diskColA'), u_diskColB: gl.getUniformLocation(bhProg,'u_diskColB'), u_diskBright: gl.getUniformLocation(bhProg,'u_diskBright'), u_jetPower: gl.getUniformLocation(bhProg,'u_jetPower'), u_spinDir: gl.getUniformLocation(bhProg,'u_spinDir'), u_alpha: gl.getUniformLocation(bhProg,'u_alpha') };
const flLoc = { a_start: gl.getAttribLocation(flowProg,'a_start'), a_ctrl: gl.getAttribLocation(flowProg,'a_ctrl'), a_end: gl.getAttribLocation(flowProg,'a_end'), a_meta: gl.getAttribLocation(flowProg,'a_meta'), u_mvp: gl.getUniformLocation(flowProg,'u_mvp'), u_time: gl.getUniformLocation(flowProg,'u_time'), u_pixelRatio: gl.getUniformLocation(flowProg,'u_pixelRatio'), u_alpha: gl.getUniformLocation(flowProg,'u_alpha') };
