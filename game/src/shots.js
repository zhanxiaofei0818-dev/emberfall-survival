// shots.js — deterministic screenshot scenes: real game states posed through the game's own systems.
import { spawnWolves } from './wolves.js';
import { logEvent, recordDamage } from './events.js';
import { spawnFloater } from './gather.js';

function place(G, kind, x, y, hp) {
  const b = { kind, x, y, hp: hp ?? 9999, maxHp: hp ?? 9999, born: 0, flicker: 1.3 };
  G.world.buildings.push(b);
  return b;
}
function stockPlayer(G, inv, needs) {
  Object.assign(G.player.inv, inv);
  if (needs) Object.assign(G.player, needs);
}
export function applyShot(G, name) {
  const p = G.player;
  G.freeze = true;
  if (name === 'cover') {
    G.campaign.day = 2; G.campaign.gold = 34;
    G.campaign.stars = { 1: 3 };
    G.dayCounters.fire = 1;
    G.clock.isNight = false; G.clock.phaseT = 42; G.clock.darkness = 0; G.clock.total = 420;
    p.x = 1200; p.y = 1200; p.face = 1; p.swing = 0.6;
    stockPlayer(G, { wood: 9, stone: 6, berry: 5, meat: 1, cooked: 1, torch: 1 }, { hp: 88, hunger: 74, thirst: 66, warmth: 100 });
    // A pine right beside the survivor, mid-harvest.
    let tree = G.world.nodes.find(n => n.kind === 'tree');
    tree.x = p.x + 44; tree.y = p.y - 6; tree.hp = 2;
    let rock = G.world.nodes.find(n => n.kind === 'rock');
    rock.x = p.x + 170; rock.y = p.y + 90;
    let bush = G.world.nodes.find(n => n.kind === 'bush');
    bush.x = p.x - 180; bush.y = p.y + 120;
    place(G, 'campfire', p.x - 120, p.y - 60);
    place(G, 'woodwall', p.x - 190, p.y + 30, 60);
    place(G, 'woodwall', p.x - 142, p.y + 30, 60);
    place(G, 'spike', p.x + 60, p.y + 120);
    G.stats.gathered = 23; G.stats.built = 4; G.stats.kills = 1; G.stats.goldEarned = 22;
    spawnFloater(G, tree.x, tree.y - 44, '+2 Wood');
    spawnFloater(G, bush.x, bush.y - 30, '+3 Berries', '#ffb3c8');
    // Two wolves prowling at the treeline edge — the threat in frame.
    spawnWolves(G, 2, 430);
    G.wolves[0].x = p.x + 380; G.wolves[0].y = p.y - 190; G.wolves[0].face = -1;
    G.wolves[1].x = p.x + 440; G.wolves[1].y = p.y - 110; G.wolves[1].face = -1;
    G.toast = 'Day 2 — Build a Campfire ✓'; G.toastT = 99;
    logEvent(G, 'gather', 'Chopped Pine Tree: +2 Wood');
    logEvent(G, 'build', 'Built a Campfire');
    G.screen = 'play';
  } else if (name === 'night') {
    G.campaign.day = 4; G.campaign.gold = 58;
    G.campaign.stars = { 1: 3, 2: 2, 3: 3 };
    G.dayCounters.kills = 1;
    G.clock.isNight = true; G.clock.phaseT = 38; G.clock.darkness = 1; G.clock.total = 1400;
    p.x = 1200; p.y = 1200; p.face = -1; p.swing = 0.5;
    p.tools.spear = true; p.tools.lantern = true;
    stockPlayer(G, { wood: 6, stone: 4, berry: 2, meat: 2, cooked: 2, torch: 1 }, { hp: 63, hunger: 52, thirst: 48, warmth: 71 });
    place(G, 'campfire', p.x - 40, p.y + 30);
    place(G, 'stonewall', p.x - 150, p.y - 40, 118);
    place(G, 'stonewall', p.x - 102, p.y - 40, 140);
    place(G, 'spike', p.x - 170, p.y + 60);
    place(G, 'spike', p.x + 130, p.y + 90);
    place(G, 'bedroll', p.x + 90, p.y - 80);
    G.stats.gathered = 61; G.stats.built = 9; G.stats.kills = 5; G.stats.goldEarned = 70;
    spawnWolves(G, 4, 300);
    G.wolves[0].x = p.x - 230; G.wolves[0].y = p.y - 90; G.wolves[0].face = 1; G.wolves[0].state = 'lunge';
    G.wolves[1].x = p.x + 240; G.wolves[1].y = p.y - 60; G.wolves[1].face = -1;
    G.wolves[2].x = p.x + 190; G.wolves[2].y = p.y + 150; G.wolves[2].face = -1;
    G.wolves[3].x = p.x - 90; G.wolves[3].y = p.y - 210; G.wolves[3].face = 1;
    G.toast = 'Night 4 — Hold the fire!'; G.toastT = 99;
    logEvent(G, 'night', 'Night 4 fell — wolves are coming');
    logEvent(G, 'bite', 'A wolf lunged and bit you');
    G.screen = 'play';
  } else if (name === 'shop') {
    G.campaign.day = 6; G.campaign.gold = 87;
    G.campaign.stars = { 1: 3, 2: 3, 3: 2, 4: 3, 5: 2 };
    G.campaign.owned = { 'shop-axe': true, 'shop-lamp': true };
    G.clock.isNight = false; G.clock.phaseT = 30; G.clock.darkness = 0; G.clock.total = 1800;
    p.x = 1200; p.y = 1200;
    p.tools.axe = true; p.tools.lantern = true;
    stockPlayer(G, { wood: 12, stone: 9, berry: 4, meat: 1, cooked: 3, torch: 1 }, { hp: 92, hunger: 80, thirst: 75, warmth: 100 });
    place(G, 'campfire', p.x - 110, p.y - 40);
    place(G, 'stonewall', p.x - 180, p.y + 40, 140);
    place(G, 'spike', p.x + 120, p.y + 80);
    G.stats.gathered = 96; G.stats.built = 12; G.stats.kills = 9; G.stats.goldEarned = 140;
    G.toast = ''; G.toastT = 0;
    G.screen = 'shop';
  } else if (name === 'death') {
    G.campaign.day = 5; G.campaign.gold = 41;
    G.campaign.stars = { 1: 3, 2: 2, 3: 2, 4: 1 };
    G.clock.isNight = true; G.clock.phaseT = 80; G.clock.darkness = 1; G.clock.total = 2100;
    p.x = 1200; p.y = 1200; p.hp = 0; p.hunger = 34; p.thirst = 41; p.warmth = 58;
    stockPlayer(G, { wood: 3, stone: 1, berry: 0, meat: 1, cooked: 0, torch: 0 });
    place(G, 'campfire', p.x - 90, p.y + 20);
    place(G, 'woodwall', p.x - 160, p.y - 30, 12);
    G.stats.gathered = 74; G.stats.built = 8; G.stats.kills = 6; G.stats.goldEarned = 96;
    recordDamage(G, 'hunger', 11); recordDamage(G, 'cold', 18); recordDamage(G, 'wolves', 71);
    G.clock.total = 1980; logEvent(G, 'gather', 'Chopped Pine Tree: +2 Wood');
    G.clock.total = 2015; logEvent(G, 'build', 'Built a Wood Wall');
    G.clock.total = 2040; logEvent(G, 'night', 'Night 5 fell — wolves are coming');
    G.clock.total = 2062; logEvent(G, 'bite', 'A wolf lunged and bit you');
    G.clock.total = 2078; logEvent(G, 'wall', 'Wolves tore down a Wood Wall');
    G.clock.total = 2091; logEvent(G, 'bite', 'A wolf lunged and bit you');
    G.clock.total = 2103; logEvent(G, 'kill', 'You slew a wolf (+2 meat, +4 gold)');
    G.clock.total = 2114; logEvent(G, 'bite', 'A wolf lunged and bit you');
    G.toast = ''; G.toastT = 0;
    G.onDeath('wolves');
  }
  G.cam.x = Math.max(0, Math.min(2400 - G.W, p.x - G.W / 2));
  G.cam.y = Math.max(0, Math.min(2400 - G.H, p.y - G.H / 2));
}
