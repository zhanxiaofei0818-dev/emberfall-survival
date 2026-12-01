// main.js — game loop, screens, input intents and the test hooks (window.__game).
import { CRAFTS } from './config.js';
import { mulberry32, hashSeed, clamp } from './random.js';
import { generateWorld, regrowNodes, tickBoars } from './world.js';
import { createPlayer, movePlayer, tickNeeds, damagePlayer, eatBerry, drinkAtPond, cookAtFire } from './player.js';
import { createFloaters, tickFloaters, harvestSwing } from './gather.js';
import { craftTool, placeBuild, sleepAtBedroll, canAfford } from './build.js';
import { spawnWolves, tickWolves, attackNearestWolf } from './wolves.js';
import { createClock, tickClock } from './daynight.js';
import { createCampaign, freshDayCounters, settleNight, buyShopItem, saveCampaign, loadCampaign, jumpToDay, currentObjective } from './campaign.js';
import { createEventLog, logEvent, buildDiagnosis } from './events.js';
import { drawWorld, drawVignette } from './render.js';
import { drawHUD, drawShop, drawDayComplete, drawDeath, drawWin, drawHelp, drawPaused } from './hud.js';
import { createAudio } from './audio.js';
import { createInput, consumePress, endInputFrame } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = hashSeed(params.get('seed') || 'emberfall-7');

const G = {
  ctx, W: 1280, H: 800, canvas,
  rng: mulberry32(seed ^ 0x9e3779b9),
  world: generateWorld(seed),
  player: createPlayer(1200, 1200),
  clock: createClock(),
  campaign: createCampaign(),
  dayCounters: freshDayCounters(),
  events: createEventLog(),
  floaters: createFloaters(),
  wolves: [], cam: { x: 560, y: 800 },
  stats: { gathered: 0, built: 0, kills: 0, goldEarned: 0, damageTaken: 0, damageThisNight: 0 },
  screen: 'play', prevScreen: 'play', buildSel: null, freeze: false,
  toast: '', toastT: 0, lastSettlement: null, diagnosis: null,
  shopRows: [], deathButtons: null, audio: createAudio(),
  input: createInput(canvas),
};
G.inputRef = G.input;

function toast(text) { G.toast = text; G.toastT = 3.2; }
G.onNightfall = () => {
  const count = 2 + G.campaign.day + (G.campaign.day === 7 || G.campaign.day === 14 ? 3 : 0);
  spawnWolves(G, Math.min(9, count));
  toast(`Night ${G.campaign.day} — hold the fire!`);
};
G.onDawn = () => {
  G.wolves = G.wolves.filter(w => w.hp <= 0);
  const result = settleNight(G);
  G.lastSettlement = result;
  G.audio.dawn();
  saveCampaign(G);
  G.screen = G.campaign.won && !G.campaign.endless ? 'win' : 'daycomplete';
};
G.onDeath = (source) => {
  if (G.screen === 'death') return;
  G.diagnosis = buildDiagnosis(G);
  G.screen = 'death';
  G.audio.death();
  logEvent(G, 'death', `Died: ${G.diagnosis.causeName}`);
};
G.skipToDawn = () => { G.clock.phaseT = G.clock.isNight ? 999 : 999; if (!G.clock.isNight) { G.clock.isNight = true; } G.clock.phaseT = 999; };

function startNextDay() {
  const next = G.campaign.day + 1;
  if (next > 14) { G.campaign.endless = true; }
  jumpToDay(G, next > 14 ? 14 : next);
  if (next > 14) G.campaign.day = next;
  G.player.hp = Math.min(G.player.maxHp, G.player.hp + 30);
  G.screen = 'play';
  toast(`Day ${G.campaign.day}: ${currentObjective(G).text}`);
  saveCampaign(G);
}
function retryDay() {
  G.player.hp = G.player.maxHp; G.player.hunger = 85; G.player.thirst = 85; G.player.warmth = 100;
  G.player.x = 1200; G.player.y = 1200;
  G.wolves = [];
  G.events = createEventLog();
  jumpToDay(G, G.campaign.day);
  G.screen = 'play';
  toast(`Day ${G.campaign.day} — try again. ${currentObjective(G).text}`);
}
function handlePlayInput(dt) {
  const inp = G.input;
  for (let i = 0; i < CRAFTS.length; i++) {
    if (consumePress(inp, `Digit${i + 1}`)) {
      const craft = CRAFTS[i];
      if (craft.kind === 'tool') { if (!craftTool(G, craft.id)) toast(`Need ${craft.name} materials`); }
      else { G.buildSel = G.buildSel === craft.id ? null : craft.id; if (G.buildSel && !canAfford(G, craft)) toast(`Not enough materials for ${craft.name}`); }
    }
  }
  if (consumePress(inp, 'KeyQ')) {
    const builds = CRAFTS.filter(c => c.kind === 'build');
    const idx = builds.findIndex(c => c.id === G.buildSel);
    G.buildSel = builds[(idx + 1) % builds.length].id;
    toast(`Build: ${builds[(idx + 1) % builds.length].name} — click to place`);
  }
  if (consumePress(inp, 'KeyF')) {
    if (drinkAtPond(G)) { toast('Drank from the pond'); G.audio.pickup(); }
    else { const ate = eatBerry(G); toast(ate ? `Ate ${ate === 'cooked' ? 'a cooked meal' : ate}` : 'Nothing to eat — gather berries'); if (ate) G.audio.pickup(); }
  }
  if (consumePress(inp, 'KeyC')) toast(cookAtFire(G) ? 'Cooked a meal' : 'Cooking needs a campfire + meat or 2 berries');
  if (consumePress(inp, 'KeyE') || inp.mouse.down || inp.mouse.clicked) {
    if (G.buildSel && inp.mouse.clicked) {
      const wx = inp.mouse.x + G.cam.x, wy = inp.mouse.y + G.cam.y;
      if (placeBuild(G, G.buildSel, wx, wy)) { if (!canAfford(G, CRAFTS.find(c => c.id === G.buildSel))) G.buildSel = null; }
      else toast('Cannot build there — check materials');
    } else if (!G.buildSel) {
      if (!harvestSwing(G)) attackNearestWolf(G);
    }
  }
  if (consumePress(inp, 'Space')) { if (!attackNearestWolf(G)) harvestSwing(G); }
  if (consumePress(inp, 'KeyB')) { G.prevScreen = 'play'; G.screen = 'shop'; }
  if (consumePress(inp, 'KeyH')) { G.prevScreen = 'play'; G.screen = 'help'; }
  if (consumePress(inp, 'KeyP') || consumePress(inp, 'Escape')) G.screen = 'paused';
  if (consumePress(inp, 'KeyM')) toast(G.audio.toggleMute() ? 'Sound off' : 'Sound on');
  if (consumePress(inp, 'KeyZ')) { if (sleepAtBedroll(G)) toast('Sleeping until dawn…'); else toast('Build a bedroll to sleep'); }
}
function handleOverlayInput() {
  const inp = G.input;
  if (G.screen === 'shop') {
    for (let i = 0; i < 8; i++) if (consumePress(inp, `Digit${i + 1}`)) buyShopItem(G, G.shopRows[i]?.id);
    if (inp.mouse.clicked) {
      const row = G.shopRows.find(r => r && inp.mouse.x >= r.x && inp.mouse.x <= r.x + r.w && inp.mouse.y >= r.y && inp.mouse.y <= r.y + r.h);
      if (row) { if (buyShopItem(G, row.id)) toast('Purchased!'); }
    }
    if (consumePress(inp, 'KeyB') || consumePress(inp, 'Escape')) G.screen = G.prevScreen === 'daycomplete' ? 'daycomplete' : 'play';
  } else if (G.screen === 'daycomplete') {
    if (consumePress(inp, 'KeyB')) { G.prevScreen = 'daycomplete'; G.screen = 'shop'; }
    if (consumePress(inp, 'Enter') || consumePress(inp, 'Space')) startNextDay();
  } else if (G.screen === 'win') {
    if (consumePress(inp, 'KeyB')) { G.prevScreen = 'win'; G.screen = 'shop'; }
    if (consumePress(inp, 'Enter')) { G.campaign.endless = true; G.campaign.won = false; startNextDay(); }
  } else if (G.screen === 'death') {
    if (consumePress(inp, 'KeyR')) retryDay();
    if (consumePress(inp, 'KeyB')) { G.prevScreen = 'death'; G.screen = 'shop'; }
    if (inp.mouse.clicked && G.deathButtons) {
      const m = inp.mouse, b = G.deathButtons;
      if (m.x >= b.retry.x && m.x <= b.retry.x + b.retry.w && m.y >= b.retry.y && m.y <= b.retry.y + b.retry.h) retryDay();
      if (m.x >= b.campaign.x && m.x <= b.campaign.x + b.campaign.w && m.y >= b.campaign.y && m.y <= b.campaign.y + b.campaign.h) { G.prevScreen = 'death'; G.screen = 'shop'; }
    }
  } else if (G.screen === 'help') {
    if (consumePress(inp, 'KeyH') || consumePress(inp, 'Escape')) G.screen = G.prevScreen;
  } else if (G.screen === 'paused') {
    if (consumePress(inp, 'KeyP') || consumePress(inp, 'Escape')) G.screen = 'play';
    if (consumePress(inp, 'KeyB')) { G.prevScreen = 'paused'; G.screen = 'shop'; }
    if (consumePress(inp, 'KeyH')) { G.prevScreen = 'paused'; G.screen = 'help'; }
  }
}
function update(dt) {
  G.toastT = Math.max(0, G.toastT - dt);
  if (G.screen === 'play') {
    const beforeHp = G.player.hp;
    movePlayer(G, dt);
    tickNeeds(G, dt);
    tickClock(G, dt);
    tickWolves(G, dt);
    tickBoars(G, dt);
    regrowNodes(G.world, dt);
    tickFloaters(G, dt);
    if (G.clock.isNight && G.player.hp < beforeHp) G.stats.damageThisNight += beforeHp - G.player.hp;
    handlePlayInput(dt);
  } else {
    handleOverlayInput();
  }
  G.cam.x = clamp(G.player.x - G.W / 2, 0, 2400 - G.W);
  G.cam.y = clamp(G.player.y - G.H / 2, 0, 2400 - G.H);
  endInputFrame(G.input);
}
function render() {
  ctx.fillStyle = '#22301d'; ctx.fillRect(0, 0, G.W, G.H);
  drawWorld(G);
  drawVignette(G);
  drawHUD(G);
  if (G.screen === 'shop') drawShop(G);
  if (G.screen === 'daycomplete') drawDayComplete(G);
  if (G.screen === 'death') drawDeath(G);
  if (G.screen === 'win') drawWin(G);
  if (G.screen === 'help') drawHelp(G);
  if (G.screen === 'paused') drawPaused(G);
}
function resize() {
  canvas.width = G.W; canvas.height = G.H;
}
resize();
loadCampaign(G);
if (G.campaign.day > 1 || Object.keys(G.campaign.stars).length) {
  jumpToDay(G, G.campaign.day);
  toast(`Welcome back — Day ${G.campaign.day}: ${currentObjective(G).text}`);
} else {
  logEvent(G, 'campaign', `Day 1 began: ${currentObjective(G).text}`);
  toast('Day 1: Gather 8 Wood — hold E at a pine tree');
}
const shot = params.get('shot');
if (shot) applyShot(G, shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!G.freeze) update(dt);
  else { G.clock.total += 0.016; }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hooks: the same systems the player drives, exposed for automated verification.
window.__game = {
  G,
  state: () => ({
    screen: G.screen, day: G.campaign.day, gold: G.campaign.gold,
    hp: G.player.hp, hunger: G.player.hunger, thirst: G.player.thirst, warmth: G.player.warmth,
    inv: { ...G.player.inv }, tools: { ...G.player.tools },
    wolves: G.wolves.filter(w => w.hp > 0).length,
    buildings: G.world.buildings.map(b => b.kind),
    isNight: G.clock.isNight, stars: { ...G.campaign.stars },
    stats: { ...G.stats }, x: G.player.x, y: G.player.y,
    objective: currentObjective(G).text,
    diagnosis: G.diagnosis ? G.diagnosis.causeName : null,
  }),
  teleport: (x, y) => { G.player.x = x; G.player.y = y; },
  nearestNode: (kind) => {
    let best = null, bd = 1e9;
    for (const n of G.world.nodes) { if (n.kind === kind && n.hp > 0) { const d = Math.hypot(n.x - G.player.x, n.y - G.player.y); if (d < bd) { bd = d; best = n; } } }
    return best ? { x: best.x, y: best.y } : null;
  },
  harvest: () => { G.player.harvestCd = 0; return !!harvestSwing(G); },
  give: (item, n) => { G.player.inv[item] = (G.player.inv[item] || 0) + n; },
  giveGold: (n) => { G.campaign.gold += n; },
  build: (id) => !!placeBuild(G, id, G.player.x + 60, G.player.y + 40),
  craft: (id) => craftTool(G, id),
  eat: () => eatBerry(G),
  drink: () => drinkAtPond(G),
  cook: () => cookAtFire(G),
  setNight: () => { G.clock.isNight = false; G.clock.phaseT = 9999; },
  setDawn: () => { G.clock.isNight = true; G.clock.phaseT = 9999; },
  spawnWolves: (n) => spawnWolves(G, n || 3, 200),
  attack: () => { G.player.attackCd = 0; return attackNearestWolf(G); },
  damage: (n, src) => damagePlayer(G, n, src || 'wolves'),
  killPlayer: () => { G.player.hp = 1; damagePlayer(G, 50, 'wolves'); },
  buy: (id) => buyShopItem(G, id),
  openShop: () => { G.screen = 'shop'; },
  nextDay: () => startNextDay(),
  retry: () => retryDay(),
  save: () => saveCampaign(G),
  setDayCounter: (k, v) => { G.dayCounters[k] = v; },
  setPhase: (t) => { G.clock.phaseT = t; },
};
