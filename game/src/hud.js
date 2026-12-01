// hud.js — the full-screen HUD: four needs, hotbar, minimap, quest tracker, clock and panels.
import { CRAFTS, SHOP_ITEMS, ITEM_LABELS, WORLD } from './config.js';
import { clockLabel } from './daynight.js';
import { objectiveProgress, totalStars } from './campaign.js';
import { canAfford, costText } from './build.js';
import { harvestTarget } from './gather.js';

const PANEL = 'rgba(16,20,28,0.86)', EDGE = '#c98a3d', TEXT = '#f5ead2', MUTED = '#b9ac8f';
function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PANEL; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = EDGE; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
}
function bar(ctx, x, y, w, label, value, max, color) {
  ctx.fillStyle = '#10141c'; ctx.fillRect(x, y, w, 20);
  ctx.fillStyle = color; ctx.fillRect(x + 1, y + 1, (w - 2) * Math.max(0, value) / max, 18);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'left';
  ctx.fillText(`${label} ${Math.ceil(value)}`, x + 7, y + 15);
}
export function drawHUD(G) {
  const { ctx } = G, p = G.player;
  // Title bar + clock
  panel(ctx, 12, 10, 452, 74);
  ctx.fillStyle = '#ffd977'; ctx.font = 'bold 27px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('EMBERFALL — 14 Nights', 24, 41);
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 14px system-ui';
  ctx.fillText('9 crafts · 8 upgrades · Blood Moon Nights 7 & 14', 24, 64);
  const clock = clockLabel(G);
  panel(ctx, 478, 10, 212, 74);
  ctx.fillStyle = G.clock.isNight ? '#9fc4ff' : '#ffe9a8'; ctx.font = 'bold 23px system-ui';
  ctx.fillText(G.clock.isNight ? '☾ ' + clock.phase : '☀ ' + clock.phase, 490, 41);
  ctx.fillStyle = TEXT; ctx.font = 'bold 13px system-ui'; ctx.fillText(clock.detail, 490, 62);
  ctx.fillStyle = '#3a4356'; ctx.fillRect(490, 68, 188, 7);
  ctx.fillStyle = G.clock.isNight ? '#7fa8e0' : '#ffd23e'; ctx.fillRect(490, 68, 188 * clock.frac, 7);
  // Gold + stars
  panel(ctx, 704, 10, 196, 74);
  ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 23px system-ui';
  ctx.fillText(`◆ ${G.campaign.gold} GOLD`, 716, 41);
  ctx.fillStyle = TEXT; ctx.font = 'bold 13px system-ui';
  ctx.fillText(`★ ${totalStars(G)} / 42 stars · Kills ${G.stats.kills}`, 716, 62);
  drawMinimap(G);
  // Four needs
  panel(ctx, 12, 94, 252, 138);
  ctx.fillStyle = '#ffd977'; ctx.font = 'bold 15px system-ui'; ctx.fillText('SURVIVOR', 24, 116);
  bar(ctx, 24, 124, 228, 'Health', p.hp, p.maxHp, '#e04848');
  bar(ctx, 24, 148, 228, 'Hunger', p.hunger, 100, '#e08a3c');
  bar(ctx, 24, 172, 228, 'Thirst', p.thirst, 100, '#3c9ae0');
  bar(ctx, 24, 196, 228, 'Warmth', p.warmth, 100, '#e0c93c');
  // Quest tracker
  const { obj, have, done } = objectiveProgress(G);
  panel(ctx, 12, 242, 330, 96);
  ctx.fillStyle = '#ffd977'; ctx.font = 'bold 15px system-ui';
  ctx.fillText(`DAY ${G.campaign.day} OBJECTIVE`, 24, 266);
  ctx.fillStyle = done ? '#8be07a' : TEXT; ctx.font = 'bold 17px system-ui';
  ctx.fillText(`${obj.text}  (${have}/${obj.need})`, 24, 290);
  ctx.fillStyle = MUTED; ctx.font = 'bold 13px system-ui';
  ctx.fillText(done ? `Complete! +${obj.reward} gold at dawn` : `Reward +${obj.reward} gold · survive the night`, 24, 311);
  ctx.fillStyle = '#3a4356'; ctx.fillRect(24, 319, 306, 8);
  ctx.fillStyle = done ? '#8be07a' : '#ffd23e'; ctx.fillRect(24, 319, 306 * have / obj.need, 8);
  drawHotbar(G);
  drawBuildBar(G);
  drawContextHint(G);
  ctx.fillStyle = 'rgba(245,234,210,0.9)'; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'right';
  ctx.fillText('WASD move · E harvest · Click attack · Q build · B shop · H help', G.W - 14, G.H - 12);
  if (G.screen === 'play' && G.toast && G.toastT > 0) {
    ctx.font = 'bold 20px system-ui'; ctx.textAlign = 'center';
    const w = ctx.measureText(G.toast).width + 44;
    panel(ctx, G.W / 2 - w / 2, 96, w, 42);
    ctx.fillStyle = '#ffe9a8'; ctx.fillText(G.toast, G.W / 2, 124);
  }
}
function drawMinimap(G) {
  const { ctx } = G;
  const x = G.W - 196, y = 10, w = 184, h = 150;
  panel(ctx, x, y, w, h);
  const sx = w / WORLD.w, sy = h / WORLD.h;
  ctx.fillStyle = '#2c4a26'; ctx.fillRect(x + 6, y + 22, w - 12, h - 28);
  ctx.fillStyle = '#3d7ea6'; ctx.beginPath(); ctx.arc(x + 6 + G.world.pond.x * sx, y + 22 + G.world.pond.y * sy, 9, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ff9a3c';
  for (const b of G.world.buildings) if (b.kind === 'campfire') ctx.fillRect(x + 4 + b.x * sx, y + 20 + b.y * sy, 4, 4);
  ctx.fillStyle = '#ff5a5a';
  for (const wlf of G.wolves) if (wlf.hp > 0) ctx.fillRect(x + 4 + wlf.x * sx, y + 20 + wlf.y * sy, 4, 4);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x + 6 + G.player.x * sx, y + 22 + G.player.y * sy, 4, 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1;
  ctx.strokeRect(x + 6 + G.cam.x * sx, y + 22 + G.cam.y * sy, G.W * sx, G.H * sy);
  ctx.fillStyle = '#ffd977'; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('MAP — ● you  ● wolves  ● fire', x + 8, y + 16);
}
const SLOT_ITEMS = ['wood', 'stone', 'berry', 'meat', 'cooked', 'torch', 'axe', 'spear'];
function drawHotbar(G) {
  const { ctx } = G, p = G.player;
  const items = SLOT_ITEMS.slice(0, Math.min(p.slots + 2, SLOT_ITEMS.length));
  const slotW = 74, totalW = items.length * slotW + 16;
  const x = G.W / 2 - totalW / 2, y = G.H - 104;
  panel(ctx, x, y, totalW, 84);
  ctx.fillStyle = '#ffd977'; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('INVENTORY — F eat/drink · C cook', x + 10, y + 17);
  items.forEach((item, i) => {
    const sx = x + 8 + i * slotW, sy = y + 22;
    const owned = item === 'axe' || item === 'spear' ? p.tools[item] : (p.inv[item] || 0) > 0;
    ctx.fillStyle = owned ? '#2a3347' : '#171c26'; ctx.fillRect(sx, sy, slotW - 6, 54);
    ctx.strokeStyle = owned ? EDGE : '#3a4356'; ctx.strokeRect(sx, sy, slotW - 6, 54);
    drawItemIcon(ctx, item, sx + (slotW - 6) / 2, sy + 20);
    ctx.fillStyle = TEXT; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(ITEM_LABELS[item], sx + (slotW - 6) / 2, sy + 40);
    ctx.fillStyle = '#ffd977'; ctx.font = 'bold 16px system-ui';
    const count = item === 'axe' || item === 'spear' ? (p.tools[item] ? '✓' : '—') : (p.inv[item] || 0);
    ctx.fillText(String(count), sx + (slotW - 6) / 2, sy + 53);
  });
}
export function drawItemIcon(ctx, item, x, y) {
  ctx.save(); ctx.translate(x, y);
  if (item === 'wood') { ctx.fillStyle = '#8a6136'; ctx.fillRect(-11, -4, 22, 8); ctx.fillStyle = '#a87c46'; ctx.fillRect(-11, -4, 5, 8); }
  else if (item === 'stone') { ctx.fillStyle = '#9aa0a6'; ctx.beginPath(); ctx.moveTo(-10, 6); ctx.lineTo(-5, -7); ctx.lineTo(6, -8); ctx.lineTo(10, 4); ctx.closePath(); ctx.fill(); }
  else if (item === 'berry') { ctx.fillStyle = '#2f6b2c'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, 6.29); ctx.fill(); ctx.fillStyle = '#e0455a'; [[-3, -2], [3, 1], [0, 4]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(dx, dy, 2.6, 0, 6.29); ctx.fill(); }); }
  else if (item === 'meat') { ctx.fillStyle = '#c9554f'; ctx.beginPath(); ctx.ellipse(0, 0, 10, 6, 0.4, 0, 6.29); ctx.fill(); ctx.fillStyle = '#e8e0d0'; ctx.fillRect(6, -2, 6, 3); }
  else if (item === 'cooked') { ctx.fillStyle = '#8a5a2c'; ctx.beginPath(); ctx.ellipse(0, 0, 10, 6, 0.4, 0, 6.29); ctx.fill(); ctx.fillStyle = '#ffb03a'; ctx.fillRect(-6, -8, 3, 4); ctx.fillRect(2, -9, 3, 4); }
  else if (item === 'torch') { ctx.fillStyle = '#6b4a2c'; ctx.fillRect(-2, -2, 4, 11); ctx.fillStyle = '#ff9a3c'; ctx.beginPath(); ctx.arc(0, -6, 5, 0, 6.29); ctx.fill(); }
  else if (item === 'axe') { ctx.strokeStyle = '#8a6136'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-6, 8); ctx.lineTo(5, -6); ctx.stroke(); ctx.fillStyle = '#cfd6dc'; ctx.beginPath(); ctx.moveTo(2, -9); ctx.lineTo(11, -5); ctx.lineTo(4, 0); ctx.fill(); }
  else if (item === 'spear') { ctx.strokeStyle = '#8a6136'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-8, 8); ctx.lineTo(6, -6); ctx.stroke(); ctx.fillStyle = '#e8eef4'; ctx.beginPath(); ctx.moveTo(6, -11); ctx.lineTo(11, -4); ctx.lineTo(4, -3); ctx.fill(); }
  ctx.restore();
}
function drawBuildBar(G) {
  const { ctx } = G;
  const x = 12, y = G.H - 196;
  panel(ctx, x, y, 300, 176);
  ctx.fillStyle = '#ffd977'; ctx.font = 'bold 14px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('CRAFT & BUILD — 9 crafts · keys 1-9', x + 12, y + 22);
  CRAFTS.forEach((c, i) => {
    const rowY = y + 32 + i * 16;
    const ok = canAfford(G, c);
    const sel = G.buildSel === c.id;
    if (sel) { ctx.fillStyle = 'rgba(255,217,119,0.18)'; ctx.fillRect(x + 6, rowY - 11, 288, 15); }
    ctx.fillStyle = ok ? TEXT : MUTED; ctx.font = 'bold 12px system-ui';
    ctx.fillText(`${i + 1}. ${c.name} (${costText(c)})`, x + 12, rowY);
  });
  ctx.fillStyle = MUTED; ctx.font = '11px system-ui';
  ctx.fillText(G.buildSel ? 'Build mode: click the world to place' : 'Press 1-5 then click to build', x + 12, y + 170);
}
function drawContextHint(G) {
  const { ctx } = G;
  const node = harvestTarget(G);
  let hint = '';
  if (node) hint = `Hold E / Click — harvest ${node.kind === 'tree' ? 'Pine Tree' : node.kind === 'rock' ? 'Stone Rock' : node.kind === 'bush' ? 'Berry Bush' : 'Ember Cache'}`;
  else if (Math.hypot(G.player.x - G.world.pond.x, G.player.y - G.world.pond.y) < G.world.pond.r + 46) hint = 'F — drink from the pond';
  else if (G.wolves.some(w => w.hp > 0 && Math.hypot(w.x - G.player.x, w.y - G.player.y) < 90)) hint = 'Click / Space — strike the wolf!';
  if (!hint) return;
  ctx.font = 'bold 15px system-ui'; ctx.textAlign = 'center';
  const w = ctx.measureText(hint).width + 32;
  panel(ctx, G.W / 2 - w / 2, G.H - 140, w, 30);
  ctx.fillStyle = '#ffe9a8'; ctx.fillText(hint, G.W / 2, G.H - 120);
}
export function drawShop(G) {
  const { ctx } = G;
  ctx.fillStyle = 'rgba(6,8,14,0.72)'; ctx.fillRect(0, 0, G.W, G.H);
  const x = G.W / 2 - 330, y = 70, w = 660, h = 600;
  panel(ctx, x, y, w, h);
  ctx.fillStyle = '#ffd977'; ctx.font = 'bold 30px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('SHOP — 8 UPGRADES', x + 28, y + 46);
  ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 26px system-ui'; ctx.textAlign = 'right';
  ctx.fillText(`◆ ${G.campaign.gold} GOLD`, x + w - 28, y + 46);
  ctx.fillStyle = TEXT; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('Earn gold from objectives, wolf kills and ember caches. Click an item to buy. B / Esc closes.', x + 28, y + 70);
  SHOP_ITEMS.forEach((item, i) => {
    const rowY = y + 94 + i * 47;
    const owned = G.campaign.owned[item.id];
    const afford = G.campaign.gold >= item.price;
    ctx.fillStyle = owned ? 'rgba(60,160,70,0.38)' : afford ? 'rgba(255,217,119,0.16)' : 'rgba(90,90,100,0.22)';
    ctx.fillRect(x + 20, rowY - 19, w - 40, 42);
    ctx.strokeStyle = owned ? '#8be07a' : afford ? EDGE : '#5a6274'; ctx.lineWidth = owned ? 3 : 2; ctx.strokeRect(x + 20, rowY - 19, w - 40, 42);
    ctx.fillStyle = owned ? '#d8ffd0' : afford ? TEXT : '#9a9484'; ctx.font = 'bold 18px system-ui';
    ctx.fillText(`${i + 1}. ${item.name}${owned ? '  ✓' : ''}`, x + 34, rowY + 3);
    ctx.fillStyle = owned ? '#bfe8b5' : MUTED; ctx.font = 'bold 13px system-ui';
    ctx.fillText(item.desc, x + 34, rowY + 19);
    ctx.fillStyle = owned ? '#8be07a' : afford ? '#ffd23e' : '#ff9a7a'; ctx.font = 'bold 20px system-ui'; ctx.textAlign = 'right';
    ctx.fillText(owned ? 'OWNED ✓' : afford ? `◆ ${item.price}` : `🔒 ◆ ${item.price}`, x + w - 36, rowY + 7);
    ctx.textAlign = 'left';
    G.shopRows[i] = { x: x + 20, y: rowY - 19, w: w - 40, h: 42, id: item.id };
  });
  const sy = y + 94 + SHOP_ITEMS.length * 47 + 14;
  ctx.fillStyle = '#ffd977'; ctx.font = 'bold 16px system-ui';
  ctx.fillText(`CAMPAIGN — 14 NIGHTS · ★ ${totalStars(G)} / 42`, x + 28, sy);
  for (let d = 1; d <= 14; d++) {
    const dx = x + 28 + (d - 1) * 43, stars = G.campaign.stars[d] || 0;
    ctx.fillStyle = d === G.campaign.day ? '#ffd977' : '#2a3347';
    ctx.fillRect(dx, sy + 10, 38, 44);
    ctx.strokeStyle = EDGE; ctx.strokeRect(dx, sy + 10, 38, 44);
    ctx.fillStyle = d === G.campaign.day ? '#20160a' : TEXT; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(`D${d}`, dx + 19, sy + 27);
    ctx.fillStyle = '#ffd23e'; ctx.font = '12px system-ui';
    ctx.fillText(stars ? '★'.repeat(stars) : '···', dx + 19, sy + 46);
    ctx.textAlign = 'left';
  }
}
export function drawDayComplete(G) {
  const { ctx } = G, r = G.lastSettlement;
  if (!r) return;
  ctx.fillStyle = 'rgba(6,8,14,0.66)'; ctx.fillRect(0, 0, G.W, G.H);
  const x = G.W / 2 - 280, y = 180, w = 560, h = 360;
  panel(ctx, x, y, w, h);
  ctx.fillStyle = '#ffd977'; ctx.font = 'bold 30px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(`NIGHT ${r.day} SURVIVED`, G.W / 2, y + 58);
  ctx.font = '44px system-ui'; ctx.fillStyle = '#ffd23e';
  ctx.fillText('★'.repeat(r.stars) + '☆'.repeat(3 - r.stars), G.W / 2, y + 112);
  ctx.fillStyle = TEXT; ctx.font = '16px system-ui';
  ctx.fillText(`Objective: ${r.objectiveText} — ${r.objectiveDone ? 'complete ✓' : 'missed'}`, G.W / 2, y + 152);
  ctx.fillText(r.noDamage ? 'Untouched all night ✓' : 'You took damage in the dark', G.W / 2, y + 178);
  ctx.fillText(r.reserves ? 'Reserves stocked ✓' : 'Reserves ran thin (keep 4 wood + 2 food)', G.W / 2, y + 204);
  ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 20px system-ui';
  ctx.fillText(`+${r.goldAward} GOLD`, G.W / 2, y + 242);
  ctx.fillStyle = MUTED; ctx.font = '14px system-ui';
  ctx.fillText('Press B for the upgrade shop · Enter to start the next day', G.W / 2, y + 290);
}
export function drawDeath(G) {
  const { ctx } = G, d = G.diagnosis;
  ctx.fillStyle = 'rgba(10,6,8,0.78)'; ctx.fillRect(0, 0, G.W, G.H);
  const x = G.W / 2 - 380, y = 60, w = 760, h = 640;
  panel(ctx, x, y, w, h);
  ctx.fillStyle = '#ff8a7a'; ctx.font = 'bold 34px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('THE EMBERFALL CLAIMS YOU', G.W / 2, y + 52);
  ctx.fillStyle = TEXT; ctx.font = 'bold 20px system-ui';
  ctx.fillText(`Cause of death: ${d.causeName}`, G.W / 2, y + 86);
  ctx.font = '15px system-ui'; ctx.fillStyle = MUTED;
  ctx.fillText(`Survived ${G.campaign.day - 1} full nights · reached Day ${G.campaign.day} · ★ ${totalStars(G)} / 42`, G.W / 2, y + 112);
  ctx.fillStyle = '#ffd977'; ctx.font = 'bold 16px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('WHAT KILLED YOU', x + 36, y + 152);
  d.shares.forEach((s, i) => {
    const by = y + 166 + i * 30;
    ctx.fillStyle = TEXT; ctx.font = '14px system-ui';
    ctx.fillText(s.name, x + 36, by + 13);
    ctx.fillStyle = '#3a4356'; ctx.fillRect(x + 280, by, 320, 16);
    ctx.fillStyle = i === 0 ? '#e04848' : '#e08a3c'; ctx.fillRect(x + 280, by, 320 * s.pct / 100, 16);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12px system-ui';
    ctx.fillText(`${s.pct}%`, x + 610, by + 13);
  });
  ctx.fillStyle = '#9fe8ff'; ctx.font = '14px system-ui';
  ctx.fillText(d.tip, x + 36, y + 268);
  ctx.fillStyle = '#ffd977'; ctx.font = 'bold 16px system-ui';
  ctx.fillText('RUN STATS', x + 36, y + 306);
  ctx.fillStyle = TEXT; ctx.font = '15px system-ui';
  const stats = [
    `Gathered: ${G.stats.gathered}`, `Built / crafted: ${G.stats.built}`,
    `Wolves slain: ${G.stats.kills}`, `Gold earned: ${G.stats.goldEarned}`,
  ];
  stats.forEach((s, i) => ctx.fillText(s, x + 36 + (i % 2) * 340, y + 334 + Math.floor(i / 2) * 26));
  ctx.fillStyle = '#ffd977'; ctx.font = 'bold 16px system-ui';
  ctx.fillText('REPLAY — LAST EVENTS', x + 36, y + 406);
  ctx.font = '13px system-ui';
  d.replay.forEach((e, i) => {
    ctx.fillStyle = MUTED; ctx.fillText(e.when, x + 36, y + 430 + i * 20);
    ctx.fillStyle = TEXT; ctx.fillText(e.text, x + 250, y + 430 + i * 20);
  });
  const bx = G.W / 2 - 250, by = y + h - 64;
  ctx.fillStyle = '#c98a3d'; ctx.fillRect(bx, by, 230, 44);
  ctx.fillStyle = '#20160a'; ctx.font = 'bold 18px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('↻ RETRY DAY (R)', bx + 115, by + 29);
  ctx.fillStyle = '#2a3347'; ctx.fillRect(bx + 270, by, 230, 44);
  ctx.strokeStyle = EDGE; ctx.strokeRect(bx + 270, by, 230, 44);
  ctx.fillStyle = TEXT; ctx.fillText('CAMPAIGN (B)', bx + 385, by + 29);
  G.deathButtons = { retry: { x: bx, y: by, w: 230, h: 44 }, campaign: { x: bx + 270, y: by, w: 230, h: 44 } };
}
export function drawWin(G) {
  const { ctx } = G;
  ctx.fillStyle = 'rgba(8,10,6,0.72)'; ctx.fillRect(0, 0, G.W, G.H);
  const x = G.W / 2 - 320, y = 170, w = 640, h = 380;
  panel(ctx, x, y, w, h);
  ctx.fillStyle = '#ffd977'; ctx.font = 'bold 34px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('YOU OUTLASTED THE EMBERFALL', G.W / 2, y + 64);
  ctx.font = '40px system-ui'; ctx.fillStyle = '#ffd23e';
  ctx.fillText(`★ ${totalStars(G)} / 42`, G.W / 2, y + 122);
  ctx.fillStyle = TEXT; ctx.font = '17px system-ui';
  ctx.fillText(`14 nights survived · ${G.stats.kills} wolves slain · ${G.stats.built} things built`, G.W / 2, y + 168);
  ctx.fillText(`Gathered ${G.stats.gathered} resources · earned ${G.stats.goldEarned} gold`, G.W / 2, y + 196);
  ctx.fillStyle = MUTED; ctx.font = '15px system-ui';
  ctx.fillText('The ash thins. Dawn comes easy now.', G.W / 2, y + 240);
  ctx.fillText('Press Enter for endless nights · B for the shop', G.W / 2, y + 292);
}
export function drawHelp(G) {
  const { ctx } = G;
  ctx.fillStyle = 'rgba(6,8,14,0.78)'; ctx.fillRect(0, 0, G.W, G.H);
  const x = G.W / 2 - 350, y = 90, w = 700, h = 560;
  panel(ctx, x, y, w, h);
  ctx.fillStyle = '#ffd977'; ctx.font = 'bold 26px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('HOW TO PLAY — EMBERFALL', x + 30, y + 46);
  const lines = [
    'Survive 14 nights. Each day has an objective; each dawn pays gold and stars.',
    '',
    'WASD / Arrows — move        E or Click — harvest / attack',
    'F — eat or drink            C — cook at a campfire',
    '1–5 then Click — build      6–9 — craft tools (torch, axe, spear, pack)',
    'B — upgrade shop            H — this help      P / Esc — pause',
    'R — retry after death       M — mute sound',
    '',
    'Gather wood, stone and berries by day. Build a campfire before dark:',
    'fire gives light and warmth, and wolves circle wide of the flame.',
    'Walls and spike traps answer the pack; a spear answers it faster.',
    'Wood burned for warmth is wood not spent on walls — choose.',
    'Berries eaten now fill little; cooked meals fill far more.',
    'Drink at the pond, eat before you starve, and never freeze in the open.',
    '',
    'Stars: survive the night · take no damage · finish the objective stocked.',
    'Spend gold in the shop between days. Progress saves automatically.',
    '',
    'Press H or Esc to return.',
  ];
  ctx.fillStyle = TEXT; ctx.font = '15px system-ui';
  lines.forEach((l, i) => ctx.fillText(l, x + 30, y + 84 + i * 24));
}
export function drawPaused(G) {
  const { ctx } = G;
  ctx.fillStyle = 'rgba(6,8,14,0.6)'; ctx.fillRect(0, 0, G.W, G.H);
  ctx.fillStyle = '#ffd977'; ctx.font = 'bold 34px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('PAUSED', G.W / 2, G.H / 2);
  ctx.fillStyle = TEXT; ctx.font = '15px system-ui';
  ctx.fillText('P or Esc to resume · B shop · H help', G.W / 2, G.H / 2 + 34);
}
