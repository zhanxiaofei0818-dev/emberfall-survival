// events.js — rolling event log, death diagnosis and the replay timeline.
export function createEventLog() {
  return { entries: [], damageBy: {}, lastDamageSource: 'wolves' };
}
export function logEvent(G, kind, text) {
  G.events.entries.push({ t: G.clock.total, day: G.campaign.day, night: G.clock.isNight, kind, text });
  if (G.events.entries.length > 220) G.events.entries.splice(0, G.events.entries.length - 220);
}
export function recordDamage(G, source, amount) {
  G.events.damageBy[source] = (G.events.damageBy[source] || 0) + amount;
  G.events.lastDamageSource = source;
}
const CAUSE_NAMES = {
  wolves: 'Mauled by wolves', hunger: 'Starved', thirst: 'Dehydrated',
  cold: 'Froze in the emberfall', spikes: 'Fell on your own spikes',
};
const TIPS = {
  wolves: 'Tip: spike traps and stone walls slow the pack — fight beside your fire, not in the open.',
  hunger: 'Tip: cook meat and berries at a campfire — a cooked meal restores far more hunger.',
  thirst: 'Tip: drink at the pond before dusk; thirst drains fastest of all four needs.',
  cold: 'Tip: warmth falls away from fire at night — carry a torch and keep a campfire burning.',
  spikes: 'Tip: your own spike traps wound you too — leave a gap in the trap line.',
};
export function buildDiagnosis(G) {
  const total = Object.values(G.events.damageBy).reduce((a, b) => a + b, 0) || 1;
  const shares = Object.entries(G.events.damageBy)
    .map(([source, amount]) => ({ source, name: CAUSE_NAMES[source] || source, pct: Math.round(100 * amount / total) }))
    .sort((a, b) => b.pct - a.pct).slice(0, 3);
  const cause = G.player.hp <= 0
    ? (G.player.hunger <= 0 ? 'hunger' : G.player.thirst <= 0 ? 'thirst' : G.player.warmth <= 0 ? 'cold' : G.events.lastDamageSource)
    : G.events.lastDamageSource;
  const replay = G.events.entries.slice(-7).map(e => ({
    when: `Day ${e.day} ${e.night ? 'night' : 'day'} · ${Math.floor(e.t / 60)}:${String(Math.floor(e.t % 60)).padStart(2, '0')}`,
    text: e.text,
  }));
  return { cause, causeName: CAUSE_NAMES[cause] || 'The emberfall claimed you', shares, tip: TIPS[cause] || TIPS.wolves, replay };
}
