const cv = document.getElementById('c'), ctx = cv.getContext('2d');
let W = cv.width = window.innerWidth, H = cv.height = window.innerHeight;
window.addEventListener('resize', () => { W = cv.width = window.innerWidth; H = cv.height = window.innerHeight; });
const T = 44, DEPTH = 18;
const MAP = ["1111111111111111","1000002000010001","1011000030010301","1000030000000001","1002000110000201","1110000000030001","1000030020000001","1030000000110041","1000002000000001","1111111111111111"];
let lvl = 1, hp = 3, keys = 0, gold = 0, won = false;
let pl = { x: 1.5*T, y: 1.5*T, z: 0, vz: 0, dir: 0, walk: 0, inv: 0 };
let barrels = [], chests = [], enemies = [], hook = null, parts = [];
const dirs = { up: false, down: false, left: false, right: false };
document.querySelectorAll('.dbtn').forEach(b => {
  const d = b.dataset.dir;
  b.addEventListener('touchstart', e => { e.preventDefault(); initSfx(); dirs[d] = true; b.style.background = '#f59e0b'; });
  b.addEventListener('touchend', e => { e.preventDefault(); dirs[d] = false; b.style.background = 'rgba(15,23,42,0.75)'; });
});
function initLvl() {
  barrels = []; chests = []; enemies = []; hook = null; parts = []; keys = 0; won = false;
  pl = { x: 1.5*T, y: 1.5*T, z: 0, vz: 0, dir: 0, walk: 0, inv: 0 };
  for (let r = 0; r < MAP.length; r++) for (let c = 0; c < MAP[r].length; c++) {
    const ch = MAP[r][c], x = (c + 0.5) * T, y = (r + 0.5) * T;
    if (ch === '2') barrels.push({ x, y, vx: 0, vy: 0, active: true });
    if (ch === '3') chests.push({ x, y, open: false, hasKey: chests.filter(k => k.hasKey).length < 3 });
  }
  [,,,].forEach(([c, r]) => enemies.push({ x: (c+0.5)*T, y: (r+0.5)*T, stun: 0, hp: 1 }));
  updateHud();
}
function updateHud() { document.getElementById('hp').innerText = hp; document.getElementById('keys').innerText = `${keys}/3`; document.getElementById('gold').innerText = gold; document.getElementById('lvl').innerText = lvl; }
function solid(x, y) { const c = Math.floor(x / T), r = Math.floor(y / T); return !MAP[r] || MAP[r][c] === '1'; }
function doJump() { if (pl.z === 0) { pl.vz = 7.5; sfxJump(); } }
function kickBarrel() { sfxKick(); const ang = [Math.PI/2, 0, Math.PI, -Math.PI/2][pl.dir]; for (let b of barrels) if (b.active && Math.hypot(b.x - pl.x, b.y - pl.y) < T * 1.35) { b.vx = Math.cos(ang)*9.5; b.vy = Math.sin(ang)*9.5; return; } }
function useHook() { if (hook) return; sfxHook(); const ang = [Math.PI/2, 0, Math.PI, -Math.PI/2][pl.dir]; hook = { x: pl.x, y: pl.y, vx: Math.cos(ang)*14, vy: Math.sin(ang)*14, back: false, t: 0 }; }
function boom(x, y, col) { for (let i = 0; i < 12; i++) parts.push({ x, y, vx: (Math.random()-0.5)*7, vy: (Math.random()-0.5)*7, life: 22, col }); }
function showEnd(t, s, w) { won = w; document.getElementById('mT').innerText = t; document.getElementById('mS').innerText = s; document.getElementById('modal').style.display = 'flex'; }
function nextLvl() { document.getElementById('modal').style.display = 'none'; if (won) lvl++; else hp = 3; initLvl(); }
function drawBox25D(x, y, w, h, d, topCol, frontCol, sideCol) {
  ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.fillRect(x - w/2 + 5, y - h/2 + 6, w, h);
  ctx.fillStyle = frontCol; ctx.fillRect(x - w/2, y - h/2, w, h);
  ctx.fillStyle = topCol; ctx.fillRect(x - w/2, y - h/2 - d, w, h);
  ctx.fillStyle = sideCol; ctx.fillRect(x - w/2, y + h/2 - d, w, d);
}
function loop() {
  requestAnimationFrame(loop);
  let dx = (dirs.right ? 1 : 0) - (dirs.left ? 1 : 0), dy = (dirs.down ? 1 : 0) - (dirs.up ? 1 : 0);
  if (dx || dy) { const l = Math.hypot(dx, dy); dx = (dx/l)*3.4; dy = (dy/l)*3.4; pl.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 2) : (dy > 0 ? 0 : 3); if (!solid(pl.x + dx, pl.y)) pl.x += dx; if (!solid(pl.x, pl.y + dy)) pl.y += dy; }
  if (pl.z > 0 || pl.vz !== 0) { pl.z += pl.vz; pl.vz -= 0.48; if (pl.z <= 0) { pl.z = 0; pl.vz = 0; } }
  if (pl.inv > 0) pl.inv--;
  if (hook) {
    hook.t++;
    if (!hook.back) {
      hook.x += hook.vx; hook.y += hook.vy;
      if (hook.t > 14 || solid(hook.x, hook.y)) hook.back = true;
      for (let c of chests) if (!c.open && Math.hypot(c.x - hook.x, c.y - hook.y) < 28) { c.open = true; hook.back = true; boom(c.x, c.y, '#fbbf24'); if (c.hasKey) keys++; else gold += 25; sfxCoin(); updateHud(); }
      for (let e of enemies) if (e.hp > 0 && Math.hypot(e.x - hook.x, e.y - hook.y) < 28) { e.stun = 120; hook.back = true; sfxHit(); }
    } else { const a = Math.atan2(pl.y - hook.y, pl.x - hook.x); hook.x += Math.cos(a)*15; hook.y += Math.sin(a)*15; if (Math.hypot(pl.x - hook.x, pl.y - hook.y) < 18) hook = null; }
  }
  for (let b of barrels) if (b.active && (b.vx || b.vy)) {
    b.x += b.vx; b.y += b.vy;
    for (let e of enemies) if (e.hp > 0 && Math.hypot(e.x - b.x, e.y - b.y) < 30) { e.hp = 0; gold += 15; sfxHit(); boom(e.x, e.y, '#f87171'); updateHud(); }
    if (solid(b.x, b.y)) { b.active = false; sfxHit(); boom(b.x, b.y, '#d97706'); }
  }
  for (let e of enemies) if (e.hp > 0) {
    if (e.stun > 0) { e.stun--; continue; }
    const a = Math.atan2(pl.y - e.y, pl.x - e.x), sp = 1.1 + lvl * 0.25;
    if (!solid(e.x + Math.cos(a)*sp, e.y)) e.x += Math.cos(a)*sp; if (!solid(e.x, e.y + Math.sin(a)*sp)) e.y += Math.sin(a)*sp;
    if (Math.hypot(pl.x - e.x, pl.y - e.y) < 24 && pl.z < 12 && pl.inv === 0) { hp--; pl.inv = 60; sfxHit(); updateHud(); if (hp <= 0) showEnd('ПИРАТЫ ПОБЕДИЛИ!', 'Используй бочки (A) и крюк (B)!', false); }
  }
  for (let c of chests) if (!c.open && Math.hypot(c.x - pl.x, c.y - pl.y) < 32) { c.open = true; boom(c.x, c.y, '#fbbf24'); if (c.hasKey) keys++; else gold += 25; sfxCoin(); updateHud(); }
  if (keys >= 3 && Math.hypot(pl.x - 14.5*T, pl.y - 7.5*T) < 34) { sfxCoin(); showEnd(`ОСТРОВ ${lvl} ПРОЙДЕН!`, `Собрано золота: ${gold}`, true); }
  const camX = Math.max(0, Math.min(MAP[0].length*T - W, pl.x - W/2)), camY = Math.max(-30, Math.min(MAP.length*T - H + 30, pl.y - H/2));
  ctx.fillStyle = '#0369a1'; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(-camX, -camY);
  for (let r = 0; r < MAP.length; r++) for (let c = 0; c < MAP[r].length; c++) { ctx.fillStyle = (r + c) % 2 ? '#fde68a' : '#fcd34d'; ctx.fillRect(c*T, r*T, T, T); if (MAP[r][c] === '4') { ctx.fillStyle = keys >= 3 ? '#10b981' : '#475569'; ctx.fillRect(c*T + 4, r*T + 4, T - 8, T - 8); } }
  let objs = [];
  for (let r = 0; r < MAP.length; r++) for (let c = 0; c < MAP[r].length; c++) if (MAP[r][c] === '1') objs.push({ y: (r+1)*T, draw: () => drawBox25D((c+0.5)*T, (r+0.5)*T, T, T, DEPTH, '#15803d', '#78350f', '#451a03') });
  for (let c of chests) objs.push({ y: c.y, draw: () => drawBox25D(c.x, c.y, 30, 22, 12, c.open ? '#451a03' : '#f59e0b', '#b45309', '#78350f') });
  for (let b of barrels) if (b.active) objs.push({ y: b.y, draw: () => drawBox25D(b.x, b.y, 26, 22, 14, '#d97706', '#92400e', '#451a03') });
  for (let e of enemies) if (e.hp > 0) objs.push({ y: e.y, draw: () => drawBox25D(e.x, e.y, 24, 20, 22, e.stun ? '#38bdf8' : '#f8fafc', '#dc2626', '#7f1d1d') });
  objs.push({ y: pl.y, draw: () => { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(pl.x, pl.y + 8, 14, 7, 0, 0, Math.PI*2); ctx.fill(); if (pl.inv % 6 < 3) drawBox25D(pl.x, pl.y - pl.z, 24, 20, 24, '#f97316', '#2563eb', '#1e3a8a'); }});
  objs.sort((a, b) => a.y - b.y).forEach(o => o.draw());
  if (hook) { ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(pl.x, pl.y - 12); ctx.lineTo(hook.x, hook.y - 12); ctx.stroke(); ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(hook.x, hook.y - 12, 6, 0, Math.PI*2); ctx.fill(); }
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.x += p.vx; p.y += p.vy; p.life--; ctx.fillStyle = p.col; ctx.fillRect(p.x, p.y - 10, 5, 5); if (p.life <= 0) parts.splice(i, 1); }
  ctx.restore();
}
initLvl(); loop();
