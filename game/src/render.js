// render.js — all world drawing: tiles, nodes, buildings, survivor, wolves, light and weather.
import { WORLD } from './config.js';

const GRASS = ['#4a7c3a', '#55853f', '#3f7034'];
export function drawWorld(G) {
  const { ctx, cam } = G;
  const x0 = cam.x - 60, y0 = cam.y - 60, x1 = cam.x + G.W + 60, y1 = cam.y + G.H + 60;
  for (const t of G.world.tiles) {
    if (t.x < x0 || t.y < y0 || t.x > x1 || t.y > y1) continue;
    ctx.fillStyle = GRASS[t.shade];
    ctx.fillRect(t.x - cam.x, t.y - cam.y, WORLD.tile + 1, WORLD.tile + 1);
    if (t.speck > 0.72) { ctx.fillStyle = 'rgba(255,240,170,0.20)'; ctx.fillRect(t.x - cam.x + 8 + t.speck * 20, t.y - cam.y + 10 + t.speck * 14, 3, 3); }
  }
  drawPond(G);
  const drawables = [];
  for (const n of G.world.nodes) if (n.x > x0 && n.y > y0 && n.x < x1 && n.y < y1) drawables.push({ y: n.y, fn: () => drawNode(G, n) });
  for (const b of G.world.buildings) drawables.push({ y: b.y, fn: () => drawBuilding(G, b) });
  for (const w of G.wolves) drawables.push({ y: w.y, fn: () => drawWolf(G, w) });
  drawables.push({ y: G.player.y, fn: () => drawPlayer(G) });
  drawables.sort((a, b) => a.y - b.y).forEach(d => d.fn());
  drawGhost(G);
  drawFloaters(G);
  drawNightLight(G);
  drawWeather(G);
}
function drawPond(G) {
  const { ctx, cam } = G, p = G.world.pond;
  const x = p.x - cam.x, y = p.y - cam.y;
  ctx.fillStyle = '#c9b078'; ctx.beginPath(); ctx.ellipse(x, y, p.r + 14, p.r * 0.72 + 12, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#3d7ea6'; ctx.beginPath(); ctx.ellipse(x, y, p.r, p.r * 0.72, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(180,225,255,0.5)';
  for (let i = 0; i < 5; i++) ctx.fillRect(x - p.r * 0.6 + i * 34, y - 16 + (i % 3) * 18, 22, 3);
  ctx.fillStyle = '#eaf6ff'; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('POND — press F to drink', x, y - p.r * 0.72 - 16);
}
function drawNode(G, n) {
  const { ctx, cam } = G;
  const x = n.x - cam.x, y = n.y - cam.y;
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(x, y + 14, 20 * n.scale, 7, 0, 0, 6.29); ctx.fill();
  if (n.hp <= 0) {
    ctx.fillStyle = '#6b543a'; ctx.fillRect(x - 7, y - 4, 14, 9);
    ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.font = '10px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('regrowing…', x, y + 22);
    return;
  }
  const sway = Math.sin(G.clock.total * 1.4 + n.sway) * 2;
  if (n.kind === 'tree') {
    ctx.fillStyle = '#6b4a2c'; ctx.fillRect(x - 4, y - 16, 8, 30);
    ctx.fillStyle = '#2e5d2a'; ctx.beginPath(); ctx.arc(x + sway, y - 34, 26 * n.scale, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#3a7233'; ctx.beginPath(); ctx.arc(x - 12 + sway, y - 24, 18 * n.scale, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#47863d'; ctx.beginPath(); ctx.arc(x + 10 + sway, y - 44, 15 * n.scale, 0, 6.29); ctx.fill();
  } else if (n.kind === 'rock') {
    ctx.fillStyle = '#8d9299'; ctx.beginPath();
    ctx.moveTo(x - 20, y + 12); ctx.lineTo(x - 12, y - 14); ctx.lineTo(x + 6, y - 20); ctx.lineTo(x + 20, y - 6); ctx.lineTo(x + 16, y + 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#aeb4ba'; ctx.beginPath(); ctx.moveTo(x - 12, y - 14); ctx.lineTo(x + 6, y - 20); ctx.lineTo(x + 4, y - 4); ctx.lineTo(x - 8, y - 2); ctx.closePath(); ctx.fill();
  } else if (n.kind === 'bush') {
    ctx.fillStyle = '#2f6b2c'; ctx.beginPath(); ctx.arc(x, y - 6, 17 * n.scale, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#3d8338'; ctx.beginPath(); ctx.arc(x - 8, y - 12, 11, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#e0455a';
    [[-8, -14], [6, -8], [0, -20], [10, -16], [-2, -4]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(x + dx, y + dy, 3.4, 0, 6.29); ctx.fill(); });
  } else {
    const pulse = 0.7 + Math.sin(G.clock.total * 3 + n.sway) * 0.3;
    ctx.fillStyle = '#5a4632'; ctx.fillRect(x - 11, y - 6, 22, 14);
    ctx.fillStyle = `rgba(255,${140 + pulse * 60},40,${pulse})`;
    ctx.beginPath(); ctx.arc(x, y - 8, 7, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('EMBER', x, y - 20);
  }
  if (n.hp < n.maxHp) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x - 16, y - 66, 32, 5);
    ctx.fillStyle = '#ffd977'; ctx.fillRect(x - 15, y - 65, 30 * n.hp / n.maxHp, 3);
  }
}
function drawBuilding(G, b) {
  const { ctx, cam } = G;
  const x = b.x - cam.x, y = b.y - cam.y;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x, y + 12, 22, 7, 0, 0, 6.29); ctx.fill();
  if (b.kind === 'campfire') {
    ctx.fillStyle = '#7d7d7d';
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 15, y + Math.sin(a) * 8 + 4, 4.5, 0, 6.29); ctx.fill(); }
    ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x - 11, y + 6); ctx.lineTo(x + 11, y - 2); ctx.moveTo(x + 11, y + 6); ctx.lineTo(x - 11, y - 2); ctx.stroke();
    const f = 1 + Math.sin(G.clock.total * 11 + b.flicker) * 0.18;
    ctx.fillStyle = '#ff7a26'; ctx.beginPath(); ctx.moveTo(x - 9, y + 2); ctx.quadraticCurveTo(x, y - 26 * f, x + 9, y + 2); ctx.fill();
    ctx.fillStyle = '#ffb03a'; ctx.beginPath(); ctx.moveTo(x - 5, y + 2); ctx.quadraticCurveTo(x, y - 17 * f, x + 5, y + 2); ctx.fill();
    ctx.fillStyle = '#fff0b0'; ctx.beginPath(); ctx.arc(x, y - 3, 3.2, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('CAMPFIRE', x, y - 34);
  } else if (b.kind === 'woodwall' || b.kind === 'stonewall') {
    const stone = b.kind === 'stonewall';
    ctx.fillStyle = stone ? '#9aa0a6' : '#8a6136'; ctx.fillRect(x - 24, y - 20, 48, 30);
    ctx.fillStyle = stone ? '#7d838a' : '#6f4c29';
    if (stone) { ctx.fillRect(x - 24, y - 10, 48, 3); ctx.fillRect(x - 4, y - 20, 3, 10); ctx.fillRect(x + 8, y - 7, 3, 10); }
    else { for (let i = 0; i < 4; i++) ctx.fillRect(x - 24 + i * 12, y - 20, 2, 30); }
    ctx.fillStyle = stone ? '#c7ccd1' : '#a87c46'; ctx.fillRect(x - 24, y - 24, 48, 5);
    if (b.hp < b.maxHp) { ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x - 20, y - 32, 40, 5); ctx.fillStyle = '#8be07a'; ctx.fillRect(x - 19, y - 31, 38 * Math.max(0, b.hp) / b.maxHp, 3); }
  } else if (b.kind === 'spike') {
    ctx.fillStyle = '#5d4326'; ctx.fillRect(x - 20, y + 2, 40, 6);
    ctx.fillStyle = '#cfd6dc';
    for (let i = 0; i < 4; i++) { const sx = x - 16 + i * 10; ctx.beginPath(); ctx.moveTo(sx - 4, y + 3); ctx.lineTo(sx, y - 15); ctx.lineTo(sx + 4, y + 3); ctx.fill(); }
  } else if (b.kind === 'bedroll') {
    ctx.fillStyle = '#7a4f8f'; ctx.fillRect(x - 20, y - 8, 40, 16);
    ctx.fillStyle = '#e8ddf2'; ctx.fillRect(x - 18, y - 6, 10, 8);
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('BEDROLL', x, y - 14);
  }
}
function drawPlayer(G) {
  const { ctx, cam } = G, p = G.player;
  const x = p.x - cam.x, y = p.y - cam.y;
  const bob = p.moving ? Math.sin(p.walkPhase) * 2.2 : Math.sin(G.clock.total * 2) * 0.8;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x, y + 16, 15, 6, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = p.hurtFlash > 0.4 ? '#c93b3b' : '#31517d';
  ctx.beginPath(); ctx.moveTo(x - 11, y + 14 + bob * 0.3); ctx.lineTo(x - 8, y - 8 + bob); ctx.lineTo(x + 8, y - 8 + bob); ctx.lineTo(x + 11, y + 14 + bob * 0.3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8b98a'; ctx.beginPath(); ctx.arc(x, y - 14 + bob, 8, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#243b5e'; ctx.beginPath(); ctx.arc(x, y - 17 + bob, 8.5, Math.PI, 6.29); ctx.fill();
  ctx.fillStyle = '#f4c95d'; ctx.fillRect(x + p.face * 9 - 2, y - 4 + bob, 4, 9);
  ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(x + p.face * 9, y + 1 + bob, 3.4, 0, 6.29); ctx.fill();
  if (p.swing > 0) {
    ctx.strokeStyle = '#e8e8e8'; ctx.lineWidth = 3;
    const a = -0.9 + (1 - p.swing) * 1.8;
    ctx.beginPath(); ctx.moveTo(x + p.face * 8, y - 6 + bob); ctx.lineTo(x + p.face * 8 + Math.cos(a) * 24 * p.face, y - 6 + bob + Math.sin(a) * 20); ctx.stroke();
  }
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('YOU', x, y - 30 + bob);
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x - 18, y + 20, 36, 5);
  ctx.fillStyle = '#ff6b6b'; ctx.fillRect(x - 17, y + 21, 34 * Math.max(0, p.hp) / p.maxHp, 3);
}
function drawWolf(G, w) {
  const { ctx, cam } = G;
  const x = w.x - cam.x, y = w.y - cam.y;
  const dead = w.hp <= 0;
  ctx.save();
  ctx.globalAlpha = dead ? Math.max(0, w.deadT) : 1;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x, y + 12, 19, 6, 0, 0, 6.29); ctx.fill();
  const body = w.hurtFlash > 0.4 ? '#b05050' : '#3c4148';
  const leg = Math.sin(w.runPhase) * 5;
  ctx.strokeStyle = body; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 10, y + 6); ctx.lineTo(x - 12 + leg, y + 15);
  ctx.moveTo(x + 10, y + 6); ctx.lineTo(x + 12 - leg, y + 15);
  ctx.stroke();
  ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(x, y, 21, 11, 0, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(x + w.face * 19, y - 6, 8.5, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + w.face * 13, y - 13); ctx.lineTo(x + w.face * 16, y - 20); ctx.lineTo(x + w.face * 19, y - 13); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + w.face * 20, y - 13); ctx.lineTo(x + w.face * 23, y - 20); ctx.lineTo(x + w.face * 25, y - 12); ctx.fill();
  ctx.strokeStyle = body; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - w.face * 20, y - 3); ctx.quadraticCurveTo(x - w.face * 30, y - 10, x - w.face * 28, y + 2); ctx.stroke();
  ctx.fillStyle = '#ffd23e'; ctx.beginPath(); ctx.arc(x + w.face * 21, y - 7, 2.2, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + w.face * 24, y - 2, 3, 4); ctx.fillRect(x + w.face * 20, y - 2, 3, 4);
  if (!dead) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x - 16, y - 30, 32, 5);
    ctx.fillStyle = '#ff6b6b'; ctx.fillRect(x - 15, y - 29, 30 * Math.max(0, w.hp) / w.maxHp, 3);
    ctx.fillStyle = '#ffb3a0'; ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('WOLF', x, y - 36);
  }
  ctx.restore();
}
function drawGhost(G) {
  if (!G.buildSel) return;
  const { ctx, cam } = G;
  const wx = G.input.mouse.x + cam.x, wy = G.input.mouse.y + cam.y;
  ctx.save(); ctx.globalAlpha = 0.55;
  ctx.strokeStyle = '#ffd977'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
  ctx.strokeRect(wx - cam.x - 24, wy - cam.y - 20, 48, 34);
  ctx.fillStyle = '#ffd977'; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('CLICK TO BUILD', wx - cam.x, wy - cam.y - 28);
  ctx.restore();
}
function drawFloaters(G) {
  const { ctx, cam } = G;
  ctx.font = 'bold 17px system-ui'; ctx.textAlign = 'center';
  for (const f of G.floaters) {
    ctx.globalAlpha = Math.min(1, f.life * 1.6);
    ctx.fillStyle = '#20160a'; ctx.fillText(f.text, f.x - cam.x + 2, f.y - cam.y + 2);
    ctx.fillStyle = f.color; ctx.fillText(f.text, f.x - cam.x, f.y - cam.y);
  }
  ctx.globalAlpha = 1;
}
function drawNightLight(G) {
  const { ctx, cam } = G, d = G.clock.darkness;
  if (d <= 0.02) return;
  ctx.fillStyle = `rgba(8,12,38,${0.62 * d})`;
  ctx.fillRect(0, 0, G.W, G.H);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const glow = (x, y, r, a) => {
    const g = ctx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, `rgba(255,190,90,${a * d})`); g.addColorStop(1, 'rgba(255,150,50,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.fill();
  };
  for (const b of G.world.buildings) if (b.kind === 'campfire') glow(b.x - cam.x, b.y - cam.y, 190, 0.42);
  const p = G.player;
  glow(p.x - cam.x, p.y - cam.y, p.tools.lantern ? 185 : p.inv.torch > 0 ? 150 : 105, 0.24);
  ctx.restore();
  ctx.fillStyle = `rgba(8,12,38,${0.18 * d})`;
  ctx.fillRect(0, 0, G.W, 26); ctx.fillRect(0, G.H - 26, G.W, 26);
}
function drawWeather(G) {
  const { ctx, cam } = G;
  for (const w of G.clock.weather) {
    ctx.fillStyle = w.hot ? 'rgba(255,160,60,0.85)' : 'rgba(220,220,220,0.45)';
    ctx.beginPath(); ctx.arc(w.x - cam.x, w.y - cam.y, w.s, 0, 6.29); ctx.fill();
  }
  if (G.clock.fog > 0.03) {
    ctx.fillStyle = `rgba(200,210,220,${G.clock.fog * 0.35})`;
    ctx.fillRect(0, 0, G.W, G.H);
  }
}
export function drawVignette(G) {
  const { ctx } = G;
  const g = ctx.createRadialGradient(G.W / 2, G.H / 2, G.H * 0.42, G.W / 2, G.H / 2, G.H * 0.85);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, G.W, G.H);
  if (G.player.hurtFlash > 0.2) { ctx.fillStyle = `rgba(200,30,30,${G.player.hurtFlash * 0.16})`; ctx.fillRect(0, 0, G.W, G.H); }
}
