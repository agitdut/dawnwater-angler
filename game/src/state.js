// Dawnwater Angler simulation: casting, reading a bite, the fight on the
// line, the creel, the shop, and the clock that turns spots and species.
import { SPECIES, SPOTS, GEAR, BAIT_PRICE, DAY_START, DAY_END, phaseAt } from './species.js';
import { sfx } from './audio.js';

export function createGame() {
  return {
    phase: 'ready',          // ready | casting | waiting | bite | fight | caught | dayend
    panel: null,             // null | 'log' | 'shop' | 'help'
    spot: 0,
    hour: DAY_START,
    day: 1,
    coins: 25,
    bait: 3,
    gear: { rod: 0, line: 0, lure: 0 },
    creel: [],               // today's unsold catches {species, kg, coins}
    log: {},                 // species id -> {count, best}
    totalCaught: 0,
    totalEarned: 0,
    message: 'Hold SPACE or the mouse to charge your cast.',
    messageT: 0,
    charge: 0, charging: false, chargeDir: 1,
    bobber: null,            // {x, y, vx, vy, depth, dip}
    fish: null,              // the fish considering / on the hook
    waitT: 0, nibblesLeft: 0, nibbleT: 0, biteT: 0, shadowX: 0, shadowDir: 1,
    fight: null,             // {dist, tension, stamina, surgeT, surge, dangerT, slackT, jumpT}
    lastCatch: null,
    particles: [],
    ripples: [],
    rng: Math.random,
  };
}

export function spotOf(G) { return SPOTS[G.spot]; }
export function phaseOf(G) { return phaseAt(G.hour); }
export function creelValue(G) { return G.creel.reduce((sum, c) => sum + c.coins, 0); }

function say(G, text) { G.message = text; G.messageT = 0; }

function advanceClock(G, hours) {
  G.hour += hours;
  if (G.hour >= DAY_END && G.phase !== 'dayend') {
    G.phase = 'dayend';
    G.panel = null;
    say(G, 'The light is gone. Time to tally the day.');
  }
}

// Weighted species pick for this spot, hour, depth and lure. Depth match is
// the quiet skill: fish ignore a bait floating far from where they feed.
export function pickSpecies(G) {
  const spot = spotOf(G).id;
  const phase = phaseOf(G).id;
  const depth = G.bobber ? G.bobber.depth : 0.4;
  const rareBoost = GEAR.lure[G.gear.lure].rare;
  let total = 0;
  const weights = SPECIES.map((sp) => {
    const base = (sp.spots[spot] || 0) * (sp.times[phase] || 0);
    if (!base) return 0;
    const depthFit = Math.max(0.04, 1 - Math.abs(sp.depth - depth) * 1.9);
    const rare = sp.rarity >= 4 ? rareBoost : sp.rarity === 3 ? Math.sqrt(rareBoost) : 1;
    const w = base * depthFit * rare;
    total += w;
    return w;
  });
  let roll = G.rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[1];
}

function rollWeight(G, sp) {
  // Skewed toward the small end; a fish near the top of its range is news.
  const t = Math.pow(G.rng(), 1.7);
  return sp.kg[0] + (sp.kg[1] - sp.kg[0]) * t;
}

export function startCharge(G) {
  if (G.phase !== 'ready' || G.panel) return;
  G.charging = true;
  G.charge = 0;
  G.chargeDir = 1;
}

export function releaseCast(G) {
  if (!G.charging) return;
  G.charging = false;
  const rod = GEAR.rod[G.gear.rod];
  const power = G.charge / 100;
  const targetX = 300 + power * rod.cast;
  G.bobber = {
    x: 316, y: spotOf(G).waterY - 128,
    vx: (targetX - 316) / 0.85, vy: -235 - power * 130,
    depth: 0.35, dip: 0, landed: false,
  };
  G.phase = 'casting';
  G.fish = null;
  sfx.cast();
  say(G, 'Cast away…');
  advanceClock(G, 0.06);
}

function landBobber(G) {
  const b = G.bobber;
  b.landed = true;
  b.y = spotOf(G).waterY;
  G.phase = 'waiting';
  const baitBonus = G.bait > 0 ? 0.65 : 1;
  G.waitT = (2.2 + G.rng() * 4.5) * baitBonus;
  G.nibblesLeft = 1 + Math.floor(G.rng() * 3);
  G.nibbleT = 0;
  G.shadowX = b.x + 190;
  G.shadowDir = -1;
  splash(G, b.x, b.y, 14);
  rippleAt(G, b.x, b.y);
  sfx.plop();
  say(G, 'W / S sets the depth. Watch the bobber, not the clock.');
}

export function adjustDepth(G, delta) {
  if (G.phase !== 'waiting' || !G.bobber) return;
  G.bobber.depth = Math.min(1, Math.max(0, G.bobber.depth + delta));
}

export function switchSpot(G, index) {
  if (G.panel || index === G.spot) return;
  if (G.phase !== 'ready') { say(G, 'Reel in first, then move spots.'); return; }
  G.spot = index;
  sfx.page();
  say(G, spotOf(G).name + ' — ' + spotOf(G).blurb);
  advanceClock(G, 0.33);
}

// The one button does everything: charge, cast, set the hook, reel.
export function pressAction(G) {
  if (G.panel) return;
  if (G.phase === 'ready') startCharge(G);
  else if (G.phase === 'waiting') {
    // Striking at a nibble spooks the fish; that is the read the game tests.
    G.waitT += 3.5 + G.rng() * 2;
    G.nibblesLeft = 1 + Math.floor(G.rng() * 2);
    G.shadowX = G.bobber.x + 230;
    splash(G, G.bobber.x, spotOf(G).waterY, 8);
    say(G, 'Too eager — that was only a nibble. The fish spooked.');
    sfx.escape();
  } else if (G.phase === 'bite') {
    hookFish(G);
  } else if (G.phase === 'caught') {
    G.phase = 'ready';
    G.lastCatch = null;
    say(G, 'Hold SPACE or the mouse to charge your cast.');
  } else if (G.phase === 'dayend') {
    nextDay(G);
  }
}

export function releaseAction(G) {
  if (G.phase === 'ready') releaseCast(G);
}

function hookFish(G) {
  const sp = G.fish;
  const kg = rollWeight(G, sp);
  G.fight = {
    species: sp, kg,
    dist: Math.max(150, G.bobber.x - 210),
    tension: 45, stamina: 55 + sp.fight * 55 + kg * 4,
    surgeT: 1.6 + G.rng() * 1.6, surge: 0, dangerT: 0, slackT: 0,
    jumpT: 0, fishX: G.bobber.x, fishY: spotOf(G).waterY + 26, dir: -1,
  };
  G.phase = 'fight';
  splash(G, G.bobber.x, spotOf(G).waterY, 26);
  sfx.hook();
  sfx.splash();
  say(G, 'Hooked! Hold to reel, ease off when it surges. Keep tension in the green.');
  advanceClock(G, 0.05);
}

function landFish(G) {
  const { species: sp, kg } = G.fight;
  const sizeT = (kg - sp.kg[0]) / (sp.kg[1] - sp.kg[0]);
  const coins = Math.max(1, Math.round(sp.coins * (0.55 + sizeT * 1.5)));
  const entry = { species: sp, kg, coins };
  G.creel.push(entry);
  G.lastCatch = entry;
  G.totalCaught++;
  const rec = G.log[sp.id] || { count: 0, best: 0 };
  rec.count++;
  rec.best = Math.max(rec.best, kg);
  G.log[sp.id] = rec;
  if (G.bait > 0) G.bait--;
  G.fight = null;
  G.bobber = null;
  G.phase = 'caught';
  splash(G, 300, spotOf(G).waterY, 30);
  sfx.catchFish(sp.rarity);
  say(G, sp.name + ' in the creel — ' + kg.toFixed(2) + ' kg, worth ' + coins + ' coins.');
  advanceClock(G, 0.12);
}

function loseFish(G, reason) {
  G.fight = null;
  G.bobber = null;
  G.fish = null;
  G.phase = 'ready';
  say(G, reason);
}

function nextDay(G) {
  G.day++;
  G.hour = DAY_START;
  G.phase = 'ready';
  G.bobber = null;
  G.fight = null;
  say(G, 'Day ' + G.day + ' on Dawnwater. The lake is glassy and waiting.');
}

export function sellCreel(G) {
  const value = creelValue(G);
  if (!value) { sfx.denied(); return; }
  G.coins += value;
  G.totalEarned += value;
  G.creel = [];
  sfx.coin();
  say(G, 'Sold the creel for ' + value + ' coins.');
}

export function buyGear(G, kind) {
  const tier = G.gear[kind];
  const next = GEAR[kind][tier + 1];
  if (!next) { sfx.denied(); return; }
  if (G.coins < next.price) { sfx.denied(); say(G, 'Not enough coins for the ' + next.name + ' yet.'); return; }
  G.coins -= next.price;
  G.gear[kind]++;
  sfx.buy();
  say(G, next.name + ' equipped. ' + next.note);
}

export function buyBait(G) {
  if (G.coins < BAIT_PRICE) { sfx.denied(); return; }
  G.coins -= BAIT_PRICE;
  G.bait += 5;
  sfx.buy();
  say(G, 'Five fat worms in the tin. Bites come quicker now.');
}

export function splash(G, x, y, count) {
  for (let i = 0; i < count; i++) {
    G.particles.push({
      x, y,
      vx: (G.rng() - 0.5) * 190,
      vy: -60 - G.rng() * 190,
      life: 0.55 + G.rng() * 0.4, t: 0,
      r: 1.6 + G.rng() * 2.6,
    });
  }
}

export function rippleAt(G, x, y) {
  G.ripples.push({ x, y, r: 6, alpha: 0.75 });
}

export function update(G, dt, input) {
  G.messageT += dt;
  for (const p of G.particles) {
    p.t += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 620 * dt;
  }
  G.particles = G.particles.filter((p) => p.t < p.life);
  for (const r of G.ripples) { r.r += 46 * dt; r.alpha -= dt * 0.85; }
  G.ripples = G.ripples.filter((r) => r.alpha > 0);
  if (G.panel) return;

  if (G.charging) {
    G.charge += G.chargeDir * dt * 115;
    if (G.charge >= 100) { G.charge = 100; G.chargeDir = -1; }
    if (G.charge <= 0) { G.charge = 0; G.chargeDir = 1; }
  }

  const waterY = spotOf(G).waterY;
  if (G.phase === 'casting' && G.bobber) {
    const b = G.bobber;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.vy += 560 * dt;
    if (b.y >= waterY && b.vy > 0) landBobber(G);
  } else if (G.phase === 'waiting' && G.bobber) {
    const b = G.bobber;
    b.dip = Math.max(0, b.dip - dt * 26);
    // The shadow cruises in as the wait runs down.
    const approach = Math.min(1, Math.max(0, 1 - G.waitT / 5));
    const targetX = b.x + 46 * (1 - approach);
    G.shadowX += (targetX - G.shadowX) * Math.min(1, dt * 1.4);
    G.waitT -= dt;
    if (G.waitT <= 0) {
      if (G.nibblesLeft > 0) {
        // A nibble: small dip, soft tick, ring on the water. Not the bite.
        G.nibblesLeft--;
        G.waitT = 0.9 + G.rng() * 1.7;
        b.dip = 5;
        rippleAt(G, b.x, waterY + 3);
        sfx.nibble();
        if (G.nibblesLeft === 0) say(G, 'Something is tasting it… wait for the plunge.');
      } else {
        G.fish = pickSpecies(G);
        G.phase = 'bite';
        G.biteT = GEAR.lure[G.gear.lure].window;
        b.dip = 15;
        splash(G, b.x, waterY, 18);
        rippleAt(G, b.x, waterY + 3);
        sfx.bite();
        say(G, 'BITE! Strike now!');
      }
    }
  } else if (G.phase === 'bite') {
    G.biteT -= dt;
    if (G.bobber) G.bobber.dip = 13 + Math.sin(G.biteT * 40) * 3;
    if (G.biteT <= 0) {
      G.fish = null;
      G.bobber = null;
      G.phase = 'ready';
      say(G, 'It spat the hook. A beat sooner next time.');
      sfx.escape();
      advanceClock(G, 0.08);
    }
  } else if (G.phase === 'fight' && G.fight) {
    updateFight(G, dt, input);
  }
}

function updateFight(G, dt, input) {
  const f = G.fight;
  const waterY = spotOf(G).waterY;
  const snapAt = GEAR.line[G.gear.line].snap;

  // The fish surges in bursts; reeling through a surge is how lines snap.
  f.surgeT -= dt;
  if (f.surgeT <= 0) {
    f.surge = f.stamina > 12 ? 0.7 + G.rng() * 0.9 : 0;
    f.surgeT = 1.5 + G.rng() * 1.8;
    if (f.surge > 0) {
      splash(G, f.fishX, waterY, 16);
      sfx.splash();
      if (G.rng() < 0.45) f.jumpT = 0.62; // it breaks the surface
    }
  }
  if (f.surge > 0) f.surge -= dt;
  if (f.jumpT > 0) f.jumpT -= dt;

  const reeling = input.held;
  const surgePower = f.surge > 0 ? f.species.fight * 26 : 0;
  if (reeling) {
    f.tension += (30 + surgePower) * dt;
    f.dist -= (58 - f.species.fight * 9) * dt * (f.surge > 0 ? 0.25 : 1);
    f.stamina -= 7.5 * dt;
    if (Math.random() < dt * 9) sfx.reel();
  } else {
    f.tension -= 34 * dt;
    f.dist += (f.surge > 0 ? 34 * f.species.fight : 5) * dt;
    f.stamina -= 1.6 * dt;
  }
  f.tension = Math.min(100, Math.max(0, f.tension));
  f.dist = Math.max(0, f.dist);
  if (f.tension > 78) sfx.strain();

  // Danger is sustained, not instant: a moment in the red is survivable.
  if (f.tension >= snapAt) f.dangerT += dt; else f.dangerT = Math.max(0, f.dangerT - dt * 2);
  if (f.tension <= 7) f.slackT += dt; else f.slackT = Math.max(0, f.slackT - dt * 2);
  if (f.dangerT > 0.75) {
    sfx.snap();
    loseFish(G, 'SNAP. The line parted — ease off during a surge, or buy stronger line.');
    advanceClock(G, 0.1);
    return;
  }
  if (f.slackT > 1.1) {
    sfx.escape();
    loseFish(G, 'Slack line, gone fish. Keep some bend in the rod.');
    advanceClock(G, 0.1);
    return;
  }
  if (f.dist <= 8 || (f.stamina <= 0 && f.dist < 120)) {
    landFish(G);
    return;
  }

  // Where the fish shows itself: near the surface, thrashing toward shore.
  f.fishX = 235 + f.dist;
  const jumpArc = f.jumpT > 0 ? Math.sin((0.62 - f.jumpT) / 0.62 * Math.PI) * 74 : 0;
  f.fishY = waterY + 24 - jumpArc + Math.sin(performance.now() / 130) * 4;
  f.dir = f.surge > 0 ? 1 : -1;
  if (Math.random() < dt * 6) rippleAt(G, f.fishX, waterY + 4);
}
