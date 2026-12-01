// daynight.js — the day/night clock, darkness, emberfall weather and dawn settlement hooks.
import { DAY_LEN, NIGHT_LEN } from './config.js';
import { logEvent } from './events.js';

export function createClock() {
  return { total: 0, phaseT: 20, isNight: false, darkness: 0, weather: [], fog: 0, fogT: 40 };
}
export function tickClock(G, dt) {
  const c = G.clock;
  c.total += dt; c.phaseT += dt;
  if (!c.isNight && c.phaseT >= DAY_LEN) {
    c.isNight = true; c.phaseT = 0;
    logEvent(G, 'night', `Night ${G.campaign.day} fell — wolves are coming`);
    G.onNightfall();
  } else if (c.isNight && c.phaseT >= NIGHT_LEN) {
    c.isNight = false; c.phaseT = 0;
    G.onDawn();
  }
  const target = c.isNight ? 1 : 0;
  c.darkness += (target - c.darkness) * Math.min(1, dt * 0.8);
  // Emberfall weather: drifting ash and embers, with occasional fog banks.
  if (c.weather.length < 90 && G.rng() < 0.5) {
    c.weather.push({ x: G.cam.x + G.rng() * 1400 - 100, y: G.cam.y - 30, vx: -18 - G.rng() * 30, vy: 26 + G.rng() * 40, s: 1 + G.rng() * 2.4, hot: G.rng() < 0.3 });
  }
  for (const w of c.weather) { w.x += w.vx * dt; w.y += w.vy * dt; }
  c.weather = c.weather.filter(w => w.y < G.cam.y + 900);
  c.fogT -= dt;
  if (c.fogT <= 0) { c.fogT = 50 + G.rng() * 60; c.fogTarget = c.fogTarget > 0.3 ? 0 : 0.55; }
  c.fog += ((c.fogTarget || 0) - c.fog) * Math.min(1, dt * 0.3);
}
export function clockLabel(G) {
  const c = G.clock;
  if (!c.isNight) {
    const left = Math.max(0, DAY_LEN - c.phaseT);
    return { phase: `Day ${G.campaign.day}`, detail: `Dusk in ${Math.ceil(left)}s`, frac: c.phaseT / DAY_LEN };
  }
  const left = Math.max(0, NIGHT_LEN - c.phaseT);
  return { phase: `Night ${G.campaign.day}`, detail: `Dawn in ${Math.ceil(left)}s`, frac: c.phaseT / NIGHT_LEN };
}
export function skipClockToDawn(G) {
  if (G.clock.isNight) { G.clock.phaseT = NIGHT_LEN; }
  else { G.clock.phaseT = DAY_LEN; G.clock.isNight = false; }
}
