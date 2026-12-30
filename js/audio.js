'use strict';

// =========================================================================
// 6. PROCEDURAL WEB AUDIO API SPACE AMBIENCE (ZERO EXTERNAL AUDIO FILES)
// =========================================================================
let audioCtx = null, masterGain = null, audioEnabled = false;
function initAudio() {
  if (audioCtx) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  audioCtx = new AC();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.0;
  masterGain.connect(audioCtx.destination);
  // Warm cosmic drone (3 detuned sine/triangle oscillators + gentle lowpass)
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 260;
  filter.connect(masterGain);
  for (const freq of [55.0, 82.41, 110.2, 164.81]) {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = freq < 90 ? 'sine' : 'triangle';
    osc.frequency.value = freq;
    g.gain.value = freq < 90 ? 0.16 : 0.05;
    osc.connect(g); g.connect(filter); osc.start();
  }
}
function playChime(freq) {
  if (!audioEnabled || !audioCtx) return;
  const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
  osc.type = 'sine'; osc.frequency.setValueAtTime(freq || 528, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime((freq || 528) * 1.25, audioCtx.currentTime + 0.18);
  g.gain.setValueAtTime(0.06, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.35);
  osc.connect(g); g.connect(audioCtx.destination); osc.start(); osc.stop(audioCtx.currentTime + 0.36);
}
