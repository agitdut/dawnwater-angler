// Staged scenes for the entry screenshots (?shot=cover|fight|log|shop).
// Each one is the real game in a real state a player reaches: a catch held
// up at dawn, a salmon surging on the line, the log, and the tackle shop.
import { SPECIES } from './species.js';

function byId(id) { return SPECIES.find((sp) => sp.id === id); }

function seedHistory(G) {
  G.coins = 148;
  G.bait = 6;
  G.gear = { rod: 1, line: 1, lure: 1 };
  G.totalCaught = 23;
  G.totalEarned = 412;
  G.log = {
    minnow: { count: 4, best: 0.24 },
    perch: { count: 6, best: 1.18 },
    bass: { count: 4, best: 2.61 },
    trout: { count: 3, best: 2.05 },
    pike: { count: 2, best: 4.72 },
    catfish: { count: 2, best: 6.35 },
    salmon: { count: 1, best: 5.44 },
    koi: { count: 1, best: 3.08 },
  };
  G.creel = [
    { species: byId('perch'), kg: 1.02, coins: 14 },
    { species: byId('bass'), kg: 2.2, coins: 31 },
    { species: byId('trout'), kg: 1.74, coins: 38 },
    { species: byId('pike'), kg: 4.1, coins: 71 },
    { species: byId('perch'), kg: 0.86, coins: 11 },
    { species: byId('catfish'), kg: 5.2, coins: 84 },
    { species: byId('bass'), kg: 1.65, coins: 24 },
  ];
}

export function stageShot(G, name) {
  seedHistory(G);
  if (name === 'cover') {
    G.spot = 0;
    G.hour = 6.4;
    G.phase = 'caught';
    G.lastCatch = { species: byId('trout'), kg: 2.31, coins: 52 };
    G.creel.push(G.lastCatch);
    G.message = 'Copper Trout in the creel — 2.31 kg, worth 52 coins. Creel: 8 fish.';
  } else if (name === 'fight') {
    G.spot = 1;
    G.hour = 17.6;
    G.phase = 'fight';
    G.fight = {
      species: byId('salmon'), kg: 5.44, dist: 330, tension: 82,
      stamina: 74, surgeT: 9, surge: 0.8, dangerT: 0, slackT: 0,
      jumpT: 0.34, fishX: 565, fishY: 268, dir: 1,
    };
    G.message = 'A Mist Salmon surges — ease off, let it run, then reel it back.';
  } else if (name === 'log') {
    G.spot = 2;
    G.hour = 19.4;
    G.phase = 'ready';
    G.panel = 'log';
    G.message = 'Eight species logged. The eel and the gilded one still owe you a meeting.';
  } else if (name === 'shop') {
    G.spot = 0;
    G.hour = 10.2;
    G.phase = 'ready';
    G.panel = 'shop';
    G.message = 'Sell the creel, then let better gear change what the lake offers.';
  }
  return name === 'cover' || name === 'fight' || name === 'log' || name === 'shop';
}
