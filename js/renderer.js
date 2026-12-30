'use strict';

// =========================================================================
// 10. RENDERING & MAIN 60FPS LOOP
// =========================================================================
function resize() {
  viewportW = window.innerWidth; viewportH = window.innerHeight;
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(viewportW * pixelRatio); canvas.height = Math.round(viewportH * pixelRatio);
  gl.viewport(0, 0, canvas.width, canvas.height);
}
window.addEventListener('resize', resize); resize();
gl.clearColor(0.008, 0.014, 0.032, 1.0);

function drawPolarGrid(mvp, radii, alpha) {
  gl.useProgram(lineProg); enableAttribs([lLoc.a_pos]);
  gl.bindBuffer(gl.ARRAY_BUFFER, unitCircleLine.vb); gl.vertexAttribPointer(lLoc.a_pos, 3, gl.FLOAT, false, 12, 0);
  gl.uniform4f(lLoc.u_color, 0.42, 0.68, 1.0, 0.22 * alpha);
  for (const r of radii) { gl.uniformMatrix4fv(lLoc.u_mvp, false, mat4Mul(mvp, mat4Scale(r))); gl.drawArrays(gl.LINE_LOOP, 0, unitCircleLine.count); }
}

function renderMultiverseScene(mvp, eye, tSec, alpha) {
  // 1. Extragalactic Cosmic Web filaments connecting the 5 real observed galaxies
  gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
  gl.useProgram(bgProg); enableAttribs([bLoc.a_pos, bLoc.a_col, bLoc.a_size, bLoc.a_band]);
  gl.bindBuffer(gl.ARRAY_BUFFER, multiverseWeb.vb);
  gl.vertexAttribPointer(bLoc.a_pos, 3, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(bLoc.a_col, 4, gl.FLOAT, false, 36, 12);
  gl.vertexAttribPointer(bLoc.a_size, 1, gl.FLOAT, false, 36, 28); gl.vertexAttribPointer(bLoc.a_band, 1, gl.FLOAT, false, 36, 32);
  gl.uniformMatrix4fv(bLoc.u_mvp, false, mvp); gl.uniform1f(bLoc.u_pixelRatio, pixelRatio); gl.uniform1f(bLoc.u_bandAlpha, alpha);
  gl.drawArrays(gl.POINTS, 0, multiverseWeb.count);

  // 2. Luminous 3D galaxy nodes in the Extragalactic Cosmic Web
  gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
  gl.useProgram(shellProg); enableAttribs([shLoc.a_pos, shLoc.a_norm]);
  gl.bindBuffer(gl.ARRAY_BUFFER, sphereMesh.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, sphereMesh.ib);
  gl.vertexAttribPointer(shLoc.a_pos, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(shLoc.a_norm, 3, gl.FLOAT, false, 24, 12);
  gl.uniformMatrix4fv(shLoc.u_mvp, false, mvp); gl.uniform3f(shLoc.u_camPos, eye[0], eye[1], eye[2]);

  for (let i = 0; i < UNIVERSES.length; i++) {
    const u = UNIVERSES[i], pulse = 1.0 + 0.05 * Math.sin(tSec * 1.6 + i * 1.4);
    const isCur = u.id === currentUniverse.id;
    const baseR = (isCur ? 10.5 : 8.8) * pulse;
    // Outer iridescent bubble membrane
    gl.uniformMatrix4fv(shLoc.u_model, false, mat4Mul(mat4Translate(u.bubblePos[0], u.bubblePos[1], u.bubblePos[2]), mat4Scale(baseR)));
    gl.uniform4f(shLoc.u_color, u.bubbleCol[0], u.bubbleCol[1], u.bubbleCol[2], 0.92 * alpha);
    gl.drawElements(gl.TRIANGLES, sphereMesh.count, gl.UNSIGNED_SHORT, 0);
    // Inner spinning galactic disk glow inside each bubble
    gl.uniformMatrix4fv(shLoc.u_model, false, mat4Mul(mat4Translate(u.bubblePos[0], u.bubblePos[1], u.bubblePos[2]), mat4Mul(mat4RotateZ(0.35 + i * 0.4), mat4Mul(mat4RotateY(tSec * 0.5), mat4Scale3(baseR * 0.62, baseR * 0.14, baseR * 0.62)))));
    gl.uniform4f(shLoc.u_color, 1.0, 0.94, 0.85, 0.72 * alpha);
    gl.drawElements(gl.TRIANGLES, sphereMesh.count, gl.UNSIGNED_SHORT, 0);
  }
}

function renderBlackHoleScene(proj, view, mvp, eye, alpha) {
  const cfg = activeBH.bh;
  let fx = -eye[0], fy = -eye[1], fz = -eye[2], fl = Math.hypot(fx,fy,fz) || 1; fx/=fl; fy/=fl; fz/=fl;
  let rx = -fz, ry = 0, rz = fx, rl = Math.hypot(rx, ry, rz) || 1; rx/=rl; rz/=rl;
  const ux = ry*fz - rz*fy, uy = rz*fx - rx*fz, uz = rx*fy - ry*fx;

  gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(bhProg); enableAttribs([bhLoc.a_quad]);
  gl.bindBuffer(gl.ARRAY_BUFFER, coronaQuadBuffer); gl.vertexAttribPointer(bhLoc.a_quad, 2, gl.FLOAT, false, 8, 0);
  gl.uniform2f(bhLoc.u_res, canvas.width, canvas.height);
  gl.uniform3f(bhLoc.u_camPos, eye[0], eye[1], eye[2]);
  gl.uniform3f(bhLoc.u_camRight, rx, ry, rz); gl.uniform3f(bhLoc.u_camUp, ux, uy, uz); gl.uniform3f(bhLoc.u_camFwd, fx, fy, fz);
  gl.uniform1f(bhLoc.u_time, bhTime);
  gl.uniform3f(bhLoc.u_diskColA, cfg.diskColA[0], cfg.diskColA[1], cfg.diskColA[2]);
  gl.uniform3f(bhLoc.u_diskColB, cfg.diskColB[0], cfg.diskColB[1], cfg.diskColB[2]);
  gl.uniform1f(bhLoc.u_diskBright, cfg.diskBright); gl.uniform1f(bhLoc.u_jetPower, cfg.jetPower);
  gl.uniform1f(bhLoc.u_spinDir, cfg.spinDir); gl.uniform1f(bhLoc.u_alpha, alpha);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

  if (cfg.companion) {
    const ang = bhTime * 0.26, sx = Math.cos(ang) * cfg.compOrbitR, sz = -Math.sin(ang) * cfg.compOrbitR;
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND);
    gl.useProgram(planetProg); enableAttribs([pLoc.a_pos, pLoc.a_norm]);
    gl.bindBuffer(gl.ARRAY_BUFFER, sphereMesh.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, sphereMesh.ib);
    gl.vertexAttribPointer(pLoc.a_pos, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(pLoc.a_norm, 3, gl.FLOAT, false, 24, 12);
    gl.uniformMatrix4fv(pLoc.u_mvp, false, mvp);
    gl.uniformMatrix4fv(pLoc.u_model, false, mat4Mul(mat4Translate(sx, 0, sz), mat4Scale(cfg.compRadius)));
    gl.uniform1f(pLoc.u_bodyType, 16.0); gl.uniform1f(pLoc.u_time, bhTime); gl.uniform3f(pLoc.u_camPos, eye[0], eye[1], eye[2]);
    gl.uniform3f(pLoc.u_tint, cfg.compCol[0], cfg.compCol[1], cfg.compCol[2]); gl.uniform1f(pLoc.u_alpha, alpha);
    gl.uniform3f(pLoc.u_eclipseCasterPos, 0, 0, 0); gl.uniform1f(pLoc.u_eclipseCasterR, 0.0);
    gl.drawElements(gl.TRIANGLES, sphereMesh.count, gl.UNSIGNED_SHORT, 0);

    gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    gl.useProgram(shellProg); enableAttribs([shLoc.a_pos, shLoc.a_norm]);
    gl.uniformMatrix4fv(shLoc.u_mvp, false, mvp);
    gl.uniformMatrix4fv(shLoc.u_model, false, mat4Mul(mat4Translate(sx, 0, sz), mat4Scale(cfg.compRadius * 1.45)));
    gl.uniform3f(shLoc.u_camPos, eye[0], eye[1], eye[2]);
    gl.uniform4f(shLoc.u_color, cfg.compCol[0], cfg.compCol[1], cfg.compCol[2], 0.85 * alpha);
    gl.drawElements(gl.TRIANGLES, sphereMesh.count, gl.UNSIGNED_SHORT, 0);
  }
}

function renderSolarSystem(proj, view, mvp, eye, tSec, alpha) {
  gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  if (showGrid) drawPolarGrid(mvp, [18.8, 41.5, 84.0, 125.0], alpha);
  if (showOrbits) {
    gl.useProgram(lineProg); enableAttribs([lLoc.a_pos]); gl.uniformMatrix4fv(lLoc.u_mvp, false, mvp);
    for (const ol of orbitLines) {
      const isAct = trackedSolarBody && trackedSolarBody.id === ol.body.id;
      if (ol.body.id === 'halley') gl.uniform4f(lLoc.u_color, 0.45, 0.88, 1.0, (isAct ? 0.48 : 0.20) * alpha);
      else if (['ceres','pluto','haumea','makemake','eris'].includes(ol.body.id)) gl.uniform4f(lLoc.u_color, 0.85, 0.72, 0.62, (isAct ? 0.42 : 0.13) * alpha);
      else gl.uniform4f(lLoc.u_color, 0.55, 0.74, 1.0, (isAct ? 0.42 : 0.15) * alpha);
      gl.bindBuffer(gl.ARRAY_BUFFER, ol.line.vb); gl.vertexAttribPointer(lLoc.a_pos, 3, gl.FLOAT, false, 12, 0);
      gl.drawArrays(gl.LINE_LOOP, 0, ol.line.count);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, unitCircleLine.vb); gl.vertexAttribPointer(lLoc.a_pos, 3, gl.FLOAT, false, 12, 0);
    for (const mr of [{p:solarBodyById.earth,r:solarBodyById.moon.a,t:false},{p:solarBodyById.jupiter,r:solarBodyById.europa.a,t:false},{p:solarBodyById.saturn,r:solarBodyById.titan.a,t:true},{p:solarBodyById.uranus,r:3.25,t:true},{p:solarBodyById.pluto,r:1.15,t:false}]) {
      const pp = getSolarBodyPosition(mr.p, solarJ2000Days), d = Math.hypot(eye[0]-pp[0], eye[1]-pp[1], eye[2]-pp[2]);
      if (d < 26) {
        let mod = mat4Translate(pp[0], pp[1], pp[2]);
        if (mr.t) mod = mat4Mul(mod, mat4RotateZ(mr.p.tiltDeg * Math.PI / 180));
        gl.uniformMatrix4fv(lLoc.u_mvp, false, mat4Mul(mvp, mat4Mul(mod, mat4Scale(mr.r))));
        gl.uniform4f(lLoc.u_color, 0.72, 0.84, 1.0, 0.24 * (1 - d / 26) * alpha);
        gl.drawArrays(gl.LINE_LOOP, 0, unitCircleLine.count);
      }
    }
  }
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
  gl.useProgram(beltProg); enableAttribs([btLoc.a_ast, btLoc.a_col]);
  gl.bindBuffer(gl.ARRAY_BUFFER, beltBuffer);
  gl.vertexAttribPointer(btLoc.a_ast, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(btLoc.a_col, 4, gl.FLOAT, false, 32, 16);
  gl.uniformMatrix4fv(btLoc.u_mvp, false, mvp); gl.uniform1f(btLoc.u_days, solarJ2000Days); gl.uniform1f(btLoc.u_pixelRatio, pixelRatio); gl.uniform1f(btLoc.u_alpha, alpha);
  gl.drawArrays(gl.POINTS, 0, BELT_PARTICLE_COUNT);

  const earthPos = getSolarBodyPosition(solarBodyById.earth, solarJ2000Days), moonPos = getSolarBodyPosition(solarBodyById.moon, solarJ2000Days);
  gl.useProgram(windProg); enableAttribs([wLoc.a_wind]);
  gl.bindBuffer(gl.ARRAY_BUFFER, windBuffer); gl.vertexAttribPointer(wLoc.a_wind, 4, gl.FLOAT, false, 16, 0);
  gl.uniformMatrix4fv(wLoc.u_mvp, false, mvp); gl.uniform3f(wLoc.u_earthPos, earthPos[0], earthPos[1], earthPos[2]);
  gl.uniform1f(wLoc.u_time, tSec); gl.uniform1f(wLoc.u_pixelRatio, pixelRatio); gl.uniform1f(wLoc.u_alpha, alpha);
  gl.drawArrays(gl.POINTS, 0, SOLAR_WIND_COUNT);

  const oortFade = Math.max(0, Math.min(1, (solarCam.dist - 88) / 65)) * alpha;
  if (oortFade > 0.01) {
    gl.useProgram(bgProg); enableAttribs([bLoc.a_pos, bLoc.a_col, bLoc.a_size, bLoc.a_band]);
    gl.bindBuffer(gl.ARRAY_BUFFER, oortBuffer);
    gl.vertexAttribPointer(bLoc.a_pos, 3, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(bLoc.a_col, 4, gl.FLOAT, false, 36, 12);
    gl.vertexAttribPointer(bLoc.a_size, 1, gl.FLOAT, false, 36, 28); gl.vertexAttribPointer(bLoc.a_band, 1, gl.FLOAT, false, 36, 32);
    gl.uniformMatrix4fv(bLoc.u_mvp, false, mvp); gl.uniform1f(bLoc.u_pixelRatio, pixelRatio); gl.uniform1f(bLoc.u_bandAlpha, oortFade);
    gl.drawArrays(gl.POINTS, 0, OORT_COUNT);
  }

  gl.depthMask(true); gl.disable(gl.BLEND);
  gl.useProgram(planetProg); enableAttribs([pLoc.a_pos, pLoc.a_norm]);
  gl.bindBuffer(gl.ARRAY_BUFFER, sphereMesh.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, sphereMesh.ib);
  gl.vertexAttribPointer(pLoc.a_pos, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(pLoc.a_norm, 3, gl.FLOAT, false, 24, 12);
  gl.uniformMatrix4fv(pLoc.u_mvp, false, mvp); gl.uniform1f(pLoc.u_time, tSec); gl.uniform3f(pLoc.u_camPos, eye[0], eye[1], eye[2]); gl.uniform1f(pLoc.u_alpha, alpha);
  for (const body of SOLAR_BODIES) {
    const pos = getSolarBodyPosition(body, solarJ2000Days), r = bodyRadius(body), sv = body.scaleVec || [1, 1, 1];
    const model = mat4Mul(mat4Translate(pos[0], pos[1], pos[2]), mat4Mul(mat4RotateZ((body.tiltDeg || 0) * Math.PI / 180), mat4Mul(mat4RotateY(tSec * body.rotSpeed * (paused ? 0.15 : 1.0)), mat4Scale3(r*sv[0], r*sv[1], r*sv[2]))));
    gl.uniformMatrix4fv(pLoc.u_model, false, model); gl.uniform1f(pLoc.u_bodyType, body.shaderType); gl.uniform3f(pLoc.u_tint, 1, 1, 1);
    if (body.id === 'earth') { gl.uniform3f(pLoc.u_eclipseCasterPos, moonPos[0], moonPos[1], moonPos[2]); gl.uniform1f(pLoc.u_eclipseCasterR, bodyRadius(solarBodyById.moon)); }
    else if (body.id === 'moon') { gl.uniform3f(pLoc.u_eclipseCasterPos, earthPos[0], earthPos[1], earthPos[2]); gl.uniform1f(pLoc.u_eclipseCasterR, bodyRadius(solarBodyById.earth)); }
    else { gl.uniform3f(pLoc.u_eclipseCasterPos, 0, 0, 0); gl.uniform1f(pLoc.u_eclipseCasterR, 0.0); }
    gl.drawElements(gl.TRIANGLES, sphereMesh.count, gl.UNSIGNED_SHORT, 0);
  }
  gl.uniform3f(pLoc.u_eclipseCasterPos, 0, 0, 0); gl.uniform1f(pLoc.u_eclipseCasterR, 0.0);
  for (const mm of MINOR_MOONS) {
    const mp = getMinorMoonPosition(mm, solarJ2000Days);
    gl.uniformMatrix4fv(pLoc.u_model, false, mat4Mul(mat4Translate(mp[0], mp[1], mp[2]), mat4Scale(trueSizeMode ? mm.radius * 0.45 : mm.radius)));
    gl.uniform1f(pLoc.u_bodyType, 10.0); gl.uniform3f(pLoc.u_tint, mm.tint[0], mm.tint[1], mm.tint[2]);
    gl.drawElements(gl.TRIANGLES, sphereMesh.count, gl.UNSIGNED_SHORT, 0);
  }

  gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(ringProg); enableAttribs([rLoc.a_pos, rLoc.a_uv]);
  gl.uniformMatrix4fv(rLoc.u_mvp, false, mvp); gl.uniform1f(rLoc.u_alpha, alpha);
  for (const item of [{body:solarBodyById.saturn,mesh:saturnRingMesh},{body:solarBodyById.uranus,mesh:uranusRingMesh},{body:solarBodyById.jupiter,mesh:jupiterRingMesh},{body:solarBodyById.haumea,mesh:haumeaRingMesh}]) {
    const pos = getSolarBodyPosition(item.body, solarJ2000Days), rScale = bodyRadius(item.body) / item.body.radius;
    gl.bindBuffer(gl.ARRAY_BUFFER, item.mesh.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, item.mesh.ib);
    gl.vertexAttribPointer(rLoc.a_pos, 3, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(rLoc.a_uv, 2, gl.FLOAT, false, 20, 12);
    gl.uniformMatrix4fv(rLoc.u_model, false, mat4Mul(mat4Translate(pos[0], pos[1], pos[2]), mat4Mul(mat4RotateZ(item.body.tiltDeg * Math.PI / 180), mat4Scale(rScale))));
    gl.uniform3f(rLoc.u_planetPos, pos[0], pos[1], pos[2]); gl.uniform1f(rLoc.u_planetRadius, bodyRadius(item.body)); gl.uniform1f(rLoc.u_ringStyle, item.body.ringStyle);
    gl.drawElements(gl.TRIANGLES, item.mesh.count, gl.UNSIGNED_SHORT, 0);
  }

  gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
  gl.useProgram(shellProg); enableAttribs([shLoc.a_pos, shLoc.a_norm]);
  gl.bindBuffer(gl.ARRAY_BUFFER, sphereMesh.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, sphereMesh.ib);
  gl.vertexAttribPointer(shLoc.a_pos, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(shLoc.a_norm, 3, gl.FLOAT, false, 24, 12);
  gl.uniformMatrix4fv(shLoc.u_mvp, false, mvp); gl.uniform3f(shLoc.u_camPos, eye[0], eye[1], eye[2]);
  if (oortFade > 0.01) { gl.uniformMatrix4fv(shLoc.u_model, false, mat4Scale3(132, 118, 132)); gl.uniform4f(shLoc.u_color, 0.35, 0.68, 1.0, 0.26 * oortFade); gl.drawElements(gl.TRIANGLES, sphereMesh.count, gl.UNSIGNED_SHORT, 0); }
  const c2e = Math.hypot(eye[0]-earthPos[0], eye[1]-earthPos[1], eye[2]-earthPos[2]);
  if (c2e < 14) { gl.uniformMatrix4fv(shLoc.u_model, false, mat4Mul(mat4Translate(earthPos[0], earthPos[1], earthPos[2]), mat4Scale(bodyRadius(solarBodyById.earth) * 1.95))); gl.uniform4f(shLoc.u_color, 0.25, 0.72, 1.0, 0.24 * (1 - c2e / 14) * alpha); gl.drawElements(gl.TRIANGLES, sphereMesh.count, gl.UNSIGNED_SHORT, 0); }

  const halley = solarBodyById.halley, hNow = getSolarBodyPosition(halley, solarJ2000Days), hNext = getSolarBodyPosition(halley, solarJ2000Days + 15);
  let vx = hNext[0]-hNow[0], vy = hNext[1]-hNow[1], vz = hNext[2]-hNow[2], vl = Math.hypot(vx,vy,vz) || 1;
  gl.useProgram(cometProg); enableAttribs([cmLoc.a_tail]);
  gl.bindBuffer(gl.ARRAY_BUFFER, cometTailBuffer); gl.vertexAttribPointer(cmLoc.a_tail, 4, gl.FLOAT, false, 16, 0);
  gl.uniformMatrix4fv(cmLoc.u_mvp, false, mvp); gl.uniform3f(cmLoc.u_cometPos, hNow[0], hNow[1], hNow[2]); gl.uniform3f(cmLoc.u_velDir, vx/vl, vy/vl, vz/vl);
  gl.uniform1f(cmLoc.u_time, tSec); gl.uniform1f(cmLoc.u_pixelRatio, pixelRatio); gl.uniform1f(cmLoc.u_alpha, alpha);
  gl.drawArrays(gl.POINTS, 0, COMET_TAIL_COUNT);

  gl.useProgram(coronaProg); enableAttribs([cLoc.a_quad]);
  gl.bindBuffer(gl.ARRAY_BUFFER, coronaQuadBuffer); gl.vertexAttribPointer(cLoc.a_quad, 2, gl.FLOAT, false, 8, 0);
  gl.uniformMatrix4fv(cLoc.u_proj, false, proj); gl.uniformMatrix4fv(cLoc.u_view, false, view);
  gl.uniform1f(cLoc.u_scale, trueSizeMode ? 17.5 : 15.0); gl.uniform1f(cLoc.u_alpha, 0.90 * alpha); gl.uniform1f(cLoc.u_time, tSec);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}

function renderFlowMapScene(mvp, eye, tSec, alpha) {
  // 1. Crisp spine vector connecting Dipole Repeller -> Local Group (Us) -> Virgo -> Great Attractor -> Shapley
  gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(lineProg); enableAttribs([lLoc.a_pos]);
  gl.bindBuffer(gl.ARRAY_BUFFER, flowSpineLine.vb); gl.vertexAttribPointer(lLoc.a_pos, 3, gl.FLOAT, false, 12, 0);
  gl.uniformMatrix4fv(lLoc.u_mvp, false, mvp);
  gl.uniform4f(lLoc.u_color, 0.55, 0.85, 1.0, 0.36 * alpha);
  gl.drawArrays(gl.LINE_STRIP, 0, flowSpineLine.count);

  // 2. 4,500 GPU-animated Laniakea Supercluster gravitational flow streamline particles!
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
  gl.useProgram(flowProg); enableAttribs([flLoc.a_start, flLoc.a_ctrl, flLoc.a_end, flLoc.a_meta]);
  gl.bindBuffer(gl.ARRAY_BUFFER, laniakeaFlow.vb);
  gl.vertexAttribPointer(flLoc.a_start, 3, gl.FLOAT, false, 48, 0);
  gl.vertexAttribPointer(flLoc.a_ctrl, 3, gl.FLOAT, false, 48, 12);
  gl.vertexAttribPointer(flLoc.a_end, 3, gl.FLOAT, false, 48, 24);
  gl.vertexAttribPointer(flLoc.a_meta, 3, gl.FLOAT, false, 48, 36);
  gl.uniformMatrix4fv(flLoc.u_mvp, false, mvp);
  gl.uniform1f(flLoc.u_time, flowTime); gl.uniform1f(flLoc.u_pixelRatio, pixelRatio); gl.uniform1f(flLoc.u_alpha, alpha);
  gl.drawArrays(gl.POINTS, 0, laniakeaFlow.count);

  // 3. Glowing 3D Fresnel nodes for Dipole Repeller, Local Group (Us), Virgo, Great Attractor & Shapley
  gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
  gl.useProgram(shellProg); enableAttribs([shLoc.a_pos, shLoc.a_norm]);
  gl.bindBuffer(gl.ARRAY_BUFFER, sphereMesh.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, sphereMesh.ib);
  gl.vertexAttribPointer(shLoc.a_pos, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(shLoc.a_norm, 3, gl.FLOAT, false, 24, 12);
  gl.uniformMatrix4fv(shLoc.u_mvp, false, mvp); gl.uniform3f(shLoc.u_camPos, eye[0], eye[1], eye[2]);
  for (let i = 0; i < FLOW_NODES.length; i++) {
    const n = FLOW_NODES[i], pulse = 1.0 + 0.06 * Math.sin(tSec * 2.0 + i);
    gl.uniformMatrix4fv(shLoc.u_model, false, mat4Mul(mat4Translate(n.pos[0], n.pos[1], n.pos[2]), mat4Scale(n.radius * pulse)));
    gl.uniform4f(shLoc.u_color, n.col[0], n.col[1], n.col[2], (i === 0 ? 0.55 : 0.92) * alpha);
    gl.drawElements(gl.TRIANGLES, sphereMesh.count, gl.UNSIGNED_SHORT, 0);
  }
}

let lastFrameTime = performance.now(), dateSyncTick = 0;

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - lastFrameTime) * 0.001, 0.05);
  lastFrameTime = now;
  const tSec = now * 0.001;

  solarBlend += (solarTarget - solarBlend) * Math.min(1, dt * 4.5); if (Math.abs(solarTarget - solarBlend) < 0.003) solarBlend = solarTarget;
  bhBlend += (bhTarget - bhBlend) * Math.min(1, dt * 4.5); if (Math.abs(bhTarget - bhBlend) < 0.003) bhBlend = bhTarget;
  mvBlend += (mvTarget - mvBlend) * Math.min(1, dt * 4.5); if (Math.abs(mvTarget - mvBlend) < 0.003) mvBlend = mvTarget;
  flowBlend += (flowTarget - flowBlend) * Math.min(1, dt * 4.5); if (Math.abs(flowTarget - flowBlend) < 0.003) flowBlend = flowTarget;

  if (!paused) {
    if (viewMode === 'galaxy') simTime += dt * galSpeed;
    else if (viewMode === 'blackhole') bhTime += dt * bhSpeed;
    else if (viewMode === 'solar') solarJ2000Days += dt * solarSpeed;
    else if (viewMode === 'flow') flowTime += dt * (0.4 + galSpeed * 0.12);
    else mvCam.yaw += dt * 0.05;
  }

  if (viewMode === 'galaxy') {
    timeCounterEl.textContent = simTime < 1000 ? `${simTime.toFixed(1)} Myr` : `${Math.round(simTime).toLocaleString()} Myr`;
    orbitCounterEl.textContent = currentUniverse.id === 'our' ? `${(simTime / 230.0).toFixed(2)} Solar orbits` : currentUniverse.shortName;
  } else if (viewMode === 'flow') {
    timeCounterEl.textContent = '~600 km/s';
    orbitCounterEl.textContent = '2.16M km/h vs CMB';
  } else if (viewMode === 'multiverse') {
    timeCounterEl.textContent = '5 Real Galaxies';
    orbitCounterEl.textContent = 'Extragalactic Cosmic Web';
  } else if (viewMode === 'blackhole') {
    const dil = Math.sqrt(Math.max(0.05, 1.0 - 1.0 / Math.max(bhCam.dist, 1.06)));
    timeCounterEl.textContent = `${(dil * 100).toFixed(1)}% rate`;
    orbitCounterEl.textContent = `Time dilation at ${bhCam.dist.toFixed(1)} r_s`;
  } else {
    const curD = new Date(J2000_MS + solarJ2000Days * 86400000);
    timeCounterEl.textContent = curD.toISOString().slice(0, 10);
    orbitCounterEl.textContent = `J2000 + ${Math.round(solarJ2000Days).toLocaleString()} d`;
    if (++dateSyncTick % 45 === 0 && document.activeElement !== datePicker) syncDatePicker();
  }

  const ac = activeCam();
  if (flyAnim && flyAnim.mode === viewMode) {
    const t = Math.min(1, (now - flyAnim.startTime) / flyAnim.duration);
    const e = t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2;
    let dest = flyAnim.toTarget;
    if (viewMode === 'galaxy' && trackedLandmark) dest = getLandmarkPosition(trackedLandmark, simTime);
    if (viewMode === 'solar' && trackedSolarBody) dest = getSolarBodyPosition(trackedSolarBody, solarJ2000Days);
    ac.target[0] = flyAnim.fromTarget[0] + (dest[0] - flyAnim.fromTarget[0]) * e;
    ac.target[1] = flyAnim.fromTarget[1] + (dest[1] - flyAnim.fromTarget[1]) * e;
    ac.target[2] = flyAnim.fromTarget[2] + (dest[2] - flyAnim.fromTarget[2]) * e;
    ac.dist = flyAnim.fromDist + (flyAnim.toDist - flyAnim.fromDist) * e;
    ac.pitch = flyAnim.fromPitch + (flyAnim.toPitch - flyAnim.fromPitch) * e;
    ac.yaw = flyAnim.fromYaw + (flyAnim.toYaw - flyAnim.fromYaw) * e;
    syncZoomUI(); if (t >= 1) flyAnim = null;
  } else {
    if (activePointers.size === 0) { ac.yaw += ac.vYaw; ac.pitch = Math.max(-1.42, Math.min(1.48, ac.pitch + ac.vPitch)); ac.vYaw *= 0.90; ac.vPitch *= 0.90; }
    if (viewMode === 'galaxy' && trackedLandmark) { const lp = getLandmarkPosition(trackedLandmark, simTime); ac.target[0]=lp[0]; ac.target[1]=lp[1]; ac.target[2]=lp[2]; }
    else if (viewMode === 'solar' && trackedSolarBody) { const bp = getSolarBodyPosition(trackedSolarBody, solarJ2000Days); ac.target[0]=bp[0]; ac.target[1]=bp[1]; ac.target[2]=bp[2]; }
  }

  const cosP = Math.cos(ac.pitch);
  const eye = [ac.target[0] + ac.dist*cosP*Math.sin(ac.yaw), ac.target[1] + ac.dist*Math.sin(ac.pitch), ac.target[2] + ac.dist*cosP*Math.cos(ac.yaw)];
  const proj = mat4Perspective(48 * Math.PI / 180, viewportW / Math.max(viewportH, 1), viewMode === 'solar' ? 0.12 : 0.25, 1600.0);
  const view = mat4LookAt(eye, ac.target, [0, 1, 0]);
  const mvp = mat4Mul(proj, view);
  currentMVP = mvp;

  gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  if (bhBlend < 0.99) {
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    const bgMVP = mat4Mul(proj, mat4LookAt([0,0,0], [ac.target[0]-eye[0], ac.target[1]-eye[1], ac.target[2]-eye[2]], [0,1,0]));
    gl.useProgram(bgProg); enableAttribs([bLoc.a_pos, bLoc.a_col, bLoc.a_size, bLoc.a_band]);
    gl.bindBuffer(gl.ARRAY_BUFFER, bgBuffer);
    gl.vertexAttribPointer(bLoc.a_pos, 3, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(bLoc.a_col, 4, gl.FLOAT, false, 36, 12);
    gl.vertexAttribPointer(bLoc.a_size, 1, gl.FLOAT, false, 36, 28); gl.vertexAttribPointer(bLoc.a_band, 1, gl.FLOAT, false, 36, 32);
    gl.uniformMatrix4fv(bLoc.u_mvp, false, bgMVP); gl.uniform1f(bLoc.u_pixelRatio, pixelRatio); gl.uniform1f(bLoc.u_bandAlpha, solarBlend);
    gl.drawArrays(gl.POINTS, 0, BG_STAR_COUNT);
  }

  const galAlpha = Math.max(0, 1.0 - solarBlend - bhBlend - mvBlend - flowBlend);
  if (galAlpha > 0.01) {
    const gCosP = Math.cos(cam.pitch), gEye = [cam.target[0]+cam.dist*gCosP*Math.sin(cam.yaw), cam.target[1]+cam.dist*Math.sin(cam.pitch), cam.target[2]+cam.dist*gCosP*Math.cos(cam.yaw)];
    const gMVP = viewMode === 'galaxy' ? mvp : mat4Mul(proj, mat4LookAt(gEye, cam.target, [0,1,0]));

    if (currentUniverse.id === 'our') {
      gl.useProgram(bgProg); enableAttribs([bLoc.a_pos, bLoc.a_col, bLoc.a_size, bLoc.a_band]);
      gl.bindBuffer(gl.ARRAY_BUFFER, satGalBuffer);
      gl.vertexAttribPointer(bLoc.a_pos, 3, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(bLoc.a_col, 4, gl.FLOAT, false, 36, 12);
      gl.vertexAttribPointer(bLoc.a_size, 1, gl.FLOAT, false, 36, 28); gl.vertexAttribPointer(bLoc.a_band, 1, gl.FLOAT, false, 36, 32);
      gl.uniformMatrix4fv(bLoc.u_mvp, false, gMVP); gl.uniform1f(bLoc.u_pixelRatio, pixelRatio); gl.uniform1f(bLoc.u_bandAlpha, galAlpha);
      gl.drawArrays(gl.POINTS, 0, SAT_GAL_COUNT);
    }
    if (showGrid) {
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      drawPolarGrid(gMVP, [10, 26.67, 50], galAlpha);
      // Also draw Milky Way -> Andromeda (~110 km/s) approach vector!
      gl.bindBuffer(gl.ARRAY_BUFFER, andromedaVecLine.vb); gl.vertexAttribPointer(lLoc.a_pos, 3, gl.FLOAT, false, 12, 0);
      gl.uniformMatrix4fv(lLoc.u_mvp, false, gMVP); gl.uniform4f(lLoc.u_color, 1.0, 0.82, 0.55, 0.35 * galAlpha);
      gl.drawArrays(gl.LINES, 0, 2);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    }

    gl.useProgram(galaxyProg); enableAttribs([gLoc.a_polar, gLoc.a_color, gLoc.a_meta]);
    gl.bindBuffer(gl.ARRAY_BUFFER, galaxyBuffer);
    gl.vertexAttribPointer(gLoc.a_polar, 4, gl.FLOAT, false, 44, 0); gl.vertexAttribPointer(gLoc.a_color, 4, gl.FLOAT, false, 44, 16); gl.vertexAttribPointer(gLoc.a_meta, 3, gl.FLOAT, false, 44, 32);
    gl.uniformMatrix4fv(gLoc.u_mvp, false, gMVP); gl.uniform1f(gLoc.u_time, simTime); gl.uniform1f(gLoc.u_pixelRatio, pixelRatio);
    gl.uniform1f(gLoc.u_camDist, cam.dist); gl.uniform1f(gLoc.u_globalAlpha, galAlpha);
    gl.drawArrays(gl.POINTS, 0, STAR_COUNT);

    if (currentUniverse.id === 'our') {
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(dustProg); enableAttribs([dLoc.a_polar, dLoc.a_size]);
      gl.bindBuffer(gl.ARRAY_BUFFER, dustBuffer);
      gl.vertexAttribPointer(dLoc.a_polar, 4, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(dLoc.a_size, 1, gl.FLOAT, false, 20, 16);
      gl.uniformMatrix4fv(dLoc.u_mvp, false, gMVP); gl.uniform1f(dLoc.u_time, simTime); gl.uniform1f(dLoc.u_pixelRatio, pixelRatio); gl.uniform1f(dLoc.u_globalAlpha, galAlpha);
      gl.drawArrays(gl.POINTS, 0, DUST_COUNT);
    }
  }

  if (solarBlend > 0.01) {
    const sCosP = Math.cos(solarCam.pitch), sEye = [solarCam.target[0]+solarCam.dist*sCosP*Math.sin(solarCam.yaw), solarCam.target[1]+solarCam.dist*Math.sin(solarCam.pitch), solarCam.target[2]+solarCam.dist*sCosP*Math.cos(solarCam.yaw)];
    const sView = viewMode === 'solar' ? view : mat4LookAt(sEye, solarCam.target, [0,1,0]);
    renderSolarSystem(proj, sView, viewMode === 'solar' ? mvp : mat4Mul(proj, sView), sEye, tSec, solarBlend);
  }

  if (bhBlend > 0.01) {
    const bCosP = Math.cos(bhCam.pitch), bEye = [bhCam.dist*bCosP*Math.sin(bhCam.yaw), bhCam.dist*Math.sin(bhCam.pitch), bhCam.dist*bCosP*Math.cos(bhCam.yaw)];
    const bView = viewMode === 'blackhole' ? view : mat4LookAt(bEye, [0,0,0], [0,1,0]);
    renderBlackHoleScene(proj, bView, viewMode === 'blackhole' ? mvp : mat4Mul(proj, bView), bEye, bhBlend);
  }

  if (mvBlend > 0.01) {
    const mCosP = Math.cos(mvCam.pitch), mEye = [mvCam.target[0]+mvCam.dist*mCosP*Math.sin(mvCam.yaw), mvCam.target[1]+mvCam.dist*Math.sin(mvCam.pitch), mvCam.target[2]+mvCam.dist*mCosP*Math.cos(mvCam.yaw)];
    const mMVP = viewMode === 'multiverse' ? mvp : mat4Mul(proj, mat4LookAt(mEye, mvCam.target, [0,1,0]));
    renderMultiverseScene(mMVP, mEye, tSec, mvBlend);
  }

  if (flowBlend > 0.01) {
    const fCosP = Math.cos(flowCam.pitch), fEye = [flowCam.target[0]+flowCam.dist*fCosP*Math.sin(flowCam.yaw), flowCam.target[1]+flowCam.dist*Math.sin(flowCam.pitch), flowCam.target[2]+flowCam.dist*fCosP*Math.cos(flowCam.yaw)];
    const fMVP = viewMode === 'flow' ? mvp : mat4Mul(proj, mat4LookAt(fEye, flowCam.target, [0,1,0]));
    renderFlowMapScene(fMVP, fEye, tSec, flowBlend);
  }

  // 5. Projected 3D Markers (smart category & proximity filtering!)
  for (let i = 0; i < markerEls.length; i++) {
    const { item, el } = markerEls[i];
    if (viewMode === 'solar' && !showLabels) { el.style.opacity = '0'; el.style.pointerEvents = 'none'; continue; }
    let pos;
    if (viewMode === 'flow') pos = [item.pos[0], item.pos[1] + item.radius + 3.2, item.pos[2]];
    else if (viewMode === 'multiverse') pos = [item.bubblePos[0], item.bubblePos[1] + 11.5, item.bubblePos[2]];
    else if (viewMode === 'galaxy') pos = getLandmarkPosition(item, simTime);
    else { const bp = getSolarBodyPosition(item, solarJ2000Days); pos = [bp[0], bp[1] + bodyRadius(item) * 1.28 + 0.36, bp[2]]; }
    const scr = projectToScreen(pos, mvp, viewportW, viewportH);
    let hide = false;
    if (viewMode === 'solar' && (item.parentId || item.l2Earth)) {
      const bp = getSolarBodyPosition(item, solarJ2000Days);
      hide = Math.hypot(eye[0]-bp[0], eye[1]-bp[1], eye[2]-bp[2]) > 28 && (!trackedSolarBody || trackedSolarBody.id !== item.id);
    } else if (viewMode === 'galaxy' && currentUniverse.id === 'our') {
      const isTracked = trackedLandmark && trackedLandmark.id === item.id;
      if (!isTracked) {
        if (galaxyCatFilter === 'featured') {
          if (!item.featured) {
            const dCam = Math.hypot(eye[0]-pos[0], eye[1]-pos[1], eye[2]-pos[2]);
            hide = dCam > 34;
          }
        } else if (galaxyCatFilter !== 'all') {
          hide = item.cat !== galaxyCatFilter;
        }
      }
    }
    if (hide || !scr || scr.x < -40 || scr.x > viewportW + 40 || scr.y < -30 || scr.y > viewportH + 30) {
      el.style.opacity = '0'; el.style.pointerEvents = 'none';
    } else {
      el.style.opacity = '1'; el.style.pointerEvents = 'auto';
      el.style.left = `${scr.x.toFixed(1)}px`; el.style.top = `${scr.y.toFixed(1)}px`;
    }
  }

  if (infoPanel.classList.contains('open')) drawIllustration(tSec, activeIllusType);
}

requestAnimationFrame(frame);
