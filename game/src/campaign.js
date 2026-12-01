// campaign.js — the 14-night campaign: objectives, stars, gold wallet, shop and save file.
import { DAY_OBJECTIVES, SHOP_ITEMS, SAVE_KEY } from './config.js';
import { logEvent } from './events.js';

export function createCampaign() {
  return { day: 1, gold: 12, stars: {}, owned: {}, endless: false, won: false };
}
export function freshDayCounters() {
  return { wood: 0, stone: 0, fire: 0, stonewall: 0, spike: 0, kills: 0, cooked: 0 };
}
export function currentObjective(G) {
  return DAY_OBJECTIVES.find(o => o.day === G.campaign.day) || { day: G.campaign.day, text: 'Endless: survive the night', type: 'kills', need: 3, reward: 20 };
}
export function objectiveProgress(G) {
  const obj = currentObjective(G);
  let have = 0;
  if (obj.type === 'cooked') have = G.player.inv.cooked;
  else have = G.dayCounters[obj.type] || 0;
  return { obj, have: Math.min(have, obj.need), done: have >= obj.need };
}
export function settleNight(G) {
  const { obj, done } = objectiveProgress(G);
  const reserves = G.player.inv.wood >= 4 && G.player.inv.berry + G.player.inv.cooked >= 2;
  const stars = 1 + (G.stats.damageThisNight <= 0 ? 1 : 0) + (done && reserves ? 1 : 0);
  const goldAward = 8 + stars * 4 + (done ? obj.reward : 0);
  G.campaign.stars[G.campaign.day] = Math.max(G.campaign.stars[G.campaign.day] || 0, stars);
  G.campaign.gold += goldAward; G.stats.goldEarned += goldAward;
  const result = { day: G.campaign.day, stars, goldAward, objectiveDone: done, objectiveText: obj.text, noDamage: G.stats.damageThisNight <= 0, reserves };
  logEvent(G, 'dawn', `Dawn of day ${G.campaign.day + 1}: ${stars} star${stars > 1 ? 's' : ''}, +${goldAward} gold`);
  if (G.campaign.day >= 14 && !G.campaign.endless) { G.campaign.won = true; }
  return result;
}
export function totalStars(G) {
  return Object.values(G.campaign.stars).reduce((a, b) => a + b, 0);
}
export function buyShopItem(G, id) {
  const item = SHOP_ITEMS.find(i => i.id === id);
  if (!item || G.campaign.owned[id] || G.campaign.gold < item.price) return false;
  G.campaign.gold -= item.price;
  G.campaign.owned[id] = true;
  const p = G.player;
  if (item.gives === 'pack') { p.tools.pack = true; p.slots += 4; }
  else if (item.gives === 'heart') { p.maxHp += 30; p.hp = Math.min(p.maxHp, p.hp + 30); p.tools.heart = true; }
  else p.tools[item.gives] = true;
  logEvent(G, 'shop', `Bought ${item.name} for ${item.price} gold`);
  G.audio.pickup();
  saveCampaign(G);
  return true;
}
export function saveCampaign(G) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      day: G.campaign.day, gold: G.campaign.gold, stars: G.campaign.stars,
      owned: G.campaign.owned, endless: G.campaign.endless, won: G.campaign.won,
      tools: G.player.tools, slots: G.player.slots, maxHp: G.player.maxHp,
    }));
  } catch { /* storage unavailable: play on without saving */ }
}
export function loadCampaign(G) {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const s = JSON.parse(raw);
    G.campaign.day = s.day || 1; G.campaign.gold = s.gold ?? 12;
    G.campaign.stars = s.stars || {}; G.campaign.owned = s.owned || {};
    G.campaign.endless = !!s.endless; G.campaign.won = !!s.won;
    G.player.tools = s.tools || {}; G.player.slots = s.slots || 6;
    G.player.maxHp = s.maxHp || 100; G.player.hp = G.player.maxHp;
    return true;
  } catch { return false; }
}
export function jumpToDay(G, day) {
  G.campaign.day = Math.max(1, Math.min(14, day));
  G.dayCounters = freshDayCounters();
  G.stats.damageThisNight = 0;
  G.clock.isNight = false; G.clock.phaseT = 10; G.clock.darkness = 0;
  G.wolves = [];
  logEvent(G, 'campaign', `Day ${G.campaign.day} began: ${currentObjective(G).text}`);
}
