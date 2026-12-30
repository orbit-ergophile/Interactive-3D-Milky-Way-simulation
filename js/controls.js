'use strict';

// =========================================================================
// 9. POINTER & TOUCH NAVIGATION
// =========================================================================
const activePointers = new Map();
let dragStartPos = null, totalDragDist = 0, pinchStartDist = 0, pinchStartCamDist = 0, wasMultiTouch = false;

canvas.addEventListener('pointerdown', (e) => {
  canvas.setPointerCapture(e.pointerId); activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const ac = activeCam();
  if (activePointers.size === 1) { dragStartPos = { x: e.clientX, y: e.clientY }; totalDragDist = 0; wasMultiTouch = false; ac.vYaw = 0; ac.vPitch = 0; }
  else if (activePointers.size === 2) { wasMultiTouch = true; flyAnim = null; const pts = Array.from(activePointers.values()); pinchStartDist = Math.hypot(pts[0].x-pts[1].x, pts[0].y-pts[1].y); pinchStartCamDist = ac.dist; }
});
canvas.addEventListener('pointermove', (e) => {
  if (!activePointers.has(e.pointerId)) return;
  const prev = activePointers.get(e.pointerId), dx = e.clientX - prev.x, dy = e.clientY - prev.y;
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const ac = activeCam();
  if (activePointers.size === 1 && !wasMultiTouch) {
    totalDragDist += Math.hypot(dx, dy);
    if (totalDragDist > 4) { flyAnim = null; ac.yaw -= dx*0.0055; ac.pitch = Math.max(-1.42, Math.min(1.48, ac.pitch + dy*0.0055)); ac.vYaw = -dx*0.0055*0.35; ac.vPitch = dy*0.0055*0.35; }
  } else if (activePointers.size === 2 && pinchStartDist > 10) {
    const pts = Array.from(activePointers.values()), dNow = Math.hypot(pts[0].x-pts[1].x, pts[0].y-pts[1].y), [mn, mx] = activeBounds();
    ac.dist = Math.max(mn, Math.min(mx, pinchStartCamDist * (pinchStartDist / Math.max(dNow, 10))));
    syncZoomUI(); checkZoomPortal();
  }
});
function handlePointerEnd(e) {
  const isTap = activePointers.size === 1 && !wasMultiTouch && totalDragDist < 8 && dragStartPos;
  activePointers.delete(e.pointerId);
  if (activePointers.size === 0) { if (isTap) handleTap(e.clientX, e.clientY); dragStartPos = null; }
}
canvas.addEventListener('pointerup', handlePointerEnd);
canvas.addEventListener('pointercancel', handlePointerEnd);
canvas.addEventListener('wheel', (e) => {
  e.preventDefault(); flyAnim = null;
  const ac = activeCam(), [mn, mx] = activeBounds();
  ac.dist = Math.max(mn, Math.min(mx, ac.dist * Math.exp(e.deltaY * 0.0012)));
  syncZoomUI(); checkZoomPortal();
}, { passive: false });

function handleTap(clientX, clientY) {
  if (!currentMVP || viewMode === 'blackhole') return;
  if (viewMode === 'flow') {
    let bestN = null, bestD = 70;
    for (const n of FLOW_NODES) {
      const scr = projectToScreen(n.pos, currentMVP, viewportW, viewportH);
      if (scr) { const d = Math.hypot(scr.x-clientX, scr.y-clientY); if (d < bestD) { bestD = d; bestN = n; } }
    }
    if (bestN) { playChime(480); startFlyTo(bestN.pos, 46, 0.30, flowCam.yaw, null); setActiveJumpButton(bestN.id); showFlowNodeInfoPanel(bestN); }
    return;
  }
  if (viewMode === 'multiverse') {
    let bestU = null, bestD = 75;
    for (const u of UNIVERSES) {
      const scr = projectToScreen(u.bubblePos, currentMVP, viewportW, viewportH);
      if (scr) { const d = Math.hypot(scr.x-clientX, scr.y-clientY); if (d < bestD) { bestD = d; bestU = u; } }
    }
    if (bestU) {
      if (selectedMVUniverse && selectedMVUniverse.id === bestU.id && infoPanel.classList.contains('open')) enterUniverse(bestU, false);
      else focusUniverseBubble(bestU);
    }
    return;
  }
  if (viewMode === 'solar') {
    const invMVP = mat4Invert(currentMVP);
    if (invMVP) {
      const nx = (clientX / viewportW)*2 - 1, ny = 1 - (clientY / viewportH)*2;
      const p0 = unprojectNDC(nx, ny, -1, invMVP), p1 = unprojectNDC(nx, ny, 1, invMVP);
      let dx = p1[0]-p0[0], dy = p1[1]-p0[1], dz = p1[2]-p0[2], dl = Math.hypot(dx,dy,dz) || 1; dx/=dl; dy/=dl; dz/=dl;
      let best = null, bestT = 1e9;
      for (const body of SOLAR_BODIES) {
        const bp = getSolarBodyPosition(body, solarJ2000Days);
        const ox = bp[0]-p0[0], oy = bp[1]-p0[1], oz = bp[2]-p0[2], proj = ox*dx+oy*dy+oz*dz;
        if (proj <= 0) continue;
        const perp2 = (ox*ox+oy*oy+oz*oz) - proj*proj, hitR = Math.max(bodyRadius(body)*1.5, body.ringOuter ? body.ringOuter*0.85 : 0.9);
        if (perp2 < hitR*hitR && proj < bestT) { bestT = proj; best = body; }
      }
      if (best) { jumpToSolarBody(best); return; }
    }
    let near = null, bPx = 36;
    for (const body of SOLAR_BODIES) {
      const scr = projectToScreen(getSolarBodyPosition(body, solarJ2000Days), currentMVP, viewportW, viewportH);
      if (scr) { const d = Math.hypot(scr.x-clientX, scr.y-clientY); if (d < bPx) { bPx = d; near = body; } }
    }
    if (near) jumpToSolarBody(near);
    return;
  }
  if (currentUniverse.id !== 'our') { showUniverseInfoPanel(currentUniverse); return; }
  let nearLM = null, nPx = 34;
  for (const lm of LANDMARKS) {
    const scr = projectToScreen(getLandmarkPosition(lm, simTime), currentMVP, viewportW, viewportH);
    if (scr) { const d = Math.hypot(scr.x-clientX, scr.y-clientY); if (d < nPx) { nPx = d; nearLM = lm; } }
  }
  if (nearLM) { jumpToLandmark(nearLM); return; }
  const invMVP = mat4Invert(currentMVP); if (!invMVP) return;
  const nx = (clientX / viewportW)*2 - 1, ny = 1 - (clientY / viewportH)*2;
  const nPt = unprojectNDC(nx, ny, -1, invMVP), fPt = unprojectNDC(nx, ny, 1, invMVP);
  const dir = [fPt[0]-nPt[0], fPt[1]-nPt[1], fPt[2]-nPt[2]];
  if (Math.abs(dir[1]) < 1e-4) return;
  const t = -nPt[1] / dir[1]; if (t <= 0) return;
  let hx = nPt[0]+dir[0]*t, hz = nPt[2]+dir[2]*t, hr = Math.hypot(hx, hz);
  if (hr > 58) { hx *= 58/hr; hz *= 58/hr; }
  startFlyTo([hx, 0, hz], Math.max(16, Math.min(cam.dist, hr < 12 ? 22 : 28)), Math.max(0.42, Math.min(1.05, cam.pitch)), cam.yaw, null);
  setActiveJumpButton(null); showGalaxyInfoPanel(classifyRegion(hx, 0, hz, simTime));
}
