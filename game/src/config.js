// config.js — every balance number, the 14 day objectives and the shop catalogue for EMBERFALL.
export const WORLD = { w: 2400, h: 2400, tile: 48 };
export const DAY_LEN = 150;      // seconds of daylight
export const NIGHT_LEN = 110;    // seconds of night
export const PLAYER_SPEED = 215;
export const HARVEST_RANGE = 62;
export const ATTACK_RANGE = 74;

export const NODE_DEFS = {
  tree:  { hp: 3, yieldItem: 'wood',  yieldN: 2, label: 'Pine Tree',   verb: 'Chop' },
  rock:  { hp: 3, yieldItem: 'stone', yieldN: 2, label: 'Stone Rock',  verb: 'Mine' },
  bush:  { hp: 2, yieldItem: 'berry', yieldN: 3, label: 'Berry Bush',  verb: 'Pick' },
  ember: { hp: 1, yieldItem: 'gold',  yieldN: 2, label: 'Ember Cache', verb: 'Take' },
};

export const ITEM_LABELS = {
  wood: 'Wood', stone: 'Stone', berry: 'Berries', meat: 'Raw Meat',
  cooked: 'Cooked Meal', torch: 'Torch', axe: 'Stone Axe', spear: 'Spear',
  pack: 'Backpack', gold: 'Gold',
};

// Nine craftables: five builds placed in the world, four tools carried.
export const CRAFTS = [
  { id: 'campfire',  name: 'Campfire',   kind: 'build', cost: { wood: 4, stone: 2 }, desc: 'Light, warmth, cook meals' },
  { id: 'woodwall',  name: 'Wood Wall',  kind: 'build', cost: { wood: 3 },           desc: 'Blocks wolves. 60 HP' },
  { id: 'stonewall', name: 'Stone Wall', kind: 'build', cost: { stone: 4 },          desc: 'Tough barrier. 140 HP' },
  { id: 'spike',     name: 'Spike Trap', kind: 'build', cost: { wood: 2, stone: 2 }, desc: 'Wounds wolves that cross' },
  { id: 'bedroll',   name: 'Bedroll',    kind: 'build', cost: { wood: 3, berry: 2 }, desc: 'Sleep to dawn, heal 25' },
  { id: 'torch',     name: 'Torch',      kind: 'tool',  cost: { wood: 2 },           desc: 'Carried light at night' },
  { id: 'axe',       name: 'Stone Axe',  kind: 'tool',  cost: { wood: 3, stone: 2 }, desc: 'Harvest twice as fast' },
  { id: 'spear',     name: 'Spear',      kind: 'tool',  cost: { wood: 4, stone: 3 }, desc: 'Heavy wolf damage' },
  { id: 'pack',      name: 'Backpack',   kind: 'tool',  cost: { wood: 5, berry: 3 }, desc: '+4 hotbar slots' },
];

export const SHOP_ITEMS = [
  { id: 'shop-axe',   name: 'Stone Axe',        price: 30, desc: 'Harvest twice as fast',        gives: 'axe' },
  { id: 'shop-spear', name: 'Spear',            price: 45, desc: 'Heavy wolf damage',            gives: 'spear' },
  { id: 'shop-lamp',  name: 'Bright Lantern',   price: 25, desc: 'Wider light at night',         gives: 'lantern' },
  { id: 'shop-walls', name: 'Reinforced Walls', price: 40, desc: 'Walls gain +80 HP',            gives: 'reinforced' },
  { id: 'shop-pack',  name: 'Bigger Pack',      price: 35, desc: '+4 hotbar slots',              gives: 'pack' },
  { id: 'shop-coat',  name: 'Warm Coat',        price: 30, desc: 'Cold drains half as fast',     gives: 'coat' },
  { id: 'shop-trap',  name: 'Trap Kit',         price: 25, desc: 'Spikes deal double damage',    gives: 'trapkit' },
  { id: 'shop-heart', name: 'Heart Charm',      price: 50, desc: '+30 max health, heal 30',      gives: 'heart' },
];

// One named objective per campaign day; `type` is checked against day counters.
export const DAY_OBJECTIVES = [
  { day: 1,  text: 'Gather 8 Wood',                    type: 'wood',   need: 8,  reward: 10 },
  { day: 2,  text: 'Build a Campfire',                 type: 'fire',   need: 1,  reward: 12 },
  { day: 3,  text: 'Raise a Stone Wall before night',  type: 'stonewall', need: 1, reward: 15 },
  { day: 4,  text: 'Hold the fire — kill 2 wolves',    type: 'kills',  need: 2,  reward: 18 },
  { day: 5,  text: 'Stock 4 Cooked Meals',             type: 'cooked', need: 4,  reward: 18 },
  { day: 6,  text: 'Gather 12 Stone',                  type: 'stone',  need: 12, reward: 20 },
  { day: 7,  text: 'Blood Moon: kill 4 wolves',        type: 'kills',  need: 4,  reward: 30 },
  { day: 8,  text: 'Set 3 Spike Traps',                type: 'spike',  need: 3,  reward: 22 },
  { day: 9,  text: 'Gather 15 Wood',                   type: 'wood',   need: 15, reward: 24 },
  { day: 10, text: 'Hold the line — kill 5 wolves',    type: 'kills',  need: 5,  reward: 32 },
  { day: 11, text: 'Stock 6 Cooked Meals',             type: 'cooked', need: 6,  reward: 28 },
  { day: 12, text: 'Raise 2 Stone Walls',              type: 'stonewall', need: 2, reward: 30 },
  { day: 13, text: 'Gather 20 Stone',                  type: 'stone',  need: 20, reward: 34 },
  { day: 14, text: 'Last Night: kill 6 wolves',        type: 'kills',  need: 6,  reward: 50 },
];

export const WOLF = { hp: 34, speed: 118, lungeSpeed: 260, damage: 9, wallDamage: 7 };
export const DRAIN = { hunger: 100 / 260, thirst: 100 / 200, cold: 100 / 150, starveHp: 1.6 };
export const SAVE_KEY = 'emberfall-save-v1';
