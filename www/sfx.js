let actx = null, mg = null, muted = false, bgmOn = false, stepIdx = 0;
function initSfx() {
  if (!actx) { actx = new (window.AudioContext || window.webkitAudioContext)(); mg = actx.createGain(); mg.gain.value = muted ? 0 : 0.7; mg.connect(actx.destination); }
  if (actx.state === 'suspended') actx.resume();
  if (!bgmOn) { bgmOn = true; loopSegaBgm(); }
}
function toggleMute() { initSfx(); muted = !muted; if (mg) mg.gain.value = muted ? 0 : 0.7; document.getElementById('mBtn').innerText = muted ? '🔇' : '🔊'; }
function note(freq, dur, type = 'square', vol = 0.14) {
  if (!actx || muted || !freq) return;
  const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(mg); o.start(t); o.stop(t + dur);
}
function loopSegaBgm() {
  const mel = new Array(330, 392, 494, 523, 494, 392, 330, 294, 330, 392, 587, 523, 494, 392, 440, 0);
  const bas = new Array(165, 165, 196, 196, 131, 131, 147, 147, 165, 165, 196, 196, 220, 220, 196, 147);
  setInterval(() => { if (actx && actx.state === 'running' && !muted) { note(mel[stepIdx % mel.length], 0.16, 'square', 0.08); note(bas[stepIdx % bas.length], 0.18, 'triangle', 0.14); stepIdx++; } }, 210);
}
function sfxJump() { initSfx(); note(240, 0.18, 'square', 0.18); setTimeout(() => note(480, 0.14, 'square', 0.15), 60); }
function sfxKick() { initSfx(); note(120, 0.16, 'sawtooth', 0.25); }
function sfxHook() { initSfx(); note(620, 0.12, 'triangle', 0.2); }
function sfxCoin() { initSfx(); note(988, 0.08, 'square', 0.18); setTimeout(() => note(1319, 0.2, 'square', 0.18), 75); }
function sfxHit() { initSfx(); note(95, 0.25, 'sawtooth', 0.3); }
