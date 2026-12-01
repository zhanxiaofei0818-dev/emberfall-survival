// world.js — procedural world generation: tiles, gather nodes, pond and ember caches.
import { WORLD, NODE_DEFS } from './config.js';
import { mulberry32, randRange, randInt } from './random.js';

export function generateWorld(seed) {
  const rng = mulberry32(seed);
  const tiles = [];
  const cols = Math.ceil(WORLD.w / WORLD.tile), rows = Math.ceil(WORLD.h / WORLD.tile);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const r = rng();
    tiles.push({ x: x * WORLD.tile, y: y * WORLD.tile, shade: r < 0.18 ? 2 : r < 0.55 ? 1 : 0, speck: rng() });
  }
  const pond = { x: WORLD.w * 0.68, y: WORLD.h * 0.30, r: 150 };
  const nodes = [];
  let id = 1;
  const scatter = (kind, count, minGap) => {
    let placed = 0, guard = 0;
    while (placed < count && guard++ < count * 40) {
      const x = randRange(rng, 90, WORLD.w - 90), y = randRange(rng, 90, WORLD.h - 90);
      if (Math.hypot(x - pond.x, y - pond.y) < pond.r + 50) continue;
      if (Math.hypot(x - WORLD.w / 2, y - WORLD.h / 2) < 150) continue;
      if (nodes.some(n => Math.hypot(n.x - x, n.y - y) < minGap)) continue;
      nodes.push({ id: id++, kind, x, y, hp: NODE_DEFS[kind].hp, maxHp: NODE_DEFS[kind].hp, sway: rng() * 6.28, scale: randRange(rng, 0.85, 1.2), regrow: 0 });
      placed++;
    }
  };
  scatter('tree', 110, 95);
  scatter('rock', 55, 110);
  scatter('bush', 48, 100);
  scatter('ember', 16, 160);
  const boars = [];
  for (let i = 0; i < 5; i++) {
    boars.push({ x: randRange(rng, 300, WORLD.w - 300), y: randRange(rng, 300, WORLD.h - 300), face: i % 2 ? 1 : -1, phase: rng() * 6.28, t: rng() * 4, vx: 0, vy: 0 });
  }
  return { tiles, nodes, pond, buildings: [], boars, seed };
}

export function nodeAt(world, x, y, range) {
  let best = null, bestD = range;
  for (const n of world.nodes) {
    if (n.hp <= 0) continue;
    const d = Math.hypot(n.x - x, n.y - y);
    if (d < bestD) { bestD = d; best = n; }
  }
  return best;
}

export function tickBoars(G, dt) {
  for (const b of G.world.boars || []) {
    b.t -= dt; b.phase += dt * 6;
    if (b.t <= 0) { b.t = 2 + G.rng() * 3; const a = G.rng() * 6.28; b.vx = Math.cos(a) * 34; b.vy = Math.sin(a) * 34; }
    const d = Math.hypot(G.player.x - b.x, G.player.y - b.y);
    if (d < 110) { const a = Math.atan2(b.y - G.player.y, b.x - G.player.x); b.vx = Math.cos(a) * 95; b.vy = Math.sin(a) * 95; }
    b.x = Math.max(60, Math.min(2340, b.x + b.vx * dt));
    b.y = Math.max(60, Math.min(2340, b.y + b.vy * dt));
    if (Math.abs(b.vx) > 4) b.face = b.vx < 0 ? -1 : 1;
  }
}
export function regrowNodes(world, dt) {
  for (const n of world.nodes) {
    if (n.hp <= 0) { n.regrow -= dt; if (n.regrow <= 0) n.hp = n.maxHp; }
  }
}

export function buildingAt(world, x, y, range) {
  let best = null, bestD = range;
  for (const b of world.buildings) {
    const d = Math.hypot(b.x - x, b.y - y);
    if (d < bestD) { bestD = d; best = b; }
  }
  return best;
}

export function nearestFire(world, x, y) {
  let best = null, bestD = Infinity;
  for (const b of world.buildings) {
    if (b.kind !== 'campfire') continue;
    const d = Math.hypot(b.x - x, b.y - y);
    if (d < bestD) { bestD = d; best = b; }
  }
  return best ? { fire: best, d: bestD } : null;
}
export { randInt };
