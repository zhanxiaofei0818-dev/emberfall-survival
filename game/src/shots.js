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
function seedWeather(G, n) {
  G.clock.weather = [];
  for (let i = 0; i < n; i++) {
    G.clock.weather.push({
      x: G.player.x - 620 + ((i * 137) % 1240), y: G.player.y - 380 + ((i * 89) % 760),
      vx: -30 - (i % 5) * 8, vy: 44 + (i % 6) * 9, s: 1.4 + (i % 4) * 0.7, hot: i % 3 === 0,
    });
  }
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
    stockPlayer(G, { wood: 12, stone: 8, berry: 7, meat: 2, cooked: 2, torch: 1 }, { hp: 88, hunger: 74, thirst: 66, warmth: 100 });
    p.tools.axe = true;
    // Dense grove around the survivor: pine mid-harvest, rock, bush, ember cache.
    const trees = G.world.nodes.filter(n => n.kind === 'tree');
    trees[0].x = p.x + 78; trees[0].y = p.y - 34; trees[0].hp = 2; trees[0].scale = 1.25;
    trees[1].x = p.x - 300; trees[1].y = p.y - 190; trees[1].scale = 1.2;
    trees[2].x = p.x + 330; trees[2].y = p.y + 170; trees[2].scale = 1.15;
    trees[3].x = p.x - 380; trees[3].y = p.y + 60;
    let rock = G.world.nodes.find(n => n.kind === 'rock');
    rock.x = p.x + 185; rock.y = p.y + 105; rock.scale = 1.2;
    let bush = G.world.nodes.find(n => n.kind === 'bush');
    bush.x = p.x - 195; bush.y = p.y + 135; bush.scale = 1.2;
    let ember = G.world.nodes.find(n => n.kind === 'ember');
    ember.x = p.x + 250; ember.y = p.y - 215;
    // Built camp in frame: fire, stone + wood walls, two spike traps.
    place(G, 'campfire', p.x - 135, p.y - 70);
    place(G, 'stonewall', p.x - 230, p.y + 25, 140);
    place(G, 'stonewall', p.x - 174, p.y + 25, 140);
    place(G, 'woodwall', p.x - 118, p.y + 25, 60);
    place(G, 'spike', p.x + 70, p.y + 135);
    place(G, 'spike', p.x - 90, p.y + 150);
    place(G, 'bedroll', p.x - 250, p.y - 130);
    G.stats.gathered = 31; G.stats.built = 7; G.stats.kills = 1; G.stats.goldEarned = 26;
    spawnFloater(G, trees[0].x + 10, trees[0].y - 58, '+2 Wood');
    spawnFloater(G, bush.x, bush.y - 42, '+3 Berries', '#ffb3c8');
    spawnFloater(G, rock.x, rock.y - 48, '+2 Stone', '#cfe8ff');
    // A boar roots nearby — a second creature you can tell apart at a glance.
    if (G.world.boars && G.world.boars[0]) { G.world.boars[0].x = p.x + 410; G.world.boars[0].y = p.y + 240; G.world.boars[0].face = -1; G.world.boars[0].vx = 0; G.world.boars[0].vy = 0; }
    if (G.world.boars && G.world.boars[1]) { G.world.boars[1].x = p.x - 460; G.world.boars[1].y = p.y - 260; }
    seedWeather(G, 110);
    // Two wolves close in on the right — big, glowing-eyed, unmistakable.
    spawnWolves(G, 2, 300);
    G.wolves[0].x = p.x + 265; G.wolves[0].y = p.y - 125; G.wolves[0].face = -1;
    G.wolves[1].x = p.x + 330; G.wolves[1].y = p.y - 35; G.wolves[1].face = -1;
    G.toast = 'Day 2 — Build a Campfire ✓'; G.toastT = 99;
    logEvent(G, 'gather', 'Chopped Pine Tree: +2 Wood');
    logEvent(G, 'build', 'Built a Campfire');
    G.screen = 'play';
  } else if (name === 'night') {
    G.campaign.day = 4; G.campaign.gold = 58;
    G.campaign.stars = { 1: 3, 2: 2, 3: 3 };
    G.dayCounters.kills = 1;
    G.clock.isNight = true; G.clock.phaseT = 38; G.clock.darkness = 1; G.clock.total = 1400;
    p.x = 1200; p.y = 1200; p.face = -1; p.swing = 0.5; p.hurtFlash = 1;
    p.tools.spear = true; p.tools.lantern = true;
    stockPlayer(G, { wood: 6, stone: 4, berry: 2, meat: 2, cooked: 2, torch: 1 }, { hp: 57, hunger: 52, thirst: 48, warmth: 71 });
    place(G, 'campfire', p.x - 75, p.y + 55);
    place(G, 'stonewall', p.x - 165, p.y - 45, 96);
    place(G, 'stonewall', p.x - 109, p.y - 45, 140);
    place(G, 'stonewall', p.x + 150, p.y - 30, 122);
    place(G, 'woodwall', p.x + 206, p.y - 30, 44);
    place(G, 'spike', p.x - 185, p.y + 65);
    place(G, 'spike', p.x + 135, p.y + 95);
    place(G, 'spike', p.x - 60, p.y - 150);
    place(G, 'bedroll', p.x + 300, p.y + 150);
    G.stats.gathered = 61; G.stats.built = 11; G.stats.kills = 5; G.stats.goldEarned = 70;
    seedWeather(G, 90);
    spawnWolves(G, 4, 260);
    // One wolf mid-lunge in the firelight foreground; another caught on the spikes.
    G.wolves[0].x = p.x - 150; G.wolves[0].y = p.y + 150; G.wolves[0].face = 1; G.wolves[0].state = 'lunge';
    G.wolves[1].x = p.x + 225; G.wolves[1].y = p.y - 45; G.wolves[1].face = -1;
    G.wolves[2].x = p.x + 135; G.wolves[2].y = p.y + 95; G.wolves[2].face = -1; G.wolves[2].hurtFlash = 1; G.wolves[2].hp = 14;
    G.wolves[3].x = p.x - 95; G.wolves[3].y = p.y - 195; G.wolves[3].face = 1;
    spawnFloater(G, p.x + 55, p.y - 78, '-9 HP', '#ff8a7a');
    spawnFloater(G, G.wolves[2].x, G.wolves[2].y - 52, 'SPIKES -8', '#ffb3a0');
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
