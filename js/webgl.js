'use strict';

// =========================================================================
// 4. WEBGL INITIALIZATION & ALL UPGRADED GLSL SHADERS
// =========================================================================
const canvas = document.getElementById('gl-canvas');
const gl = canvas.getContext('webgl', { antialias: true, alpha: false, depth: true, powerPreference: 'high-performance' })
        || canvas.getContext('experimental-webgl');
if (!gl) { document.getElementById('fallback-msg').style.display = 'flex'; throw new Error('WebGL unavailable'); }

function compileShader(type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(sh)); gl.deleteShader(sh); return null; }
  return sh;
}
function createProgram(vsSrc, fsSrc) {
  const prog = gl.createProgram();
  gl.attachShader(prog, compileShader(gl.VERTEX_SHADER, vsSrc));
  gl.attachShader(prog, compileShader(gl.FRAGMENT_SHADER, fsSrc));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(prog)); return null; }
  return prog;
}

let maxEnabledAttr = 0;
function enableAttribs(list) {
  for (let i = 0; i <= maxEnabledAttr; i++) gl.disableVertexAttribArray(i);
  for (const loc of list) { if (loc >= 0) { gl.enableVertexAttribArray(loc); if (loc > maxEnabledAttr) maxEnabledAttr = loc; } }
}

// Link all compiled GLSL shader programs
const galaxyProg = createProgram(GALAXY_VS, GALAXY_FS);
const dustProg = createProgram(DUST_VS, DUST_FS);
const bgProg = createProgram(BG_VS, BG_FS);
const planetProg = createProgram(PLANET_VS, PLANET_FS);
const ringProg = createProgram(RING_VS, RING_FS);
const shellProg = createProgram(SHELL_VS, SHELL_FS);
const lineProg = createProgram(LINE_VS, LINE_FS);
const coronaProg = createProgram(CORONA_VS, CORONA_FS);
const beltProg = createProgram(BELT_VS, BELT_FS);
const windProg = createProgram(WIND_VS, WIND_FS);
const cometProg = createProgram(COMET_VS, COMET_FS);
const bhProg = createProgram(BH_VS, BH_FS);
const flowProg = createProgram(FLOW_VS, FLOW_FS);
