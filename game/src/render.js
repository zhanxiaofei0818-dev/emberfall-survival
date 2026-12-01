// render.js — all world drawing: tiles, nodes, buildings, survivor, wolves, light and weather.
import { WORLD } from './config.js';

const GRASS = ['#4a7c3a', '#55853f', '#3f7034'];
export function drawWorld(G) {
  const { ctx, cam } = G;
  const x0 = cam.x - 60, y0 = cam.y - 60, x1 = cam.x + G.W + 60, y1 = cam.y + G.H + 60;
  for (const t of G.world.tiles) {
    if (t.x < x0 || t.y < y0 || t.x > x1 || t.y > y1) continue;
    const sx = t.x - cam.x, sy = t.y - cam.y;
    ctx.fillStyle = GRASS[t.shade];
    ctx.fillRect(sx, sy, WORLD.tile + 1, WORLD.tile + 1);
    // Ground texture: grass tufts, dirt patches and ember-glow flecks (deterministic per tile).
    const h1 = (Math.sin(t.x * 12.9898 + t.y * 78.233) * 43758.5453) % 1;
    const h2 = (Math.sin(t.x * 3.7 - t.y * 9.1) * 24634.63) % 1;
    const ax = Math.abs(h1), ay = Math.abs(h2);
    ctx.strokeStyle = 'rgba(30,70,24,0.55)'; ctx.lineWidth = 1.6;
    for (let k = 0; k < 3; k++) {
      const gx = sx + 6 + ((ax * 37 + k * 13) % 36), gy = sy + 10 + ((ay * 29 + k * 11) % 30);
      ctx.beginPath(); ctx.moveTo(gx, gy + 5); ctx.lineTo(gx - 2, gy - 3); ctx.moveTo(gx + 3, gy + 5); ctx.lineTo(gx + 5, gy - 4); ctx.stroke();
    }
    if (t.speck > 0.82) { ctx.fillStyle = 'rgba(122,92,52,0.35)'; ctx.beginPath(); ctx.ellipse(sx + 12 + ax * 24, sy + 14 + ay * 20, 11, 6, 0.4, 0, 6.29); ctx.fill(); }
    if (t.speck > 0.72) { ctx.fillStyle = 'rgba(255,240,170,0.22)'; ctx.fillRect(sx + 8 + t.speck * 20, sy + 10 + t.speck * 14, 3, 3); }
    if (t.speck < 0.08) { ctx.fillStyle = 'rgba(255,140,50,0.30)'; ctx.beginPath(); ctx.arc(sx + 10 + ax * 28, sy + 12 + ay * 24, 3.2, 0, 6.29); ctx.fill(); }
  }
  drawPond(G);
  const drawables = [];
  for (const n of G.world.nodes) if (n.x > x0 && n.y > y0 && n.x < x1 && n.y < y1) drawables.push({ y: n.y, fn: () => drawNode(G, n) });
  for (const b of G.world.buildings) drawables.push({ y: b.y, fn: () => drawBuilding(G, b) });
  for (const boar of (G.world.boars || [])) drawables.push({ y: boar.y, fn: () => drawBoar(G, boar) });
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
    ctx.fillStyle = '#5d3f24'; ctx.fillRect(x - 5, y - 18, 10, 34);
    ctx.fillStyle = '#7a5833'; ctx.fillRect(x - 5, y - 18, 3, 34);
    ctx.strokeStyle = 'rgba(16,40,14,0.7)'; ctx.lineWidth = 2;
    ctx.fillStyle = '#274f24'; ctx.beginPath(); ctx.arc(x + sway, y - 34, 29 * n.scale, 0, 6.29); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2e5d2a'; ctx.beginPath(); ctx.arc(x + sway, y - 36, 26 * n.scale, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#3a7233'; ctx.beginPath(); ctx.arc(x - 13 + sway, y - 24, 19 * n.scale, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#47863d'; ctx.beginPath(); ctx.arc(x + 11 + sway, y - 46, 16 * n.scale, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#5da34e'; ctx.beginPath(); ctx.arc(x + 5 + sway, y - 52, 9 * n.scale, 0, 6.29); ctx.fill();
    ctx.fillStyle = 'rgba(255,230,150,0.5)';
    [[-8, -40], [6, -32], [14, -46], [-16, -28]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(x + dx + sway, y + dy, 2, 0, 6.29); ctx.fill(); });
  } else if (n.kind === 'rock') {
    ctx.strokeStyle = 'rgba(40,44,52,0.8)'; ctx.lineWidth = 2;
    ctx.fillStyle = '#7d838a'; ctx.beginPath();
    ctx.moveTo(x - 23, y + 14); ctx.lineTo(x - 14, y - 16); ctx.lineTo(x + 7, y - 23); ctx.lineTo(x + 23, y - 7); ctx.lineTo(x + 19, y + 14); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#aeb4ba'; ctx.beginPath(); ctx.moveTo(x - 14, y - 16); ctx.lineTo(x + 7, y - 23); ctx.lineTo(x + 5, y - 5); ctx.lineTo(x - 9, y - 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c7ccd1'; ctx.beginPath(); ctx.moveTo(x + 7, y - 23); ctx.lineTo(x + 23, y - 7); ctx.lineTo(x + 12, y - 3); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,66,74,0.7)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x - 4, y - 10); ctx.lineTo(x + 2, y + 2); ctx.lineTo(x - 2, y + 10); ctx.stroke();
  } else if (n.kind === 'bush') {
    ctx.strokeStyle = 'rgba(16,40,14,0.7)'; ctx.lineWidth = 2;
    ctx.fillStyle = '#275c24'; ctx.beginPath(); ctx.arc(x, y - 6, 19 * n.scale, 0, 6.29); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2f6b2c'; ctx.beginPath(); ctx.arc(x, y - 7, 17 * n.scale, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#3d8338'; ctx.beginPath(); ctx.arc(x - 9, y - 13, 12, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#4c9a44'; ctx.beginPath(); ctx.arc(x + 6, y - 16, 8, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#e0455a';
    [[-9, -15], [7, -9], [0, -22], [11, -17], [-2, -5], [-13, -7]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(x + dx, y + dy, 3.8, 0, 6.29); ctx.fill(); });
    ctx.fillStyle = '#ffb3c8';
    [[-9, -16], [7, -10], [0, -23]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(x + dx, y + dy, 1.3, 0, 6.29); ctx.fill(); });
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
    const halo = ctx.createRadialGradient(x, y - 6, 4, x, y - 6, 86);
    halo.addColorStop(0, 'rgba(255,170,60,0.34)'); halo.addColorStop(1, 'rgba(255,140,40,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y - 6, 86, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#7d7d7d';
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 18, y + Math.sin(a) * 10 + 5, 5.5, 0, 6.29); ctx.fill(); }
    ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x - 13, y + 7); ctx.lineTo(x + 13, y - 2); ctx.moveTo(x + 13, y + 7); ctx.lineTo(x - 13, y - 2); ctx.stroke();
    const f = 1 + Math.sin(G.clock.total * 11 + b.flicker) * 0.18;
    ctx.fillStyle = '#ff7a26'; ctx.beginPath(); ctx.moveTo(x - 12, y + 3); ctx.quadraticCurveTo(x, y - 36 * f, x + 12, y + 3); ctx.fill();
    ctx.fillStyle = '#ffb03a'; ctx.beginPath(); ctx.moveTo(x - 7, y + 3); ctx.quadraticCurveTo(x, y - 24 * f, x + 7, y + 3); ctx.fill();
    ctx.fillStyle = '#fff0b0'; ctx.beginPath(); ctx.arc(x, y - 4, 4.4, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('CAMPFIRE', x, y - 44);
  } else if (b.kind === 'woodwall' || b.kind === 'stonewall') {
    const stone = b.kind === 'stonewall';
    ctx.fillStyle = stone ? '#9aa0a6' : '#8a6136'; ctx.fillRect(x - 28, y - 24, 56, 36);
    ctx.strokeStyle = stone ? 'rgba(40,44,52,0.85)' : 'rgba(60,38,16,0.85)'; ctx.lineWidth = 2; ctx.strokeRect(x - 28, y - 24, 56, 36);
    ctx.fillStyle = stone ? '#7d838a' : '#6f4c29';
    if (stone) { ctx.fillRect(x - 28, y - 12, 56, 4); ctx.fillRect(x - 5, y - 24, 4, 12); ctx.fillRect(x + 10, y - 8, 4, 12); ctx.fillRect(x - 18, y - 8, 4, 12); }
    else { for (let i = 0; i < 5; i++) ctx.fillRect(x - 28 + i * 12, y - 24, 3, 36); }
    ctx.fillStyle = stone ? '#c7ccd1' : '#a87c46'; ctx.fillRect(x - 28, y - 29, 56, 6);
    ctx.fillStyle = stone ? '#eef3f8' : '#ffe9a8'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(stone ? 'STONE' : 'WOOD', x, y - 35);
    if (b.hp < b.maxHp) { ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x - 23, y - 46, 46, 6); ctx.fillStyle = '#8be07a'; ctx.fillRect(x - 22, y - 45, 44 * Math.max(0, b.hp) / b.maxHp, 4); }
  } else if (b.kind === 'spike') {
    ctx.fillStyle = '#5d4326'; ctx.fillRect(x - 24, y + 3, 48, 7);
    ctx.fillStyle = '#cfd6dc'; ctx.strokeStyle = 'rgba(50,56,64,0.7)'; ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) { const sx = x - 20 + i * 10; ctx.beginPath(); ctx.moveTo(sx - 4.5, y + 4); ctx.lineTo(sx, y - 19); ctx.lineTo(sx + 4.5, y + 4); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('SPIKES', x, y - 25);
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
  const bob = p.moving ? Math.sin(p.walkPhase) * 2.6 : Math.sin(G.clock.total * 2) * 1;
  ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.beginPath(); ctx.ellipse(x, y + 21, 21, 8, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(255,233,168,0.95)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(x, y + 2 + bob * 0.3, 19, 26, 0, 0, 6.29); ctx.stroke();
  ctx.fillStyle = p.hurtFlash > 0.4 ? '#e04848' : '#2f5f9e';
  ctx.beginPath(); ctx.moveTo(x - 15, y + 19 + bob * 0.3); ctx.lineTo(x - 11, y - 11 + bob); ctx.lineTo(x + 11, y - 11 + bob); ctx.lineTo(x + 15, y + 19 + bob * 0.3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a86c9'; ctx.fillRect(x - 11, y - 2 + bob, 22, 5);
  ctx.fillStyle = '#e8b98a'; ctx.beginPath(); ctx.arc(x, y - 19 + bob, 11, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#243b5e'; ctx.beginPath(); ctx.arc(x, y - 23 + bob, 11.5, Math.PI, 6.29); ctx.fill();
  ctx.fillStyle = '#ffd23e'; ctx.fillRect(x - 11, y - 24 + bob, 22, 3);
  ctx.fillStyle = '#f4c95d'; ctx.fillRect(x + p.face * 13 - 3, y - 5 + bob, 6, 12);
  ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(x + p.face * 13, y + 2 + bob, 5, 0, 6.29); ctx.fill();
  if (p.swing > 0) {
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4.5;
    const a = -0.9 + (1 - p.swing) * 1.8;
    ctx.beginPath(); ctx.moveTo(x + p.face * 11, y - 8 + bob); ctx.lineTo(x + p.face * 11 + Math.cos(a) * 34 * p.face, y - 8 + bob + Math.sin(a) * 28); ctx.stroke();
  }
  ctx.font = 'bold 15px system-ui'; ctx.textAlign = 'center';
  ctx.fillStyle = '#20160a'; ctx.fillText('▼ YOU', x + 1, y - 39 + bob);
  ctx.fillStyle = '#ffffff'; ctx.fillText('▼ YOU', x, y - 40 + bob);
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x - 24, y + 27, 48, 7);
  ctx.fillStyle = '#ff6b6b'; ctx.fillRect(x - 23, y + 28, 46 * Math.max(0, p.hp) / p.maxHp, 5);
}
function drawBoar(G, b) {
  const { ctx, cam } = G;
  const x = b.x - cam.x, y = b.y - cam.y;
  const leg = Math.sin(b.phase) * 4;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x, y + 13, 22, 7, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - 10, y + 6); ctx.lineTo(x - 12 + leg, y + 15); ctx.moveTo(x + 10, y + 6); ctx.lineTo(x + 12 - leg, y + 15); ctx.stroke();
  ctx.fillStyle = '#7a5a3a'; ctx.beginPath(); ctx.ellipse(x, y, 23, 13, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#8f6d45'; ctx.beginPath(); ctx.ellipse(x - 4, y - 4, 15, 8, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#6b4a2c'; ctx.beginPath(); ctx.arc(x + b.face * 20, y - 2, 9, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#c98a7a'; ctx.beginPath(); ctx.ellipse(x + b.face * 28, y + 1, 4, 3.4, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#f4ead2';
  ctx.beginPath(); ctx.moveTo(x + b.face * 24, y + 4); ctx.lineTo(x + b.face * 30, y - 1); ctx.lineTo(x + b.face * 25, y - 2); ctx.fill();
  ctx.fillStyle = '#20160a'; ctx.beginPath(); ctx.arc(x + b.face * 21, y - 5, 1.8, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('BOAR', x, y - 24);
}
function drawWolf(G, w) {
  const { ctx, cam } = G;
  const x = w.x - cam.x, y = w.y - cam.y;
  const dead = w.hp <= 0;
  ctx.save();
  ctx.globalAlpha = dead ? Math.max(0, w.deadT) : 1;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x, y + 12, 19, 6, 0, 0, 6.29); ctx.fill();
  const body = w.hurtFlash > 0.4 ? '#d06055' : '#4b5563';
  const dark = w.hurtFlash > 0.4 ? '#a03a34' : '#2c333e';
  const leg = Math.sin(w.runPhase) * 6;
  const lunging = w.state === 'lunge';
  ctx.strokeStyle = dark; ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(x - 13, y + 8); ctx.lineTo(x - 16 + leg, y + 20);
  ctx.moveTo(x - 4, y + 9); ctx.lineTo(x - 5 - leg, y + 20);
  ctx.moveTo(x + 13, y + 8); ctx.lineTo(x + 16 - leg, y + 20);
  ctx.moveTo(x + 4, y + 9); ctx.lineTo(x + 5 + leg, y + 20);
  ctx.stroke();
  ctx.strokeStyle = dark; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x - w.face * 26, y - 5); ctx.quadraticCurveTo(x - w.face * 42, y - 16, x - w.face * 40, y + 4); ctx.stroke();
  ctx.strokeStyle = '#161a20'; ctx.lineWidth = 2.2;
  ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(x, y, 27, 15, 0, 0, 6.29); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#6b7686'; ctx.beginPath(); ctx.ellipse(x - w.face * 5, y - 6, 17, 8, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#8a95a5'; ctx.beginPath(); ctx.ellipse(x - w.face * 10, y - 8, 9, 4.5, 0, 0, 6.29); ctx.fill();
  // Head: skull, pointed snout, two upright ears — reads as a wolf at thumbnail size.
  ctx.fillStyle = body; ctx.beginPath(); ctx.arc(x + w.face * 25, y - 8, 11.5, 0, 6.29); ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + w.face * 31, y - 13); ctx.lineTo(x + w.face * 46, y - 6); ctx.lineTo(x + w.face * 44, y - 1); ctx.lineTo(x + w.face * 31, y - 2);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = dark;
  ctx.beginPath(); ctx.moveTo(x + w.face * 17, y - 17); ctx.lineTo(x + w.face * 20, y - 29); ctx.lineTo(x + w.face * 25, y - 17); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + w.face * 26, y - 18); ctx.lineTo(x + w.face * 31, y - 29); ctx.lineTo(x + w.face * 34, y - 16); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#161a20'; ctx.beginPath(); ctx.arc(x + w.face * 45, y - 6, 2.6, 0, 6.29); ctx.fill();
  const eyeGlow = ctx.createRadialGradient(x + w.face * 29, y - 10, 1, x + w.face * 29, y - 10, 12);
  eyeGlow.addColorStop(0, 'rgba(255,220,80,0.9)'); eyeGlow.addColorStop(1, 'rgba(255,180,40,0)');
  ctx.fillStyle = eyeGlow; ctx.beginPath(); ctx.arc(x + w.face * 29, y - 10, 12, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ffe95e'; ctx.beginPath(); ctx.arc(x + w.face * 29, y - 10, 3.4, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ff5a3c'; ctx.beginPath(); ctx.arc(x + w.face * 29, y - 10, 1.5, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(x + w.face * 42, y - 2); ctx.lineTo(x + w.face * 45, y + 3); ctx.lineTo(x + w.face * 39, y - 1); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + w.face * 36, y - 1); ctx.lineTo(x + w.face * 38, y + 3); ctx.lineTo(x + w.face * 34, y - 1); ctx.closePath(); ctx.fill();
  if (lunging) { ctx.strokeStyle = 'rgba(255,90,60,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y - 4, 34, 0, 6.29); ctx.stroke(); }
  if (!dead) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x - 20, y - 38, 40, 6);
    ctx.fillStyle = '#ff6b6b'; ctx.fillRect(x - 19, y - 37, 38 * Math.max(0, w.hp) / w.maxHp, 4);
    ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center';
    ctx.fillStyle = '#20160a'; ctx.fillText(lunging ? '⚠ WOLF LUNGING!' : 'WOLF', x + 1, y - 43);
    ctx.fillStyle = '#ffb3a0'; ctx.fillText(lunging ? '⚠ WOLF LUNGING!' : 'WOLF', x, y - 44);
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
  ctx.font = 'bold 23px system-ui'; ctx.textAlign = 'center';
  for (const f of G.floaters) {
    ctx.globalAlpha = Math.min(1, f.life * 1.6);
    const w = ctx.measureText(f.text).width + 20;
    ctx.fillStyle = 'rgba(16,20,28,0.82)'; ctx.fillRect(f.x - cam.x - w / 2, f.y - cam.y - 22, w, 30);
    ctx.strokeStyle = '#c98a3d'; ctx.lineWidth = 1.5; ctx.strokeRect(f.x - cam.x - w / 2, f.y - cam.y - 22, w, 30);
    ctx.fillStyle = f.color; ctx.fillText(f.text, f.x - cam.x, f.y - cam.y);
  }
  ctx.globalAlpha = 1;
}
function drawNightLight(G) {
  const { ctx, cam } = G, d = G.clock.darkness;
  if (d <= 0.02) return;
  ctx.fillStyle = `rgba(8,12,38,${0.5 * d})`;
  ctx.fillRect(0, 0, G.W, G.H);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const glow = (x, y, r, a) => {
    const g = ctx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, `rgba(255,190,90,${a * d})`); g.addColorStop(1, 'rgba(255,150,50,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.fill();
  };
  for (const b of G.world.buildings) if (b.kind === 'campfire') glow(b.x - cam.x, b.y - cam.y, 240, 0.52);
  const p = G.player;
  glow(p.x - cam.x, p.y - cam.y, p.tools.lantern ? 210 : p.inv.torch > 0 ? 175 : 120, 0.30);
  ctx.restore();
  ctx.fillStyle = `rgba(8,12,38,${0.18 * d})`;
  ctx.fillRect(0, 0, G.W, 26); ctx.fillRect(0, G.H - 26, G.W, 26);
}
function drawWeather(G) {
  const { ctx, cam } = G;
  ctx.lineCap = 'round';
  for (const w of G.clock.weather) {
    const wx = w.x - cam.x, wy = w.y - cam.y;
    ctx.strokeStyle = w.hot ? 'rgba(255,150,50,0.85)' : 'rgba(225,230,235,0.55)';
    ctx.lineWidth = w.hot ? 2.2 : 1.8;
    ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx - w.vx * 0.22, wy - w.vy * 0.22); ctx.stroke();
    ctx.fillStyle = w.hot ? 'rgba(255,190,80,0.95)' : 'rgba(230,230,230,0.6)';
    ctx.beginPath(); ctx.arc(wx, wy, w.s, 0, 6.29); ctx.fill();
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
