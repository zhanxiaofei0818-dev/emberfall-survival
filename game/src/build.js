// build.js — crafting and placing the nine builds and tools that answer each danger.
import { CRAFTS } from './config.js';
import { logEvent } from './events.js';
import { spawnFloater } from './gather.js';

const BUILD_HP = { campfire: 9999, woodwall: 60, stonewall: 140, spike: 9999, bedroll: 9999 };
export function craftById(id) { return CRAFTS.find(c => c.id === id); }
export function canAfford(G, craft) {
  return Object.entries(craft.cost).every(([item, n]) => (G.player.inv[item] || 0) >= n);
}
export function costText(craft) {
  return Object.entries(craft.cost).map(([i, n]) => `${n} ${i === 'berry' ? 'berries' : i}`).join(' + ');
}
function pay(G, craft) {
  for (const [item, n] of Object.entries(craft.cost)) G.player.inv[item] -= n;
}
export function craftTool(G, id) {
  const craft = craftById(id);
  if (!craft || craft.kind !== 'tool' || !canAfford(G, craft)) return false;
  pay(G, craft);
  if (id === 'torch') G.player.inv.torch += 1;
  else if (id === 'pack') { G.player.tools.pack = true; G.player.slots += 4; }
  else G.player.tools[id] = true;
  G.stats.built++;
  spawnFloater(G, G.player.x, G.player.y - 44, `Crafted ${craft.name}`, '#9fe8ff');
  logEvent(G, 'craft', `Crafted a ${craft.name}`);
  G.audio.pickup();
  return true;
}
export function placeBuild(G, id, x, y) {
  const craft = craftById(id);
  if (!craft || craft.kind !== 'build' || !canAfford(G, craft)) return null;
  pay(G, craft);
  const hp = BUILD_HP[id] + (G.player.tools.reinforced && (id === 'woodwall' || id === 'stonewall') ? 80 : 0);
  const b = { kind: id, x, y, hp, maxHp: hp, born: G.clock.total, flicker: Math.random() * 6.28 };
  G.world.buildings.push(b);
  G.stats.built++;
  if (id === 'campfire') G.dayCounters.fire++;
  if (id === 'stonewall') G.dayCounters.stonewall++;
  if (id === 'spike') G.dayCounters.spike++;
  spawnFloater(G, x, y - 40, `Built ${craft.name}`, '#9fe8ff');
  logEvent(G, 'build', `Built a ${craft.name}`);
  G.audio.thud();
  return b;
}
export function sleepAtBedroll(G) {
  const p = G.player;
  const bed = G.world.buildings.find(b => b.kind === 'bedroll' && Math.hypot(b.x - p.x, b.y - p.y) < 90);
  if (!bed) return false;
  p.hp = Math.min(p.maxHp, p.hp + 25);
  logEvent(G, 'sleep', 'Slept at the bedroll until dawn');
  G.skipToDawn();
  return true;
}
