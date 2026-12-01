// player.js — the survivor: movement, the four needs, inventory and damage.
import { PLAYER_SPEED, DRAIN } from './config.js';
import { clamp } from './random.js';
import { nearestFire } from './world.js';
import { recordDamage, logEvent } from './events.js';

export function createPlayer(x, y) {
  return {
    x, y, vx: 0, vy: 0, face: 1, walkPhase: 0, swing: 0, hurtFlash: 0,
    maxHp: 100, hp: 100, hunger: 92, thirst: 88, warmth: 100,
    inv: { wood: 0, stone: 0, berry: 2, meat: 0, cooked: 0, torch: 0 },
    tools: {}, slots: 6, attackCd: 0, harvestCd: 0,
  };
}
export function movePlayer(G, dt) {
  const p = G.player, k = G.input.keys;
  let dx = (k.right ? 1 : 0) - (k.left ? 1 : 0);
  let dy = (k.down ? 1 : 0) - (k.up ? 1 : 0);
  const len = Math.hypot(dx, dy) || 1;
  if (dx || dy) { p.face = dx < 0 ? -1 : dx > 0 ? 1 : p.face; p.walkPhase += dt * 9; }
  p.x = clamp(p.x + dx / len * PLAYER_SPEED * dt, 30, 2370);
  p.y = clamp(p.y + dy / len * PLAYER_SPEED * dt, 30, 2370);
  p.moving = !!(dx || dy);
}
export function tickNeeds(G, dt) {
  const p = G.player;
  p.hunger = clamp(p.hunger - DRAIN.hunger * dt, 0, 100);
  p.thirst = clamp(p.thirst - DRAIN.thirst * dt, 0, 100);
  const fire = nearestFire(G.world, p.x, p.y);
  const nearFire = fire && fire.d < 150;
  if (G.clock.isNight && !nearFire) {
    const rate = DRAIN.cold * (p.tools.coat ? 0.5 : 1) * (p.inv.torch > 0 ? 0.55 : 1);
    p.warmth = clamp(p.warmth - rate * dt, 0, 100);
  } else {
    p.warmth = clamp(p.warmth + 6 * dt, 0, 100);
  }
  if (p.hunger <= 0) damagePlayer(G, DRAIN.starveHp * dt, 'hunger', true);
  if (p.thirst <= 0) damagePlayer(G, DRAIN.starveHp * 1.3 * dt, 'thirst', true);
  if (p.warmth <= 0) damagePlayer(G, DRAIN.starveHp * 1.1 * dt, 'cold', true);
  if (p.hunger > 55 && p.thirst > 55 && p.warmth > 40) p.hp = clamp(p.hp + 0.7 * dt, 0, p.maxHp);
  p.hurtFlash = Math.max(0, p.hurtFlash - dt * 3);
  p.swing = Math.max(0, p.swing - dt * 5);
  p.attackCd -= dt; p.harvestCd -= dt;
}
export function damagePlayer(G, amount, source, silent = false) {
  const p = G.player;
  if (G.screen !== 'play' || p.hp <= 0) return;
  p.hp = clamp(p.hp - amount, 0, p.maxHp);
  if (!silent) { p.hurtFlash = 1; G.stats.damageTaken += amount; }
  recordDamage(G, source, amount);
  if (p.hp <= 0) G.onDeath(source);
}
export function eatBerry(G) {
  const p = G.player;
  if (p.inv.cooked > 0) { p.inv.cooked--; p.hunger = clamp(p.hunger + 46, 0, 100); p.hp = clamp(p.hp + 6, 0, p.maxHp); logEvent(G, 'eat', 'Ate a cooked meal (+46 hunger)'); return 'cooked'; }
  if (p.inv.berry > 0) { p.inv.berry--; p.hunger = clamp(p.hunger + 16, 0, 100); logEvent(G, 'eat', 'Ate berries (+16 hunger)'); return 'berry'; }
  if (p.inv.meat > 0) { p.inv.meat--; p.hunger = clamp(p.hunger + 22, 0, 100); logEvent(G, 'eat', 'Ate raw meat (+22 hunger)'); return 'meat'; }
  return null;
}
export function drinkAtPond(G) {
  const p = G.player, pond = G.world.pond;
  if (Math.hypot(p.x - pond.x, p.y - pond.y) > pond.r + 46) return false;
  p.thirst = 100; logEvent(G, 'drink', 'Drank from the pond'); return true;
}
export function cookAtFire(G) {
  const p = G.player;
  const fire = nearestFire(G.world, p.x, p.y);
  if (!fire || fire.d > 130) return false;
  if (p.inv.meat > 0) { p.inv.meat--; p.inv.cooked++; G.dayCounters.cooked++; logEvent(G, 'cook', 'Cooked a meal at the campfire'); return true; }
  if (p.inv.berry >= 2) { p.inv.berry -= 2; p.inv.cooked++; G.dayCounters.cooked++; logEvent(G, 'cook', 'Cooked berries into a meal'); return true; }
  return false;
}
export function addItem(G, item, n) {
  if (item === 'gold') { G.campaign.gold += n; G.stats.goldEarned += n; return; }
  G.player.inv[item] = (G.player.inv[item] || 0) + n;
}
