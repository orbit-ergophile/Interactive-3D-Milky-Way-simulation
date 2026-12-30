'use strict';

// =========================================================================
// 8. STATE, MULTIVERSE, UI CONTROLS, SEARCH, TOUR & DISTANCE CALCULATOR
// =========================================================================
const GAL_MIN_DIST = 5.5, GAL_MAX_DIST = 340.0;
const SOL_MIN_DIST = 1.45, SOL_MAX_DIST = 235.0;
const BH_MIN_DIST = 4.2, BH_MAX_DIST = 26.0;
const MV_MIN_DIST = 14.0, MV_MAX_DIST = 165.0;
const FLOW_MIN_DIST = 18.0, FLOW_MAX_DIST = 220.0;

let viewMode = 'galaxy'; // 'galaxy' | 'solar' | 'blackhole' | 'multiverse' | 'flow'
let currentUniverse = UNIVERSES[0];
let selectedMVUniverse = UNIVERSES[0];
let solarBlend = 0.0, solarTarget = 0.0;
let bhBlend = 0.0, bhTarget = 0.0;
let mvBlend = 0.0, mvTarget = 0.0;
let flowBlend = 0.0, flowTarget = 0.0;
let activeBH = LANDMARKS[0];
let showOrbits = true, showLabels = true, showGrid = false, trueSizeMode = false;

const cam = { yaw: 0.25, pitch: 0.78, dist: 98.0, target: [0, 0, 0], vYaw: 0, vPitch: 0 };
const solarCam = { yaw: 0.55, pitch: 0.44, dist: 66.0, target: [0, 0, 0], vYaw: 0, vPitch: 0 };
const bhCam = { yaw: 0.4, pitch: 0.22, dist: 12.5, target: [0, 0, 0], vYaw: 0, vPitch: 0 };
const mvCam = { yaw: 0.55, pitch: 0.34, dist: 96.0, target: [0, 0, 0], vYaw: 0, vPitch: 0 };
const flowCam = { yaw: 0.32, pitch: 0.38, dist: 142.0, target: [12, 2, -8], vYaw: 0, vPitch: 0 };

let simTime = 0.0, bhTime = 0.0, flowTime = 0.0;
let solarJ2000Days = dateToJ2000Days(new Date());
let paused = false, galSpeed = 4.8, solarSpeed = 10.0, bhSpeed = 1.0;
let trackedLandmark = null, trackedSolarBody = null, flyAnim = null, currentMVP = null;
let viewportW = window.innerWidth, viewportH = window.innerHeight, pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

function activeCam() {
  if (viewMode === 'solar') return solarCam;
  if (viewMode === 'blackhole') return bhCam;
  if (viewMode === 'multiverse') return mvCam;
  if (viewMode === 'flow') return flowCam;
  return cam;
}
function activeBounds() {
  if (viewMode === 'solar') return [SOL_MIN_DIST, SOL_MAX_DIST];
  if (viewMode === 'blackhole') return [BH_MIN_DIST, BH_MAX_DIST];
  if (viewMode === 'multiverse') return [MV_MIN_DIST, MV_MAX_DIST];
  if (viewMode === 'flow') return [FLOW_MIN_DIST, FLOW_MAX_DIST];
  return [GAL_MIN_DIST, GAL_MAX_DIST];
}
function distToZoomSlider(d, mn, mx) { return (Math.log(mx / Math.max(mn, Math.min(mx, d))) / Math.log(mx / mn)) * 100; }
function zoomSliderToDist(v, mn, mx) { return mx * Math.pow(mn / mx, Math.max(0, Math.min(1, v / 100))); }
function bodyRadius(b) { return trueSizeMode ? b.trueRadius : b.radius; }

function startFlyTo(targetPos, destDist, destPitch, destYaw, trackObj) {
  const ac = activeCam(), [mn, mx] = activeBounds();
  if (viewMode === 'solar') trackedSolarBody = trackObj || null;
  else if (viewMode === 'galaxy') trackedLandmark = trackObj || null;
  flyAnim = {
    mode: viewMode, startTime: performance.now(), duration: 960,
    fromTarget: ac.target.slice(), toTarget: targetPos.slice(),
    fromDist: ac.dist, toDist: Math.max(mn, Math.min(mx, destDist)),
    fromPitch: ac.pitch, toPitch: destPitch != null ? destPitch : ac.pitch,
    fromYaw: ac.yaw, toYaw: destYaw != null ? destYaw : ac.yaw
  };
  ac.vYaw = 0; ac.vPitch = 0;
}

// DOM Elements
const markersLayer = document.getElementById('markers-layer'), jumpBar = document.getElementById('jump-bar'), modeBanner = document.getElementById('mode-banner');
const hudTitle = document.getElementById('hud-title'), hudBadge = document.getElementById('hud-badge'), hudSubtitle = document.getElementById('hud-subtitle');
const timeLabel = document.getElementById('time-label'), timeCounterEl = document.getElementById('time-counter'), orbitCounterEl = document.getElementById('orbit-counter');
const infoPanel = document.getElementById('info-panel'), infoCategory = document.getElementById('info-category'), infoTitle = document.getElementById('info-title');
const metric1Label = document.getElementById('metric1-label'), metric2Label = document.getElementById('metric2-label');
const infoDistEarth = document.getElementById('info-dist-earth'), infoDistGC = document.getElementById('info-dist-gc');
const infoDesc = document.getElementById('info-desc'), infoNote = document.getElementById('info-note');
const enterSolarBtn = document.getElementById('enter-solar-btn'), closeInfoBtn = document.getElementById('close-info');
const speedSlider = document.getElementById('speed-slider'), speedValEl = document.getElementById('speed-val');
const zoomSlider = document.getElementById('zoom-slider'), zoomValEl = document.getElementById('zoom-val');
const pauseBtn = document.getElementById('pause-btn'), gridBtn = document.getElementById('grid-btn');
const orbitsBtn = document.getElementById('orbits-btn'), labelsBtn = document.getElementById('labels-btn');
const scaleBtn = document.getElementById('scale-btn'), datePicker = document.getElementById('date-picker'), scaleBadge = document.getElementById('scale-badge');
const searchInput = document.getElementById('search-input'), searchResults = document.getElementById('search-results');
const multiverseBtn = document.getElementById('multiverse-btn'), flowBtn = document.getElementById('flow-btn');
const tourBtn = document.getElementById('tour-btn'), tourCard = document.getElementById('tour-card'), tourStepEl = document.getElementById('tour-step'), tourTextEl = document.getElementById('tour-text');
const measureBtn = document.getElementById('measure-btn'), measureCard = document.getElementById('measure-card');
const measureA = document.getElementById('measure-a'), measureB = document.getElementById('measure-b');
const audioBtn = document.getElementById('audio-btn');

  let activeIllusType = 'blackhole', bannerTimer = null, markerEls = [], jumpBtns = {}, pendingPortalItem = null;
let galaxyCatFilter = 'featured'; // 'featured' | 'all' | 'bh' | 'star' | 'nebula' | 'cluster' | 'remnant' | 'local'
const BH_LANDMARKS = LANDMARKS.filter(x => x.bh);

function showBanner(msg) {
  modeBanner.textContent = msg; modeBanner.classList.add('show');
  clearTimeout(bannerTimer); bannerTimer = setTimeout(() => modeBanner.classList.remove('show'), 2600);
}
function setActiveJumpButton(id) {
  for (const k in jumpBtns) jumpBtns[k].classList.toggle('active', k === id);
  for (const m of markerEls) m.el.classList.toggle('active', m.item.id === id);
}

function showGalaxyInfoPanel(item) {
  infoCategory.textContent = item.category; infoTitle.textContent = item.name;
  metric1Label.textContent = 'Distance from Earth'; metric2Label.textContent = 'From Galactic Centre';
  infoDistEarth.textContent = item.distEarth; infoDistGC.textContent = item.distGC;
  infoDesc.textContent = item.desc;
  infoNote.textContent = 'Visuals are illustrative; galaxy, dust lanes, and Local Group distances are scaled for visibility. Facts reflect current astronomical estimates.';
  if (item.id === 'solar') {
    pendingPortalItem = { type: 'solar' };
    enterSolarBtn.innerHTML = 'Zoom Inside the Solar System &rarr;';
    enterSolarBtn.classList.add('visible');
  } else if (item.bh) {
    pendingPortalItem = { type: 'blackhole', lm: item };
    enterSolarBtn.innerHTML = 'Inspect Relativistic Black Hole 3D &rarr;';
    enterSolarBtn.classList.add('visible');
  } else {
    pendingPortalItem = null; enterSolarBtn.classList.remove('visible');
  }
  activeIllusType = item.illus || 'disk'; infoPanel.classList.add('open');
}

function showUniverseInfoPanel(u) {
  infoCategory.textContent = u.category; infoTitle.textContent = u.name;
  metric1Label.textContent = u.metric1Label; metric2Label.textContent = u.metric2Label;
  infoDistEarth.textContent = u.metric1; infoDistGC.textContent = u.metric2;
  infoDesc.textContent = u.desc;
  infoNote.textContent = '100% real observed galaxy in our universe; distances and facts reflect current astronomical measurements. 3D visuals are illustrative.';
  pendingPortalItem = { type: 'universe', universe: u };
  enterSolarBtn.innerHTML = `Explore ${u.shortName} &rarr;`;
  enterSolarBtn.classList.add('visible');
  activeIllusType = u.illus || 'spiral_arm'; infoPanel.classList.add('open');
}

function showBlackHoleInfoPanel(lm) {
  infoCategory.textContent = lm.category; infoTitle.textContent = lm.name;
  metric1Label.textContent = 'Estimated Mass'; metric2Label.textContent = 'Event Horizon';
  infoDistEarth.textContent = lm.bh.massLabel; infoDistGC.textContent = lm.bh.eventHorizon;
  infoDesc.textContent = lm.desc;
  infoNote.textContent = 'Real-time Schwarzschild geodesic light-bending shader: drag to see gravitational lensing warp the accretion disk and stars into an Einstein ring. Visuals are illustrative.';
  pendingPortalItem = null; enterSolarBtn.classList.remove('visible');
  activeIllusType = 'blackhole'; infoPanel.classList.add('open');
}

function showSolarInfoPanel(body) {
  infoCategory.textContent = body.category; infoTitle.textContent = body.name;
  metric1Label.textContent = body.metric1Label; metric2Label.textContent = body.metric2Label;
  infoDistEarth.textContent = body.metric1; infoDistGC.textContent = body.metric2;
  infoDesc.textContent = body.desc;
  infoNote.textContent = 'Visuals are illustrative; orbital spacing is compressed so all planets, belts, moons, and probes stay interactive. Planetary alignments use J2000 ephemeris.';
  pendingPortalItem = null; enterSolarBtn.classList.remove('visible');
  activeIllusType = body.illus || 'solarsystem'; infoPanel.classList.add('open');
}

function showFlowNodeInfoPanel(node) {
  infoCategory.textContent = node.category; infoTitle.textContent = node.name;
  metric1Label.textContent = node.metric1Label; metric2Label.textContent = node.metric2Label;
  infoDistEarth.textContent = node.metric1; infoDistGC.textContent = node.metric2;
  infoDesc.textContent = node.desc;
  infoNote.textContent = 'Based on Cosmicflows / Laniakea Supercluster velocity mapping (Tully et al., Hoffman et al.). Positions & flow streamlines are 3D illustrative.';
  pendingPortalItem = null; enterSolarBtn.classList.remove('visible');
  activeIllusType = node.illus || 'spiral_arm'; infoPanel.classList.add('open');
}

function hideInfoPanel() { infoPanel.classList.remove('open'); setActiveJumpButton(null); }

function buildJumpBarAndMarkers() {
  jumpBar.innerHTML = ''; markersLayer.innerHTML = ''; markerEls = []; jumpBtns = {};
  if (viewMode === 'flow') {
    const backBtn = document.createElement('button');
    backBtn.className = 'jump-btn reset-btn'; backBtn.innerHTML = '&larr; Milky Way';
    backBtn.addEventListener('click', () => exitToGalaxy(landmarkById.solar, false));
    jumpBar.appendChild(backBtn);

    const fullBtn = document.createElement('button');
    fullBtn.className = 'jump-btn'; fullBtn.textContent = 'Full Flow Map';
    fullBtn.addEventListener('click', () => { startFlyTo([12, 2, -8], 145, 0.36, 0.32, null); showFlowNodeInfoPanel(FLOW_NODES[1]); setActiveJumpButton('localgroup_us'); });
    jumpBar.appendChild(fullBtn);

    // Quick-jump buttons for inner 3 nested motions too!
    const bEarth = document.createElement('button'); bEarth.className = 'jump-btn';
    bEarth.innerHTML = '<span class="btn-dot" style="background:#5ab4ff"></span>1. Earth (30 km/s)';
    bEarth.addEventListener('click', () => { enterSolarSystem(true); setTimeout(() => jumpToSolarBody(solarBodyById.earth), 80); });
    jumpBar.appendChild(bEarth);

    const bSol = document.createElement('button'); bSol.className = 'jump-btn';
    bSol.innerHTML = '<span class="btn-dot" style="background:#78d4ff"></span>2. Solar Orbit (230 km/s)';
    bSol.addEventListener('click', () => { enterUniverse(UNIVERSES[0], true); setTimeout(() => jumpToLandmark(landmarkById.solar), 80); });
    jumpBar.appendChild(bSol);

    const bAnd = document.createElement('button'); bAnd.className = 'jump-btn';
    bAnd.innerHTML = '<span class="btn-dot" style="background:#ffd8a8"></span>3. &rarr; Andromeda (110 km/s)';
    bAnd.addEventListener('click', () => { enterUniverse(UNIVERSES[0], true); setTimeout(() => jumpToLandmark(landmarkById.andromeda), 80); });
    jumpBar.appendChild(bAnd);

    for (const node of FLOW_NODES) {
      const btn = document.createElement('button'); btn.className = 'jump-btn';
      btn.innerHTML = `<span class="btn-dot" style="background:${node.color};box-shadow:0 0 6px ${node.color}"></span>${node.shortName}`;
      btn.addEventListener('click', () => { playChime(480); startFlyTo(node.pos, 46, 0.30, flowCam.yaw, null); setActiveJumpButton(node.id); showFlowNodeInfoPanel(node); });
      jumpBar.appendChild(btn); jumpBtns[node.id] = btn;
      const mk = document.createElement('div'); mk.className = 'poi-marker';
      mk.innerHTML = `<span class="poi-dot" style="background:${node.color};color:${node.color}"></span><span class="poi-label">${node.shortName}</span>`;
      mk.addEventListener('click', (e) => { e.stopPropagation(); playChime(480); startFlyTo(node.pos, 46, 0.30, flowCam.yaw, null); setActiveJumpButton(node.id); showFlowNodeInfoPanel(node); });
      markersLayer.appendChild(mk); markerEls.push({ item: node, el: mk });
    }
  } else if (viewMode === 'multiverse') {
    const overBtn = document.createElement('button');
    overBtn.className = 'jump-btn reset-btn'; overBtn.textContent = 'All 5 Real Galaxies';
    overBtn.addEventListener('click', () => { startFlyTo([0,0,0], 98, 0.34, mvCam.yaw, null); hideInfoPanel(); });
    jumpBar.appendChild(overBtn);
    for (const u of UNIVERSES) {
      const btn = document.createElement('button'); btn.className = 'jump-btn';
      btn.innerHTML = `<span class="btn-dot" style="background:${u.color};box-shadow:0 0 6px ${u.color}"></span>${u.shortName}`;
      btn.addEventListener('click', () => focusUniverseBubble(u));
      jumpBar.appendChild(btn); jumpBtns[u.id] = btn;
      const mk = document.createElement('div'); mk.className = 'poi-marker';
      mk.innerHTML = `<span class="poi-dot" style="background:${u.color};color:${u.color}"></span><span class="poi-label">${u.shortName}</span>`;
      mk.addEventListener('click', (e) => { e.stopPropagation(); focusUniverseBubble(u); });
      markersLayer.appendChild(mk); markerEls.push({ item: u, el: mk });
    }
  } else if (viewMode === 'galaxy') {
    const mvBtn = document.createElement('button');
    mvBtn.className = 'jump-btn reset-btn'; mvBtn.innerHTML = '&larr; Real Galaxies';
    mvBtn.addEventListener('click', () => enterMultiverseMode(false));
    jumpBar.appendChild(mvBtn);

    if (currentUniverse.id === 'our') {
      const resetBtn = document.createElement('button');
      resetBtn.className = 'jump-btn'; resetBtn.textContent = 'Full Galaxy';
      resetBtn.addEventListener('click', () => { trackedLandmark = null; startFlyTo([0,0,0], 102, 0.78, 0.25, null); setActiveJumpButton(null); });
      jumpBar.appendChild(resetBtn);

      // Category Filter Select for all 52 Known Milky Way & Local Group Objects!
      const catSel = document.createElement('select');
      catSel.className = 'jump-btn';
      catSel.style.cssText = 'background:rgba(16,26,52,0.88);border-color:rgba(145,195,255,0.42);outline:none;';
      catSel.setAttribute('aria-label', 'Filter Milky Way objects by category');
      for (const [val, lbl] of [
        ['featured', 'Featured (14)'],
        ['all', `All Objects (${LANDMARKS.length})`],
        ['bh', 'Black Holes (6)'],
        ['star', 'Stars & Exoplanets (16)'],
        ['nebula', 'Nebulae (13)'],
        ['cluster', 'Star Clusters (8)'],
        ['remnant', 'Pulsars & SNRs (6)'],
        ['local', 'Local Group (4)']
      ]) {
        const opt = new Option(lbl, val); opt.style.background = '#0a1022';
        catSel.add(opt);
      }
      catSel.value = galaxyCatFilter;
      catSel.addEventListener('change', () => { galaxyCatFilter = catSel.value; buildJumpBarAndMarkers(); });
      jumpBar.appendChild(catSel);

      const shown = LANDMARKS.filter(lm => galaxyCatFilter === 'all' || (galaxyCatFilter === 'featured' ? lm.featured : lm.cat === galaxyCatFilter));
      for (const lm of shown) {
        const btn = document.createElement('button'); btn.className = 'jump-btn';
        btn.innerHTML = `<span class="btn-dot" style="background:${lm.color};box-shadow:0 0 6px ${lm.color}"></span>${lm.shortName}`;
        btn.addEventListener('click', () => jumpToLandmark(lm));
        jumpBar.appendChild(btn); jumpBtns[lm.id] = btn;
      }
      // Create 3D markers for all 52 objects (smart visibility in render loop!)
      for (const lm of LANDMARKS) {
        const mk = document.createElement('div'); mk.className = 'poi-marker';
        mk.innerHTML = `<span class="poi-dot" style="background:${lm.color};color:${lm.color}"></span><span class="poi-label">${lm.shortName}</span>`;
        mk.addEventListener('click', (e) => { e.stopPropagation(); jumpToLandmark(lm); });
        markersLayer.appendChild(mk); markerEls.push({ item: lm, el: mk });
      }
    } else {
      // Alternate universe quick-bar: Inspect its signature Black Hole + switch between all 5 universes!
      if (currentUniverse.bh) {
        const bhBtn = document.createElement('button'); bhBtn.className = 'jump-btn';
        bhBtn.innerHTML = `<span class="btn-dot" style="background:${currentUniverse.color};box-shadow:0 0 6px ${currentUniverse.color}"></span>Inspect Core Black Hole`;
        bhBtn.addEventListener('click', () => enterBlackHoleMode(currentUniverse.bh, false));
        jumpBar.appendChild(bhBtn);
      }
      for (const u of UNIVERSES) {
        const btn = document.createElement('button'); btn.className = 'jump-btn';
        btn.innerHTML = `<span class="btn-dot" style="background:${u.color};box-shadow:0 0 6px ${u.color}"></span>${u.shortName}`;
        btn.addEventListener('click', () => enterUniverse(u, false));
        jumpBar.appendChild(btn); jumpBtns[u.id] = btn;
      }
      setActiveJumpButton(currentUniverse.id);
    }
  } else if (viewMode === 'blackhole') {
    const backBtn = document.createElement('button'); backBtn.className = 'jump-btn reset-btn';
    backBtn.innerHTML = `&larr; ${currentUniverse.shortName}`;
    backBtn.addEventListener('click', () => exitToGalaxy(activeBH)); jumpBar.appendChild(backBtn);
    const bhList = currentUniverse.id === 'our' ? BH_LANDMARKS : [currentUniverse.bh, ...BH_LANDMARKS];
    for (const lm of bhList) {
      const btn = document.createElement('button'); btn.className = 'jump-btn';
      btn.innerHTML = `<span class="btn-dot" style="background:${lm.color};box-shadow:0 0 6px ${lm.color}"></span>${lm.name}`;
      btn.addEventListener('click', () => switchBlackHole(lm));
      jumpBar.appendChild(btn); jumpBtns[lm.id] = btn;
    }
    setActiveJumpButton(activeBH.id);
  } else {
    const backBtn = document.createElement('button'); backBtn.className = 'jump-btn reset-btn'; backBtn.innerHTML = '&larr; Milky Way';
    backBtn.addEventListener('click', () => exitToGalaxy(landmarkById.solar)); jumpBar.appendChild(backBtn);
    const overBtn = document.createElement('button'); overBtn.className = 'jump-btn'; overBtn.textContent = 'Overview';
    overBtn.addEventListener('click', () => { trackedSolarBody = null; startFlyTo([0,0,0], 86, 0.48, solarCam.yaw, null); setActiveJumpButton(null); });
    jumpBar.appendChild(overBtn);
    for (const body of SOLAR_BODIES) {
      const btn = document.createElement('button'); btn.className = 'jump-btn';
      btn.innerHTML = `<span class="btn-dot" style="background:${body.color};box-shadow:0 0 6px ${body.color}"></span>${body.shortName}`;
      btn.addEventListener('click', () => jumpToSolarBody(body));
      jumpBar.appendChild(btn); jumpBtns[body.id] = btn;
      const mk = document.createElement('div'); mk.className = 'poi-marker';
      mk.innerHTML = `<span class="poi-dot" style="background:${body.color};color:${body.color}"></span><span class="poi-label">${body.shortName}</span>`;
      mk.addEventListener('click', (e) => { e.stopPropagation(); jumpToSolarBody(body); });
      markersLayer.appendChild(mk); markerEls.push({ item: body, el: mk });
    }
  }
}

function focusUniverseBubble(u) {
  selectedMVUniverse = u;
  playChime(494);
  startFlyTo(u.bubblePos, 30, 0.28, mvCam.yaw, null);
  setActiveJumpButton(u.id);
  showUniverseInfoPanel(u);
}

function enterFlowMode(silent) {
  playChime(528);
  viewMode = 'flow'; document.body.classList.remove('solar-mode');
  multiverseBtn.classList.remove('active'); flowBtn.classList.add('active');
  solarTarget = 0.0; bhTarget = 0.0; mvTarget = 0.0; flowTarget = 1.0; flyAnim = null;
  gl.clearColor(0.006, 0.010, 0.024, 1.0);
  flowCam.target = [12, 2, -8]; flowCam.dist = 165.0; flowCam.pitch = 0.36; flowCam.yaw = 0.32;
  hudTitle.textContent = 'Where We Are Heading'; hudBadge.textContent = 'Laniakea Flow · 600 km/s'; hudBadge.classList.add('solar');
  hudSubtitle.textContent = 'Dipole Repeller → Local Group (Us) → Virgo → Great Attractor → Shapley Supercluster. Tap any node to inspect.';
  timeLabel.textContent = 'Cosmic Velocity'; scaleBadge.textContent = 'Laniakea (~520M ly)';
  buildJumpBarAndMarkers(); showFlowNodeInfoPanel(FLOW_NODES[1]); setActiveJumpButton('localgroup_us'); syncZoomUI();
  if (!silent) showBanner('Mapped: Our 600 km/s journey through the Laniakea Supercluster');
  startFlyTo([12, 2, -8], 138.0, 0.34, 0.42, null);
}

function enterMultiverseMode(silent) {
  playChime(370);
  viewMode = 'multiverse'; document.body.classList.remove('solar-mode');
  multiverseBtn.classList.add('active'); flowBtn.classList.remove('active');
  solarTarget = 0.0; bhTarget = 0.0; mvTarget = 1.0; flowTarget = 0.0; flyAnim = null;
  gl.clearColor(0.006, 0.008, 0.020, 1.0);
  mvCam.target = [0, 0, 0]; mvCam.dist = 120.0; mvCam.pitch = 0.34;
  hudTitle.textContent = 'Real Galaxies · Cosmic Web'; hudBadge.textContent = '5 Real Observed Galaxies'; hudBadge.classList.add('solar');
  hudSubtitle.textContent = 'Drag to orbit · Tap any real galaxy (Milky Way, Antennae, M87, Hoag’s Object, Whirlpool M51) to explore. Visuals are illustrative.';
  timeLabel.textContent = 'Extragalactic Hub'; scaleBadge.textContent = '5 Real Galaxies';
  buildJumpBarAndMarkers(); hideInfoPanel(); syncZoomUI();
  if (!silent) showBanner('Extragalactic Cosmic Web — tap any real galaxy to explore');
  startFlyTo([0, 0, 0], 92.0, 0.32, mvCam.yaw + 0.25, null);
}

function enterUniverse(u, silent) {
  playChime(528);
  const changed = currentUniverse.id !== u.id;
  currentUniverse = u;
  if (changed) {
    gl.bindBuffer(gl.ARRAY_BUFFER, galaxyBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, buildUniverseGalaxyData(u.id), gl.STATIC_DRAW);
  }
  gl.clearColor(u.bgClear[0], u.bgClear[1], u.bgClear[2], 1.0);
  viewMode = 'galaxy'; document.body.classList.remove('solar-mode');
  multiverseBtn.classList.remove('active'); flowBtn.classList.remove('active');
  solarTarget = 0.0; bhTarget = 0.0; mvTarget = 0.0; flowTarget = 0.0; flyAnim = null; trackedLandmark = null;
  cam.target = [0, 0, 0]; cam.dist = 135.0;
  hudTitle.textContent = u.id === 'our' ? 'Milky Way 3D' : u.shortName;
  hudBadge.textContent = u.badge; hudBadge.classList.toggle('solar', u.id !== 'our');
  hudSubtitle.textContent = u.id === 'our'
    ? 'Drag to orbit · Zoom into Solar System or any Black Hole · Zoom all the way out for Real Galaxies.'
    : `${u.category} · Drag to orbit, inspect the real central Black Hole, or zoom out to Real Galaxies. Visuals are illustrative.`;
  timeLabel.textContent = 'Cosmic Time Elapsed'; scaleBadge.textContent = 'Scale: 10 / 25 / 50 kly';
  speedSlider.value = '22'; updateSpeedUI(); buildJumpBarAndMarkers();
  if (u.id !== 'our') showUniverseInfoPanel(u); else hideInfoPanel();
  if (!silent) showBanner(`Exploring ${u.name}`);
  startFlyTo([0, 0, 0], 96.0, u.id === 'm87' ? 0.34 : 0.72, 0.35, null);
}

function jumpToLandmark(lm) {
  playChime(440);
  startFlyTo(getLandmarkPosition(lm, simTime), lm.viewDist, lm.viewPitch, cam.yaw, lm);
  setActiveJumpButton(lm.id); showGalaxyInfoPanel(lm);
}
function jumpToSolarBody(body) {
  playChime(587);
  const d = trueSizeMode ? Math.max(1.5, body.trueRadius * 4.5) : body.viewDist;
  startFlyTo(getSolarBodyPosition(body, solarJ2000Days), d, 0.30, solarCam.yaw, body);
  setActiveJumpButton(body.id); showSolarInfoPanel(body);
}
function switchBlackHole(lm) {
  activeBH = lm; playChime(330);
  hudTitle.textContent = lm.name; hudBadge.textContent = lm.bh.massLabel;
  setActiveJumpButton(lm.id); showBlackHoleInfoPanel(lm);
  startFlyTo([0, 0, 0], lm.bh.companion ? 15.5 : 11.8, 0.20, bhCam.yaw + 0.35, null);
}
function enterBlackHoleMode(lm, silent) {
  activeBH = lm || LANDMARKS[0]; playChime(294);
  viewMode = 'blackhole'; document.body.classList.remove('solar-mode'); multiverseBtn.classList.remove('active'); flowBtn.classList.remove('active');
  solarTarget = 0.0; bhTarget = 1.0; mvTarget = 0.0; flowTarget = 0.0; flyAnim = null;
  bhCam.target = [0, 0, 0]; bhCam.dist = 20.0; bhCam.pitch = 0.22; bhCam.yaw = 0.4;
  hudTitle.textContent = activeBH.name; hudBadge.textContent = activeBH.bh.massLabel; hudBadge.classList.add('solar');
  hudSubtitle.textContent = 'Real-time Schwarzschild gravitational lensing · Drag to warp the Einstein ring & disk · Zoom out to return.';
  timeLabel.textContent = 'Relativistic Frame'; scaleBadge.textContent = 'Units: Schwarzschild r_s';
  speedSlider.value = '35'; updateSpeedUI(); buildJumpBarAndMarkers(); showBlackHoleInfoPanel(activeBH);
  if (!silent) showBanner(`Inspecting ${activeBH.name} — real-time gravitational lensing`);
  startFlyTo([0, 0, 0], activeBH.bh.companion ? 15.5 : 11.5, 0.19, 0.45, null);
}
function syncDatePicker() {
  const d = new Date(J2000_MS + solarJ2000Days * 86400000);
  const y = d.getUTCFullYear(), m = String(d.getUTCMonth() + 1).padStart(2, '0'), day = String(d.getUTCDate()).padStart(2, '0');
  if (y >= 1900 && y <= 2100) datePicker.value = `${y}-${m}-${day}`;
}
function enterSolarSystem(silent) {
  if (viewMode === 'solar') return;
  if (currentUniverse.id !== 'our') { currentUniverse = UNIVERSES[0]; gl.bindBuffer(gl.ARRAY_BUFFER, galaxyBuffer); gl.bufferData(gl.ARRAY_BUFFER, buildUniverseGalaxyData('our'), gl.STATIC_DRAW); }
  playChime(660);
  viewMode = 'solar'; document.body.classList.add('solar-mode'); multiverseBtn.classList.remove('active'); flowBtn.classList.remove('active');
  solarTarget = 1.0; bhTarget = 0.0; mvTarget = 0.0; flowTarget = 0.0; flyAnim = null; trackedSolarBody = null;
  gl.clearColor(0.008, 0.014, 0.032, 1.0);
  solarCam.target = [0, 0, 0]; solarCam.dist = 148.0; solarCam.pitch = 0.46; solarCam.yaw = 0.55;
  hudTitle.textContent = 'Solar System 3D'; hudBadge.textContent = 'Real J2000 Sky · Belts · Oort Cloud'; hudBadge.classList.add('solar');
  hudSubtitle.textContent = 'Drag to orbit · Tap any planet, moon, dwarf planet, comet or probe · Zoom out past Oort Cloud to return.';
  timeLabel.textContent = 'Solar System Date'; scaleBadge.textContent = 'Scale: AU rings';
  speedSlider.value = '24'; updateSpeedUI(); syncDatePicker(); buildJumpBarAndMarkers(); hideInfoPanel();
  if (!silent) showBanner('Entered the Solar System — real planetary positions loaded');
  startFlyTo([0, 0, 0], 68.0, 0.44, 0.62, null);
}
function exitToGalaxy(returnLM, silent) {
  if (viewMode === 'galaxy') return;
  playChime(392);
  viewMode = 'galaxy'; document.body.classList.remove('solar-mode'); multiverseBtn.classList.remove('active'); flowBtn.classList.remove('active');
  solarTarget = 0.0; bhTarget = 0.0; mvTarget = 0.0; flowTarget = 0.0; flyAnim = null; trackedSolarBody = null;
  gl.clearColor(currentUniverse.bgClear[0], currentUniverse.bgClear[1], currentUniverse.bgClear[2], 1.0);
  const isOur = currentUniverse.id === 'our';
  const lm = isOur ? (returnLM && LANDMARKS.includes(returnLM) ? returnLM : landmarkById.solar) : null;
  const lp = lm ? getLandmarkPosition(lm, simTime) : [0, 0, 0];
  trackedLandmark = lm; cam.target = lp.slice(); cam.dist = 13.5;
  hudTitle.textContent = isOur ? 'Milky Way 3D' : currentUniverse.shortName;
  hudBadge.textContent = currentUniverse.badge; hudBadge.classList.toggle('solar', !isOur);
  hudSubtitle.textContent = isOur ? 'Drag to orbit · Zoom into Solar System or any Black Hole · Zoom out for Real Galaxies.' : `${currentUniverse.category} · Zoom out for Real Galaxies.`;
  timeLabel.textContent = 'Cosmic Time Elapsed'; scaleBadge.textContent = 'Scale: 10 / 25 / 50 kly';
  speedSlider.value = '22'; updateSpeedUI(); buildJumpBarAndMarkers(); hideInfoPanel();
  if (!silent) showBanner(`Returned to ${currentUniverse.shortName}`);
  startFlyTo(lp, isOur ? 26.0 : 90.0, 0.56, cam.yaw, lm);
}

multiverseBtn.addEventListener('click', () => {
  if (viewMode === 'multiverse') enterUniverse(currentUniverse, false);
  else enterMultiverseMode(false);
});
flowBtn.addEventListener('click', () => {
  if (viewMode === 'flow') exitToGalaxy(landmarkById.solar, false);
  else enterFlowMode(false);
});

// --- Search Bar (Real Galaxies + 53 Milky Way Objects + 23 Solar System Objects!) ---
const ALL_SEARCHABLE = [
  ...UNIVERSES.map(u => ({ name: u.name, short: u.shortName, tag: 'Real Galaxy', mode: 'universe', obj: u })),
  ...LANDMARKS.map(o => ({ name: o.name, short: o.shortName, tag: o.bh ? 'Black Hole' : (o.extragalactic ? 'Local Group' : 'Milky Way'), mode: 'galaxy', obj: o })),
  ...SOLAR_BODIES.map(o => ({ name: o.name, short: o.shortName, tag: 'Solar System', mode: 'solar', obj: o }))
];
searchInput.addEventListener('input', () => {
  const q = searchInput.value.trim().toLowerCase();
  if (!q) { searchResults.classList.remove('open'); return; }
  const hits = ALL_SEARCHABLE.filter(x => x.name.toLowerCase().includes(q) || x.short.toLowerCase().includes(q)).slice(0, 8);
  if (!hits.length) { searchResults.classList.remove('open'); return; }
  searchResults.innerHTML = '';
  for (const h of hits) {
    const div = document.createElement('div'); div.className = 'search-item';
    div.innerHTML = `<span>${h.name}</span><span class="search-tag">${h.tag}</span>`;
    div.addEventListener('click', () => {
      searchInput.value = ''; searchResults.classList.remove('open');
      if (h.mode === 'universe') enterUniverse(h.obj, false);
      else if (h.mode === 'solar') { if (viewMode !== 'solar') enterSolarSystem(true); setTimeout(() => jumpToSolarBody(h.obj), 80); }
      else { if (currentUniverse.id !== 'our' || viewMode !== 'galaxy') enterUniverse(UNIVERSES[0], true); setTimeout(() => jumpToLandmark(h.obj), 80); }
    });
    searchResults.appendChild(div);
  }
  searchResults.classList.add('open');
});
document.addEventListener('click', (e) => { if (!e.target.closest('.search-wrap')) searchResults.classList.remove('open'); });

// --- Distance & Light-Travel-Time Calculator ---
const MEAS_ITEMS = [
  { id: 'sun', name: 'The Sun', au: 0 }, { id: 'mercury', name: 'Mercury', au: 0.387 },
  { id: 'venus', name: 'Venus', au: 0.723 }, { id: 'earth', name: 'Earth', au: 1.0 },
  { id: 'moon', name: 'Earth → Moon', au: 0.00257 }, { id: 'mars', name: 'Mars', au: 1.524 },
  { id: 'jupiter', name: 'Jupiter', au: 5.204 }, { id: 'saturn', name: 'Saturn', au: 9.582 },
  { id: 'neptune', name: 'Neptune', au: 30.05 }, { id: 'pluto', name: 'Pluto', au: 39.48 },
  { id: 'voyager1', name: 'Voyager 1', au: 166.0 },
  { id: 'orion', name: 'Orion Nebula', au: 1344 * 63241 },
  { id: 'gaiabh1', name: 'Gaia BH1 (Nearest BH)', au: 1560 * 63241 },
  { id: 'cygx1', name: 'Cygnus X-1 (BH)', au: 7200 * 63241 },
  { id: 'v404cyg', name: 'V404 Cygni (BH)', au: 7800 * 63241 },
  { id: 'carina', name: 'Carina Nebula', au: 8500 * 63241 },
  { id: 'sgra', name: 'Sagittarius A* (BH)', au: 26670 * 63241 },
  { id: 'lmc', name: 'Large Magellanic Cloud', au: 163000 * 63241 },
  { id: 'andromeda', name: 'Andromeda (M31)', au: 2537000 * 63241 }
];
for (const it of MEAS_ITEMS) { measureA.add(new Option(it.name, it.id)); measureB.add(new Option(it.name, it.id)); }
measureA.value = 'earth'; measureB.value = 'gaiabh1';

function formatDurationSec(sec) {
  if (sec < 60) return `${sec.toFixed(1)} sec`;
  if (sec < 3600) return `${(sec / 60).toFixed(1)} min`;
  if (sec < 86400) return `${(sec / 3600).toFixed(1)} hrs`;
  const days = sec / 86400; if (days < 365.25) return `${days.toFixed(1)} days`;
  const yrs = days / 365.25; if (yrs < 1e4) return `${yrs.toFixed(1)} yrs`;
  if (yrs < 1e6) return `${(yrs / 1e3).toFixed(1)}k yrs`;
  if (yrs < 1e9) return `${(yrs / 1e6).toFixed(2)}M yrs`;
  return `${(yrs / 1e9).toFixed(2)}B yrs`;
}
function updateMeasure() {
  const a = MEAS_ITEMS.find(x => x.id === measureA.value), b = MEAS_ITEMS.find(x => x.id === measureB.value);
  if (!a || !b) return;
  let dAU = Math.abs(a.au - b.au);
  if ((a.id === 'earth' && b.id === 'moon') || (b.id === 'earth' && a.id === 'moon')) dAU = 0.00257;
  const dKm = dAU * 149597870.7, dLy = dAU / 63241.077;
  document.getElementById('meas-dist').textContent = dLy >= 0.5 ? `${dLy >= 1000 ? Math.round(dLy).toLocaleString() : dLy.toFixed(1)} ly` : (dAU >= 0.05 ? `${dAU.toFixed(2)} AU` : `${Math.round(dKm).toLocaleString()} km`);
  document.getElementById('meas-light').textContent = formatDurationSec(dKm / 299792.458);
  document.getElementById('meas-voyager').textContent = formatDurationSec(dKm / 17.0);
}
measureA.addEventListener('change', updateMeasure); measureB.addEventListener('change', updateMeasure);
measureBtn.addEventListener('click', () => { measureCard.classList.toggle('open'); measureBtn.classList.toggle('active', measureCard.classList.contains('open')); updateMeasure(); });
document.getElementById('measure-close').addEventListener('click', () => { measureCard.classList.remove('open'); measureBtn.classList.remove('active'); });

// --- Guided Cosmic Tour (100% Real Astronomy!) ---
const TOUR_STOPS = [
  { mode: 'blackhole', id: 'sgra',      text: 'Sagittarius A* up close: real-time Schwarzschild gravitational lensing bends the far side of the accretion disk over and under the event horizon.' },
  { mode: 'blackhole', id: 'cygx1',     text: 'Cygnus X-1: a real ~21-solar-mass X-ray black hole siphoning blue plasma from supergiant HDE 226868 and firing twin relativistic jets.' },
  { mode: 'solar',     id: 'earth',     text: 'Inside our Solar System at Earth—specular oceans, moving clouds, night city lights, polar auroras, ISS, the Moon, and JWST at L2.' },
  { mode: 'solar',     id: 'saturn',    text: 'Saturn’s icy multi-band rings with Cassini Division, real-time planet shadow, north polar hexagon, and hazy moon Titan.' },
  { mode: 'multiverse',id: 'our',       text: 'Zooming out into the Extragalactic Cosmic Web to explore five real observed galaxies across our universe.' },
  { mode: 'universe',  id: 'antennae',  text: 'The Antennae Galaxies (NGC 4038 & 4039, ~45–65M ly away): two real spiral galaxies mid-collision, flinging sweeping tidal tails and igniting pink starbursts.' },
  { mode: 'universe',  id: 'm87',       text: 'Messier 87 (~53.5M ly away in Virgo): a supergiant elliptical galaxy whose 6.5-billion-solar-mass black hole M87* fires a 5,000-light-year relativistic jet.' },
  { mode: 'universe',  id: 'hoag',      text: 'Hoag’s Object (~612.8M ly away in Serpens): a real detached ring galaxy of hot young blue stars encircling an ancient golden spherical core.' },
  { mode: 'universe',  id: 'whirlpool', text: 'The Whirlpool Galaxy (M51, ~23–31M ly away): a textbook grand-design two-arm spiral interacting with its smaller golden companion NGC 5195.' }
];
let tourIdx = -1;
function goTourStep(i) {
  tourIdx = (i + TOUR_STOPS.length) % TOUR_STOPS.length;
  const st = TOUR_STOPS[tourIdx];
  tourStepEl.textContent = `Guided Real-Universe Tour · ${tourIdx + 1} / ${TOUR_STOPS.length}`;
  tourTextEl.textContent = st.text;
  tourCard.classList.add('open'); tourBtn.classList.add('active');
  if (st.mode === 'multiverse') enterMultiverseMode(true);
  else if (st.mode === 'universe') enterUniverse(UNIVERSES.find(x => x.id === st.id), true);
  else if (st.mode === 'blackhole') {
    const lm = LANDMARKS.find(x => x.id === st.id);
    if (viewMode !== 'blackhole') enterBlackHoleMode(lm, true); else switchBlackHole(lm);
  } else if (st.mode === 'solar') {
    if (viewMode !== 'solar') enterSolarSystem(true);
    setTimeout(() => jumpToSolarBody(solarBodyById[st.id]), 90);
  }
}
function stopTour() { tourIdx = -1; tourCard.classList.remove('open'); tourBtn.classList.remove('active'); }
tourBtn.addEventListener('click', () => { if (tourIdx >= 0) stopTour(); else goTourStep(0); });
document.getElementById('tour-next').addEventListener('click', () => goTourStep(tourIdx + 1));
document.getElementById('tour-prev').addEventListener('click', () => goTourStep(tourIdx - 1));
document.getElementById('tour-stop').addEventListener('click', stopTour);

// Controls
audioBtn.addEventListener('click', () => {
  initAudio(); if (!audioCtx) return;
  if (audioCtx.state === 'suspended') audioCtx.resume();
  audioEnabled = !audioEnabled;
  masterGain.gain.setTargetAtTime(audioEnabled ? 0.35 : 0.0, audioCtx.currentTime, 0.25);
  audioBtn.textContent = audioEnabled ? 'Audio: On' : 'Audio: Off';
  audioBtn.classList.toggle('off', !audioEnabled); audioBtn.classList.toggle('active', audioEnabled);
  if (audioEnabled) playChime(528);
});
gridBtn.addEventListener('click', () => { showGrid = !showGrid; gridBtn.classList.toggle('active', showGrid); });
orbitsBtn.addEventListener('click', () => { showOrbits = !showOrbits; orbitsBtn.classList.toggle('off', !showOrbits); });
labelsBtn.addEventListener('click', () => { showLabels = !showLabels; labelsBtn.classList.toggle('off', !showLabels); });
scaleBtn.addEventListener('click', () => {
  trueSizeMode = !trueSizeMode; scaleBtn.textContent = trueSizeMode ? 'True Size: On' : 'True Size: Off';
  scaleBtn.classList.toggle('off', !trueSizeMode); scaleBtn.classList.toggle('active', trueSizeMode);
});
datePicker.addEventListener('change', () => {
  if (!datePicker.value) return;
  const d = new Date(datePicker.value + 'T12:00:00Z');
  if (!isNaN(d.getTime())) { solarJ2000Days = dateToJ2000Days(d); showBanner(`Planetary alignment set to ${datePicker.value}`); }
});
enterSolarBtn.addEventListener('click', () => {
  if (!pendingPortalItem) return;
  if (pendingPortalItem.type === 'solar') enterSolarSystem(false);
  else if (pendingPortalItem.type === 'blackhole') enterBlackHoleMode(pendingPortalItem.lm, false);
  else if (pendingPortalItem.type === 'universe') enterUniverse(pendingPortalItem.universe, false);
});
closeInfoBtn.addEventListener('click', hideInfoPanel);

function updateSpeedUI() {
  const t = parseFloat(speedSlider.value) / 100;
  if (viewMode === 'galaxy' || viewMode === 'multiverse') { galSpeed = t * t * 100.0; speedValEl.textContent = galSpeed < 10 ? `${galSpeed.toFixed(1)} Myr/s` : `${Math.round(galSpeed)} Myr/s`; }
  else if (viewMode === 'blackhole') { bhSpeed = t * 3.5; speedValEl.textContent = `${bhSpeed.toFixed(1)}x`; }
  else { solarSpeed = t * t * 180.0; speedValEl.textContent = solarSpeed < 10 ? `${solarSpeed.toFixed(1)} d/s` : `${Math.round(solarSpeed)} d/s`; }
}
function syncZoomUI() {
  const ac = activeCam(), [mn, mx] = activeBounds();
  zoomSlider.value = distToZoomSlider(ac.dist, mn, mx).toFixed(1);
  if (viewMode === 'galaxy') zoomValEl.textContent = ac.dist < 10 ? `${ac.dist.toFixed(1)} kly` : `${Math.round(ac.dist)} kly`;
  else if (viewMode === 'blackhole') zoomValEl.textContent = `${ac.dist.toFixed(1)} r_s`;
  else if (viewMode === 'multiverse' || viewMode === 'flow') zoomValEl.textContent = `${Math.round(ac.dist * 3.5)}M ly`;
  else zoomValEl.textContent = ac.dist < 10 ? `${(ac.dist * 0.45).toFixed(1)} AU` : `${Math.round(ac.dist * 0.45)} AU`;
}
function checkZoomPortal() {
  if (viewMode === 'galaxy') {
    if (cam.dist >= 332.0) { enterMultiverseMode(false); return; }
    if (cam.dist <= 7.8) {
      if (currentUniverse.id === 'our') {
        const sp = getLandmarkPosition(landmarkById.solar, simTime);
        if (Math.hypot(cam.target[0]-sp[0], cam.target[1]-sp[1], cam.target[2]-sp[2]) < 4.5) { enterSolarSystem(false); return; }
        for (const bhlm of BH_LANDMARKS) {
          const bp = getLandmarkPosition(bhlm, simTime);
          if (Math.hypot(cam.target[0]-bp[0], cam.target[1]-bp[1], cam.target[2]-bp[2]) < 4.5) { enterBlackHoleMode(bhlm, false); return; }
        }
      } else if (currentUniverse.bh && Math.hypot(cam.target[0], cam.target[1], cam.target[2]) < 6.0) {
        enterBlackHoleMode(currentUniverse.bh, false);
      }
    }
  } else if (viewMode === 'multiverse' && mvCam.dist <= 16.5 && selectedMVUniverse) {
    const bp = selectedMVUniverse.bubblePos;
    if (Math.hypot(mvCam.target[0]-bp[0], mvCam.target[1]-bp[1], mvCam.target[2]-bp[2]) < 10.0) enterUniverse(selectedMVUniverse, false);
  } else if (viewMode === 'solar' && solarCam.dist >= 225.0) {
    exitToGalaxy(landmarkById.solar, false);
  } else if (viewMode === 'blackhole' && bhCam.dist >= 25.0) {
    exitToGalaxy(activeBH, false);
  }
}
speedSlider.addEventListener('input', updateSpeedUI);
zoomSlider.addEventListener('input', () => {
  flyAnim = null; const ac = activeCam(), [mn, mx] = activeBounds();
  ac.dist = zoomSliderToDist(parseFloat(zoomSlider.value), mn, mx);
  syncZoomUI(); checkZoomPortal();
});
pauseBtn.addEventListener('click', () => { paused = !paused; pauseBtn.textContent = paused ? 'Play' : 'Pause'; });

window.addEventListener('keydown', (e) => {
  if (document.activeElement === searchInput || document.activeElement === datePicker) return;
  if (e.code === 'Space') { e.preventDefault(); pauseBtn.click(); }
  else if (e.key === 'g' || e.key === 'G') multiverseBtn.click();
  else if (e.key === 'v' || e.key === 'V') flowBtn.click();
  else if (e.key === 't' || e.key === 'T') tourBtn.click();
  else if (e.key === 'm' || e.key === 'M') measureBtn.click();
  else if (e.key === 'r' || e.key === 'R') {
    if (viewMode === 'galaxy') { trackedLandmark = null; startFlyTo([0,0,0], 102, 0.78, 0.25, null); }
    else if (viewMode === 'multiverse') startFlyTo([0,0,0], 96, 0.34, 0.55, null);
    else if (viewMode === 'flow') startFlyTo([12,2,-8], 142, 0.36, 0.32, null);
    else if (viewMode === 'blackhole') startFlyTo([0,0,0], 12.0, 0.20, 0.45, null);
    else { trackedSolarBody = null; startFlyTo([0,0,0], 86, 0.48, solarCam.yaw, null); }
  } else if (e.key === 'Escape') { hideInfoPanel(); stopTour(); measureCard.classList.remove('open'); measureBtn.classList.remove('active'); }
  else if (e.key >= '1' && e.key <= '9') {
    const idx = parseInt(e.key, 10) - 1;
    if (viewMode === 'multiverse' && UNIVERSES[idx]) focusUniverseBubble(UNIVERSES[idx]);
    else if (viewMode === 'flow' && FLOW_NODES[idx]) { startFlyTo(FLOW_NODES[idx].pos, 46, 0.30, flowCam.yaw, null); setActiveJumpButton(FLOW_NODES[idx].id); showFlowNodeInfoPanel(FLOW_NODES[idx]); }
    else if (viewMode === 'galaxy' && currentUniverse.id === 'our' && LANDMARKS[idx]) jumpToLandmark(LANDMARKS[idx]);
    else if (viewMode === 'blackhole' && BH_LANDMARKS[idx]) switchBlackHole(BH_LANDMARKS[idx]);
    else if (viewMode === 'solar') { const ord = ['sun','mercury','venus','earth','mars','jupiter','saturn','uranus','neptune']; if (ord[idx]) jumpToSolarBody(solarBodyById[ord[idx]]); }
  }
});

buildJumpBarAndMarkers(); updateSpeedUI(); syncZoomUI(); syncDatePicker();
