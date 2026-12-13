// Dawnwater's interface: the heads-up strip, the catch card, the species
// log, the tackle shop, and the day-end tally. Drawn on the canvas so the
// whole game is one surface.
import { SPECIES, GEAR, BAIT_PRICE, formatClock } from './species.js';
import { spotOf, phaseOf, creelValue } from './state.js';
import { drawFish, W, H } from './art.js';

const INK = '#f7f3e8';
const DIM = 'rgba(247,243,232,0.72)';
const PANEL = 'rgba(16,30,44,0.88)';
const GOLD = '#ffd166';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function pill(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(12,26,40,0.62)';
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function drawHUD(ctx, G) {
  ctx.textBaseline = 'middle';
  // Spot + clock, top left.
  pill(ctx, 16, 14, 300, 40);
  ctx.fillStyle = GOLD;
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(spotOf(G).name, 34, 35);
  ctx.fillStyle = INK;
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText(phaseOf(G).name + '  ' + formatClock(G.hour) + '  ·  Day ' + G.day, 172, 35);

  // Coins + creel, top right: the day's worth, always counted.
  pill(ctx, W - 356, 14, 340, 40);
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(W - 330, 34, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5d10';
  ctx.font = '800 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('c', W - 330, 35);
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillText(String(G.coins), W - 314, 35);
  ctx.fillStyle = DIM;
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText('Creel ' + G.creel.length + ' fish · ' + creelValue(G) + 'c', W - 252, 35);
  ctx.fillText('Bait ' + G.bait, W - 92, 35);

  // Gear line under the spot pill.
  pill(ctx, 16, 62, 300, 26);
  ctx.fillStyle = DIM;
  ctx.font = '600 12.5px system-ui, sans-serif';
  ctx.fillText(
    GEAR.rod[G.gear.rod].name + '  ·  ' + GEAR.line[G.gear.line].name + '  ·  ' + GEAR.lure[G.gear.lure].name,
    30, 76);

  // Message bar along the bottom.
  pill(ctx, 16, H - 48, W - 32, 34);
  ctx.fillStyle = INK;
  ctx.font = '600 15.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(G.message, W / 2, H - 30);
  ctx.textAlign = 'left';

  // Key hints, quiet, under the coins pill.
  ctx.fillStyle = 'rgba(247,243,232,0.66)';
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('1/2/3 spot · W/S depth · L log · B shop · H help · M sound', W - 20, 76);
  ctx.textAlign = 'left';
}

export function drawChargeBar(ctx, G) {
  const x = 148, y = 118, w = 230, h = 16;
  ctx.fillStyle = 'rgba(12,26,40,0.66)';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7fd08a');
  grad.addColorStop(0.65, '#ffd166');
  grad.addColorStop(1, '#ef6351');
  ctx.fillStyle = grad;
  roundRect(ctx, x + 2, y + 2, (w - 4) * G.charge / 100, h - 4, 6);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CAST POWER', x + 2, y - 12);
  // Landing marker on the water where this power would put the bobber.
  const rod = GEAR.rod[G.gear.rod];
  const landX = 300 + (G.charge / 100) * rod.cast;
  const waterY = spotOf(G).waterY;
  ctx.strokeStyle = 'rgba(255,209,102,0.9)';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.ellipse(landX, waterY + 6, 26, 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
}

export function drawDepthGauge(ctx, G) {
  const spot = spotOf(G);
  const x = W - 54, y = spot.waterY - 6, h = 150;
  ctx.fillStyle = 'rgba(12,26,40,0.6)';
  roundRect(ctx, x, y, 34, h, 9);
  ctx.fill();
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, '#7fd4e8');
  grad.addColorStop(1, '#123a5c');
  ctx.fillStyle = grad;
  roundRect(ctx, x + 4, y + 4, 26, h - 8, 6);
  ctx.fill();
  const depth = G.bobber ? G.bobber.depth : 0.35;
  const markerY = y + 8 + depth * (h - 16);
  ctx.fillStyle = '#d93b2f';
  ctx.beginPath(); ctx.arc(x + 17, markerY, 7, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#f4f1e8';
  ctx.beginPath(); ctx.arc(x + 17, markerY, 7, 0, Math.PI); ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = '700 11.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText((depth * spot.maxDepthM).toFixed(1) + 'm', x + 17, y + h + 14);
  ctx.fillText('DEPTH', x + 17, y - 12);
  ctx.textAlign = 'left';
}

export function drawTensionBar(ctx, G) {
  const f = G.fight;
  if (!f) return;
  const x = W / 2 - 150, y = 108, w = 380, h = 20;
  const snapAt = GEAR.line[G.gear.line].snap;
  ctx.fillStyle = 'rgba(12,26,40,0.72)';
  roundRect(ctx, x - 8, y - 30, w + 16, h + 44, 12);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const label = f.surge > 0 ? 'IT SURGES — EASE OFF!' : 'LINE TENSION — HOLD TO REEL';
  ctx.fillStyle = f.surge > 0 ? '#ff9d8a' : INK;
  ctx.fillText(label, W / 2, y - 15);
  // Zones: slack (blue), green (safe), danger (red past the snap point).
  const zones = [[0, 22, '#5b8dd9'], [22, 76, '#57b26a'], [76, snapAt, '#e8b93d'], [snapAt, 100, '#e04b3a']];
  for (const [from, to, color] of zones) {
    ctx.fillStyle = color;
    ctx.fillRect(x + w * from / 100, y, w * (to - from) / 100, h);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.strokeRect(x, y, w, h);
  const needleX = x + w * f.tension / 100;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(needleX, y - 5);
  ctx.lineTo(needleX - 7, y - 15);
  ctx.lineTo(needleX + 7, y - 15);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(needleX - 1.6, y, 3.2, h);
  // Stamina pips under the bar.
  ctx.fillStyle = DIM;
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.fillText('Fish stamina', x + 44, y + h + 13);
  const stamT = Math.max(0, Math.min(1, f.stamina / 130));
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, x + 96, y + h + 7, 180, 9, 4);
  ctx.fill();
  ctx.fillStyle = '#f2a65a';
  roundRect(ctx, x + 96, y + h + 7, 180 * stamT, 9, 4);
  ctx.fill();
  ctx.textAlign = 'left';
}

export function drawCatchCard(ctx, G, t) {
  const c = G.lastCatch;
  if (!c) return;
  const w = 400, h = 188, x = W / 2 - w / 2 + 118, y = 104;
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = c.species.rarity >= 4 ? GOLD : 'rgba(255,255,255,0.3)';
  ctx.lineWidth = c.species.rarity >= 4 ? 3 : 1.5;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = '800 14px system-ui, sans-serif';
  const cx = x + w / 2;
  ctx.fillText('★'.repeat(c.species.rarity) + '  CAUGHT  ' + '★'.repeat(c.species.rarity), cx, y + 28);
  drawFish(ctx, c.species, cx, y + 80, 200, 1, t * 6, 1);
  ctx.fillStyle = INK;
  ctx.font = '700 27px Georgia, serif';
  ctx.fillText(c.species.name, cx, y + 134);
  ctx.font = '600 15.5px system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText(c.kg.toFixed(2) + ' kg   ·   worth ' + c.coins + ' coins   ·   creel ' +
    G.creel.length + ' fish (' + creelValue(G) + 'c)', cx, y + 160);
  ctx.textAlign = 'left';
}

function panelShell(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(6,14,24,0.55)';
  ctx.fillRect(0, 0, W, H);
  const w = 680, h = 420, x = W / 2 - w / 2, y = 62;
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, y, w, h, 20);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.45)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = '700 29px Georgia, serif';
  ctx.fillText(title, W / 2, y + 42);
  ctx.fillStyle = DIM;
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText(subtitle, W / 2, y + 68);
  ctx.textAlign = 'left';
  return { x, y, w, h };
}

export function drawLog(ctx, G) {
  const { x, y, w } = panelShell(ctx, 'The Angler’s Log',
    'Every species in Dawnwater, and what your days here were worth.');
  const colX = [x + 44, x + 300, x + 420, x + 520];
  ctx.fillStyle = DIM;
  ctx.font = '800 12.5px system-ui, sans-serif';
  ctx.fillText('SPECIES', colX[0], y + 98);
  ctx.fillText('RARITY', colX[1], y + 98);
  ctx.fillText('CAUGHT', colX[2], y + 98);
  ctx.fillText('BEST', colX[3], y + 98);
  SPECIES.forEach((sp, i) => {
    const rowY = y + 122 + i * 27;
    const rec = G.log[sp.id];
    if (i % 2 === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      roundRect(ctx, x + 28, rowY - 12, w - 56, 24, 7);
      ctx.fill();
    }
    drawFish(ctx, sp, x + 68, rowY, 48, 1, i * 1.3, rec ? 1 : 0.28);
    ctx.font = '700 15.5px Georgia, serif';
    ctx.fillStyle = rec ? INK : 'rgba(247,243,232,0.42)';
    ctx.fillText(rec ? sp.name : '· · · undiscovered · · ·', colX[0] + 62, rowY);
    ctx.fillStyle = GOLD;
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillText('★'.repeat(sp.rarity), colX[1], rowY);
    ctx.fillStyle = INK;
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillText(rec ? String(rec.count) : '—', colX[2], rowY);
    ctx.fillText(rec ? rec.best.toFixed(2) + ' kg' : '—', colX[3], rowY);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillText('Lifetime: ' + G.totalCaught + ' fish · ' + G.totalEarned + ' coins earned · creel today ' +
    G.creel.length + ' fish worth ' + creelValue(G) + 'c', W / 2, y + 122 + SPECIES.length * 27 + 12);
  ctx.fillStyle = DIM;
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText('Press L or Esc to return to the water.', W / 2, y + 122 + SPECIES.length * 27 + 36);
  ctx.textAlign = 'left';
}

// Shop rows are also click targets; main.js asks for these rectangles.
export function shopRows(G) {
  const x = W / 2 - 340, y = 62;
  const rows = [];
  let rowY = y + 108;
  for (const kind of ['rod', 'line', 'lure']) {
    rows.push({ kind, x: x + 36, y: rowY - 16, w: 608, h: 52 });
    rowY += 62;
  }
  rows.push({ kind: 'bait', x: x + 36, y: rowY - 16, w: 608, h: 52 });
  rowY += 62;
  rows.push({ kind: 'sell', x: x + 36, y: rowY - 16, w: 608, h: 52 });
  return rows;
}

export function drawShop(ctx, G) {
  const { x, y } = panelShell(ctx, 'Tackle Shop',
    'Coins: ' + G.coins + '   ·   creel: ' + G.creel.length + ' fish worth ' + creelValue(G) + 'c   ·   click a row or press its number');
  const rows = shopRows(G);
  const labels = { rod: 'Rod', line: 'Line', lure: 'Lure' };
  rows.forEach((row, i) => {
    const midY = row.y + row.h / 2;
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    roundRect(ctx, row.x, row.y, row.w, row.h, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.font = '800 15px system-ui, sans-serif';
    ctx.fillText(String(i + 1), row.x + 20, midY);
    if (row.kind === 'sell') {
      ctx.fillStyle = INK;
      ctx.font = '700 18px Georgia, serif';
      ctx.fillText('Sell the creel', row.x + 52, midY - 9);
      ctx.fillStyle = DIM;
      ctx.font = '600 13.5px system-ui, sans-serif';
      ctx.fillText(G.creel.length
        ? G.creel.length + ' fish for ' + creelValue(G) + ' coins — the log keeps the memory.'
        : 'Nothing to sell yet. The lake provides, eventually.', row.x + 52, midY + 13);
      ctx.fillStyle = GOLD;
      ctx.font = '800 17px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('+' + creelValue(G) + 'c', row.x + row.w - 22, midY);
      ctx.textAlign = 'left';
      return;
    }
    if (row.kind === 'bait') {
      ctx.fillStyle = INK;
      ctx.font = '700 18px Georgia, serif';
      ctx.fillText('Worm tin ×5  (you have ' + G.bait + ')', row.x + 52, midY - 9);
      ctx.fillStyle = DIM;
      ctx.font = '600 13.5px system-ui, sans-serif';
      ctx.fillText('Fat worms: bites come quicker while the tin lasts.', row.x + 52, midY + 13);
      ctx.fillStyle = G.coins >= BAIT_PRICE ? GOLD : '#e08a7a';
      ctx.font = '800 17px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(BAIT_PRICE + 'c', row.x + row.w - 22, midY);
      ctx.textAlign = 'left';
      return;
    }
    const tier = G.gear[row.kind];
    const current = GEAR[row.kind][tier];
    const next = GEAR[row.kind][tier + 1];
    ctx.fillStyle = INK;
    ctx.font = '700 18px Georgia, serif';
    ctx.fillText(labels[row.kind] + ': ' + current.name + (next ? '  →  ' + next.name : '  (finest made)'), row.x + 52, midY - 9);
    ctx.fillStyle = DIM;
    ctx.font = '600 13.5px system-ui, sans-serif';
    ctx.fillText(next ? next.note : current.note, row.x + 52, midY + 13);
    ctx.textAlign = 'right';
    if (next) {
      ctx.fillStyle = G.coins >= next.price ? GOLD : '#e08a7a';
      ctx.font = '800 17px system-ui, sans-serif';
      ctx.fillText(next.price + 'c', row.x + row.w - 22, midY);
    } else {
      ctx.fillStyle = '#7fd08a';
      ctx.font = '800 15px system-ui, sans-serif';
      ctx.fillText('OWNED', row.x + row.w - 22, midY);
    }
    ctx.textAlign = 'left';
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = DIM;
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText('Better gear changes the cast, the fight, and what rises to the lure. Press B or Esc to leave.', W / 2, y + 108 + 5 * 62 + 8);
  ctx.textAlign = 'left';
}

export function drawHelp(ctx, G) {
  const { x, y } = panelShell(ctx, 'How to fish Dawnwater',
    'A quiet lake, three spots, and fish that punish impatience.');
  const lines = [
    ['Cast', 'Hold SPACE or the mouse to charge, release to cast. The dashed ring is where the bobber lands.'],
    ['Depth', 'W / S (or ↑ / ↓) sinks or lifts the bait. Catfish hug the bed; koi cruise the surface.'],
    ['The bite', 'Nibbles dip the bobber a little. The real bite plunges it with a splash — strike then, not before.'],
    ['The fight', 'Hold to reel. Ease off while the fish surges or the line snaps; never let it go slack.'],
    ['Spots & time', 'Keys 1 / 2 / 3 move between Reed Shallows, Deep Channel, Moonlit Pier. Hours pass as you fish;'],
    ['', 'dawn and dusk feed best, and night belongs to koi, eels, and worse.'],
    ['The day', 'Catches fill the creel. Sell them at the tackle shop (B), log them forever (L),'],
    ['', 'and spend the coins on rods, line, lures, and worms. At 20:30 the day is tallied.'],
  ];
  lines.forEach(([head, body], i) => {
    const rowY = y + 116 + i * 34;
    ctx.fillStyle = GOLD;
    ctx.font = '800 15px system-ui, sans-serif';
    ctx.fillText(head, x + 48, rowY);
    ctx.fillStyle = INK;
    ctx.font = '600 15px system-ui, sans-serif';
    ctx.fillText(body, x + 168, rowY);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = DIM;
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText('Press H or Esc to return to the water. M toggles sound.', W / 2, y + 116 + lines.length * 34 + 16);
  ctx.textAlign = 'left';
}

export function drawDayEnd(ctx, G) {
  const { y } = panelShell(ctx, 'Day ' + G.day + ' — the tally',
    'What the lake gave, and what it is worth.');
  ctx.textAlign = 'center';
  const rows = [
    ['Fish in the creel', G.creel.length + '  (' + creelValue(G) + ' coins, sell them tomorrow)'],
    ['Coins in pocket', String(G.coins)],
    ['Lifetime caught', G.totalCaught + ' fish'],
    ['Lifetime earned', G.totalEarned + ' coins'],
    ['Species discovered', Object.keys(G.log).length + ' of ' + SPECIES.length],
  ];
  rows.forEach(([label, value], i) => {
    const rowY = y + 128 + i * 42;
    ctx.fillStyle = DIM;
    ctx.font = '700 16px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(label, W / 2 - 18, rowY);
    ctx.fillStyle = INK;
    ctx.font = '800 18px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(value, W / 2 + 18, rowY);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillText('Press SPACE for day ' + (G.day + 1) + ' — dawn, and the water is waiting.', W / 2, y + 128 + rows.length * 42 + 26);
  ctx.textAlign = 'left';
}
