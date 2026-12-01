// wolves.js — the night threat: pack AI that circles, lunges, and chews through walls.
import { WOLF, ATTACK_RANGE } from './config.js';
import { damagePlayer, addItem } from './player.js';
import { logEvent } from './events.js';
import { spawnFloater } from './gather.js';

export function spawnWolves(G, count, ring = 520) {
  const p = G.player;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + G.rng() * 0.7;
    G.wolves.push({
      x: p.x + Math.cos(a) * ring, y: p.y + Math.sin(a) * ring,
      hp: WOLF.hp + G.campaign.day * 2, maxHp: WOLF.hp + G.campaign.day * 2,
      state: 'circle', t: G.rng() * 2, lungeCd: 1 + G.rng() * 2, biteCd: 0,
      face: 1, runPhase: G.rng() * 6.28, hurtFlash: 0, orbitDir: i % 2 ? 1 : -1,
    });
  }
  logEvent(G, 'wolves', `${count} wolves closed in from the treeline`);
  G.audio.growl();
}
function blockingWall(G, x, y) {
  return G.world.buildings.find(b =>
    (b.kind === 'woodwall' || b.kind === 'stonewall') && b.hp > 0 && Math.hypot(b.x - x, b.y - y) < 34);
}
export function tickWolves(G, dt) {
  const p = G.player;
  for (const w of G.wolves) {
    if (w.hp <= 0) continue;
    w.t += dt; w.lungeCd -= dt; w.biteCd -= dt; w.hurtFlash = Math.max(0, w.hurtFlash - dt * 4);
    const d = Math.hypot(p.x - w.x, p.y - w.y);
    const nearFire = G.world.buildings.some(b => b.kind === 'campfire' && Math.hypot(b.x - w.x, b.y - w.y) < 120);
    let tx = p.x, ty = p.y, speed = WOLF.speed;
    if (w.state === 'circle') {
      const orbitR = nearFire ? 190 : 130;
      const ang = Math.atan2(w.y - p.y, w.x - p.x) + w.orbitDir * dt * 0.55;
      tx = p.x + Math.cos(ang) * orbitR; ty = p.y + Math.sin(ang) * orbitR;
      if (w.lungeCd <= 0 && d < 230) { w.state = 'lunge'; w.t = 0; }
    } else if (w.state === 'lunge') {
      speed = WOLF.lungeSpeed;
      if (w.t > 0.55) { w.state = 'circle'; w.lungeCd = 1.6 + G.rng() * 1.8; }
    }
    const wall = blockingWall(G, w.x, w.y);
    if (wall && d > 46) {
      if (w.biteCd <= 0) { wall.hp -= WOLF.wallDamage; w.biteCd = 0.8; G.audio.thud(); if (wall.hp <= 0) logEvent(G, 'wall', `Wolves tore down a ${wall.kind === 'woodwall' ? 'Wood Wall' : 'Stone Wall'}`); }
    } else if (d < 40) {
      if (w.biteCd <= 0) { damagePlayer(G, WOLF.damage, 'wolves'); w.biteCd = 0.85; logEvent(G, 'bite', 'A wolf lunged and bit you'); G.audio.hit(); }
    } else {
      const vx = tx - w.x, vy = ty - w.y, len = Math.hypot(vx, vy) || 1;
      w.x += vx / len * speed * dt; w.y += vy / len * speed * dt;
      w.face = vx < 0 ? -1 : 1; w.runPhase += dt * 11;
    }
    const trap = G.world.buildings.find(b => b.kind === 'spike' && Math.hypot(b.x - w.x, b.y - w.y) < 30);
    if (trap && w.biteCd <= -0.4) { hurtWolf(G, w, G.player.tools.trapkit ? 16 : 8, 'spikes'); w.biteCd = 0.6; }
  }
  G.world.buildings = G.world.buildings.filter(b => b.hp > 0);
  G.wolves = G.wolves.filter(w => w.hp > 0 || w.deadT > 0);
  for (const w of G.wolves) if (w.hp <= 0) w.deadT -= dt;
}
export function hurtWolf(G, w, dmg, by = 'weapon') {
  w.hp -= dmg; w.hurtFlash = 1;
  if (w.hp <= 0 && !w.counted) {
    w.counted = true; w.deadT = 1.2;
    G.stats.kills++; G.dayCounters.kills++;
    addItem(G, 'meat', 2); addItem(G, 'gold', 4);
    spawnFloater(G, w.x, w.y - 36, '+2 Meat  +4 Gold', '#ffb3a0');
    logEvent(G, 'kill', by === 'spikes' ? 'A spike trap killed a wolf' : 'You slew a wolf (+2 meat, +4 gold)');
    G.audio.pickup();
  }
}
export function attackNearestWolf(G) {
  const p = G.player;
  if (p.attackCd > 0) return false;
  let best = null, bestD = ATTACK_RANGE;
  for (const w of G.wolves) {
    if (w.hp <= 0) continue;
    const d = Math.hypot(w.x - p.x, w.y - p.y);
    if (d < bestD) { bestD = d; best = w; }
  }
  p.swing = 1; p.attackCd = 0.38;
  if (!best) return false;
  p.face = best.x < p.x ? -1 : 1;
  hurtWolf(G, best, p.tools.spear ? 26 : p.tools.axe ? 16 : 9);
  G.audio.hit();
  return true;
}
