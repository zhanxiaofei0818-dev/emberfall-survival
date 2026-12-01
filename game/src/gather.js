// gather.js — harvesting nodes and the floating pickup text that reads instantly.
import { NODE_DEFS, HARVEST_RANGE } from './config.js';
import { nodeAt } from './world.js';
import { addItem } from './player.js';
import { logEvent } from './events.js';

export function createFloaters() { return []; }
export function spawnFloater(G, x, y, text, color = '#ffd977') {
  G.floaters.push({ x, y, text, color, life: 1.15, vy: -46 });
}
export function tickFloaters(G, dt) {
  for (const f of G.floaters) { f.life -= dt; f.y += f.vy * dt; }
  G.floaters = G.floaters.filter(f => f.life > 0);
}
// One harvest swing. Returns the node hit, or null. Axe halves the swings needed.
export function harvestSwing(G) {
  const p = G.player;
  if (p.harvestCd > 0) return null;
  const node = nodeAt(G.world, p.x, p.y, HARVEST_RANGE);
  if (!node) return null;
  p.harvestCd = p.tools.axe ? 0.22 : 0.42;
  p.swing = 1; p.face = node.x < p.x ? -1 : 1;
  node.hp -= p.tools.axe ? 2 : 1;
  G.audio.blip(node.kind === 'tree' ? 180 : node.kind === 'rock' ? 120 : 320);
  if (node.hp <= 0) {
    const def = NODE_DEFS[node.kind];
    addItem(G, def.yieldItem, def.yieldN);
    G.stats.gathered += def.yieldN;
    if (def.yieldItem === 'wood') G.dayCounters.wood += def.yieldN;
    if (def.yieldItem === 'stone') G.dayCounters.stone += def.yieldN;
    const label = def.yieldItem === 'gold' ? `+${def.yieldN} Gold` : `+${def.yieldN} ${def.yieldItem === 'berry' ? 'Berries' : def.yieldItem[0].toUpperCase() + def.yieldItem.slice(1)}`;
    spawnFloater(G, node.x, node.y - 34, label);
    logEvent(G, 'gather', `${def.verb === 'Take' ? 'Took' : def.verb + 'ed'} ${def.label}: ${label}`);
    node.regrow = 55;
    G.audio.pickup();
  } else {
    spawnFloater(G, node.x, node.y - 30, `${NODE_DEFS[node.kind].verb}…`, '#cfe8c0');
  }
  return node;
}
export function harvestTarget(G) {
  return nodeAt(G.world, G.player.x, G.player.y, HARVEST_RANGE);
}
