const cv = document.getElementById('c'), ctx = cv.getContext('2d');
let W = cv.width = window.innerWidth, H = cv.height = window.innerHeight;
window.addEventListener('resize', () => { W = cv.width = window.innerWidth; H = cv.height = window.innerHeight; });
let lvl = 1, hp = 3, bugs = 0, pts = 0, won = false, tick = 0, keys = { L: false, R: false };
const bindBtn = (id, k) => { const el = document.getElementById(id); el.addEventListener('touchstart', e => { e.preventDefault(); initSfx(); keys[k] = true; el.style.background = '#d97706'; }); el.addEventListener('touchend', e => { e.preventDefault(); keys[k] = false; el.style.background = 'rgba(15,23,42,.75)'; }); };
bindBtn('bL', 'L'); bindBtn('bR', 'R');
let pl = { x: 90, y: 180, vx: 0, vy: 0, w: 34, h: 30, grounded: false, dir: 1, roar: 0, inv: 0 };
let plats = [], foes = [], items = [], falls = new Array(210, 890, 1480);
function initLvl() {
  bugs = 0; won = false; pl = { x: 90, y: 180, vx: 0, vy: 0, w: 34, h: 30, grounded: false, dir: 1, roar: 0, inv: 0 };
  plats = [{ x: 0, y: H - 64, w: 460, h: 64 }, { x: 520, y: H - 90, w: 340, h: 90 }, { x: 260, y: H - 190, w: 220, h: 28 }, { x: 640, y: H - 220, w: 240, h: 28 }, { x: 930, y: H - 64, w: 520, h: 64 }, { x: 1060, y: H - 185, w: 260, h: 28 }, { x: 1520, y: H - 110, w: 360, h: 110 }, { x: 1940, y: H - 70, w: 460, h: 70 }];
  foes = [{ x: 620, y: H - 118, min: 530, max: 830, vx: 1.5, stun: 0, alive: true }, { x: 1120, y: H - 92, min: 950, max: 1410, vx: -1.8, stun: 0, alive: true }, { x: 1650, y: H - 138, min: 1540, max: 1850, vx: 2.0, stun: 0, alive: true }];
  items = [{ x: 340, y: H - 225, got: false }, { x: 750, y: H - 255, got: false }, { x: 1180, y: H - 220, got: false }, { x: 1680, y: H - 145, got: false }, { x: 2100, y: H - 105, got: false }];
  updateHud();
}
function updateHud() { document.getElementById('hp').innerText = hp; document.getElementById('bugs').innerText = `${bugs}/5`; document.getElementById('pts').innerText = pts; document.getElementById('lvl').innerText = lvl; }
function doJump() { initSfx(); if (pl.grounded) { pl.vy = -11.8; pl.grounded = false; sfxJump(); } }
function doRoar() { initSfx(); pl.roar = 18; sfxKick(); for (let f of foes) if (f.alive && Math.abs(f.x - pl.x) < 110 && Math.abs(f.y - pl.y) < 55) f.stun = 140; }
function showEnd(t, s, w) { won = w; document.getElementById('mT').innerText = t; document.getElementById('mS').innerText = s; document.getElementById('modal').style.display = 'flex'; }
function nextLvl() { document.getElementById('modal').style.display = 'none'; if (won) lvl++; else hp = 3; initLvl(); }
function draw16BitPlatform(p) {
  ctx.fillStyle = '#451a03'; ctx.fillRect(p.x, p.y + 8, p.w, p.h - 8);
  ctx.fillStyle = '#78350f'; for (let x = p.x + 6; x < p.x + p.w - 10; x += 22) ctx.fillRect(x, p.y + 14, 12, p.h - 18);
  ctx.fillStyle = '#15803d'; ctx.fillRect(p.x, p.y, p.w, 10);
  ctx.fillStyle = '#22c55e'; for (let x = p.x; x < p.x + p.w; x += 12) ctx.fillRect(x, p.y, 8, 6 + (x % 5));
}
function drawLion(x, y, dir, frame, roar) {
  ctx.save(); ctx.translate(x + 17, y + 15); ctx.scale(dir, 1); const leg = Math.sin(frame * 0.35) * 5;
  ctx.fillStyle = '#b45309'; ctx.fillRect(-14, 4 - leg, 6, 11); ctx.fillRect(6, 4 + leg, 6, 11);
  ctx.fillStyle = '#f59e0b'; ctx.fillRect(-15, -6, 28, 14); ctx.fillRect(8, -14, 14, 13);
  ctx.fillStyle = '#fde68a'; ctx.fillRect(16, -9, 7, 7); ctx.fillStyle = '#78350f'; ctx.fillRect(10, -17, 5, 4);
  ctx.strokeStyle = '#d97706'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-15, -2); ctx.quadraticCurveTo(-24, -10 + leg, -22, 2); ctx.stroke();
  if (roar > 0) { ctx.strokeStyle = 'rgba(253,224,71,0.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(24, -6, 12 + (18 - roar)*2, -0.7, 0.7); ctx.stroke(); }
  ctx.restore();
}
function loop() {
  requestAnimationFrame(loop); tick++; ctx.imageSmoothingEnabled = false;
  if (keys.L) { pl.vx = -4.2; pl.dir = -1; } else if (keys.R) { pl.vx = 4.2; pl.dir = 1; } else pl.vx *= 0.78;
  pl.vy += 0.56; pl.x = Math.max(10, pl.x + pl.vx); pl.y += pl.vy; pl.grounded = false;
  if (pl.roar > 0) pl.roar--; if (pl.inv > 0) pl.inv--;
  for (let p of plats) if (pl.x + pl.w > p.x && pl.x < p.x + p.w && pl.y + pl.h >= p.y && pl.y + pl.h - pl.vy <= p.y + 14 && pl.vy >= 0) { pl.y = p.y - pl.h; pl.vy = 0; pl.grounded = true; }
  if (pl.y > H + 40) { hp--; sfxHit(); updateHud(); if (hp <= 0) showEnd('ИГРА ОКОНЧЕНА', 'Перепрыгивай пропасти!', false); else { pl.x = 90; pl.y = 160; pl.vy = 0; } }
  for (let f of foes) if (f.alive) {
    if (f.stun > 0) f.stun--; else { f.x += f.vx; if (f.x < f.min || f.x > f.max) f.vx *= -1; }
    if (Math.abs(pl.x - f.x) < 28 && Math.abs(pl.y - f.y) < 26) {
      if (pl.vy > 1 && pl.y + pl.h < f.y + 18) { f.alive = false; pl.vy = -9.5; pts += 50; sfxCoin(); updateHud(); }
      else if (f.stun === 0 && pl.inv === 0) { hp--; pl.inv = 65; sfxHit(); updateHud(); if (hp <= 0) showEnd('ГИЕНЫ ПОБЕДИЛИ!', 'Оглушай их рыком (B) и прыгай сверху!', false); }
    }
  }
  for (let it of items) if (!it.got && Math.hypot(pl.x + 15 - it.x, pl.y + 15 - it.y) < 30) { it.got = true; bugs++; pts += 100; sfxCoin(); updateHud(); }
  if (pl.x > 2280) { sfxCoin(); showEnd(`АКТ ${lvl} ПРОЙДЕН!`, `Собрано жуков: ${bugs}/5 • Очки: ${pts}`, true); }
  const camX = Math.max(0, Math.min(2400 - W, pl.x - W * 0.32));
  ctx.fillStyle = '#064e3b'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#047857';
  for (let i = 0; i < 14; i++) ctx.fillRect(i * 220 - (camX * 0.25) % 220, 60, 70, H);
  ctx.save(); ctx.translate(-camX, 0);
  for (let wx of falls) { ctx.fillStyle = '#0284c7'; ctx.fillRect(wx, 0, 34, H); ctx.fillStyle = '#7dd3fc'; for (let y = (tick * 6) % 24; y < H; y += 24) ctx.fillRect(wx + 6, y, 8, 12); }
  plats.forEach(draw16BitPlatform);
  for (let it of items) if (!it.got) { ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(it.x, it.y + Math.sin(tick*0.1)*3, 9, 0, Math.PI*2); ctx.fill(); }
  for (let f of foes) if (f.alive) { ctx.fillStyle = f.stun ? '#38bdf8' : '#57534e'; ctx.fillRect(f.x, f.y, 34, 26); ctx.fillStyle = '#ef4444'; ctx.fillRect(f.x + (f.vx > 0 ? 24 : 4), f.y + 5, 5, 5); }
  ctx.fillStyle = '#fbbf24'; ctx.fillRect(2310, H - 150, 8, 80); ctx.fillStyle = '#ef4444'; ctx.fillRect(2318, H - 150, 36, 22);
  if (pl.inv % 6 < 3) drawLion(pl.x, pl.y, pl.dir, Math.abs(pl.vx) > 0.3 ? tick : 0, pl.roar);
  ctx.restore();
}
initLvl(); loop();
