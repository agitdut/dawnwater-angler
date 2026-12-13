// Composes one frame of Dawnwater: sky, water, the shadow under the
// bobber, the line, the angler, and whichever panel is open.
import { drawSky, drawWater, drawReedsAndPads, drawDock, drawAngler, drawFish, drawBobber, ripple, W, H } from './art.js';
import { drawHUD, drawChargeBar, drawDepthGauge, drawTensionBar, drawCatchCard, drawLog, drawShop, drawHelp, drawDayEnd } from './panels.js';
import { spotOf } from './state.js';
import { SPECIES } from './species.js';

export function drawScene(ctx, G, t) {
  const waterY = spotOf(G).waterY;
  drawSky(ctx, G.hour, t);
  drawWater(ctx, G.hour, waterY, t);
  drawReedsAndPads(ctx, spotOf(G).id, waterY, t);

  // Ambient fish shadows cruising under the surface, so the water is alive
  // even between casts.
  for (let i = 0; i < 4; i++) {
    const speed = 14 + i * 6;
    const span = W + 240;
    const x = ((t * speed + i * 331) % span) - 120;
    const y = waterY + 44 + i * 34 + Math.sin(t * 0.8 + i * 2.1) * 7;
    drawFish(ctx, SPECIES[(i * 3 + 1) % SPECIES.length], x, y, 64 + i * 13, 1, t * 5 + i, 0.16);
  }

  // The interested fish: a shadow that slides toward the bobber and
  // circles it while it decides.
  if ((G.phase === 'waiting' || G.phase === 'bite') && G.bobber) {
    const sp = G.fish || SPECIES[4];
    const circle = Math.sin(t * 1.6) * 26;
    const y = waterY + 20 + G.bobber.depth * 92;
    drawFish(ctx, sp, G.shadowX + circle, y, 104, G.shadowX > G.bobber.x ? -1 : 1, t * 6, 0.34);
  }

  drawDock(ctx, waterY);

  const bend = G.phase === 'fight' && G.fight ? G.fight.tension / 100
    : G.charging ? G.charge / 260 : 0.06;
  const pose = G.phase === 'caught' ? 'hold'
    : G.phase === 'bite' || G.phase === 'fight' ? 'hook'
    : G.charging ? 'charge' : 'idle';
  const rod = drawAngler(ctx, waterY, t, bend, pose);

  drawLineAndBobber(ctx, G, rod, waterY, t);

  if (G.phase === 'fight' && G.fight) {
    const f = G.fight;
    const len = 84 + Math.min(90, f.kg * 13);
    drawFish(ctx, f.species, f.fishX, f.fishY, len, f.dir, t * 13, 1);
    if (f.fishY < waterY + 10) ripple(ctx, f.fishX, waterY + 5, 44, 0.5);
  }
  if (G.phase === 'caught' && G.lastCatch) {
    // The prize held up beside the angler, dripping.
    const len = 96 + Math.min(80, G.lastCatch.kg * 12);
    drawFish(ctx, G.lastCatch.species, 238, waterY - 66 + Math.sin(t * 3.2) * 3, len, 1, t * 9, 1);
  }

  for (const r of G.ripples) ripple(ctx, r.x, r.y, r.r, Math.max(0, r.alpha));
  ctx.fillStyle = 'rgba(235,248,255,0.92)';
  for (const p of G.particles) {
    ctx.globalAlpha = 1 - p.t / p.life;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (G.phase === 'bite') {
    // The bite must read across the room: a plunging bobber and a shout.
    const b = G.bobber;
    ctx.fillStyle = '#ffd166';
    ctx.strokeStyle = 'rgba(90,50,0,0.85)';
    ctx.lineWidth = 4;
    ctx.font = '900 44px Georgia, serif';
    ctx.textAlign = 'center';
    const bounce = Math.abs(Math.sin(t * 14)) * 10;
    ctx.strokeText('!', b.x, waterY - 58 - bounce);
    ctx.fillText('!', b.x, waterY - 58 - bounce);
    ctx.textAlign = 'left';
  }

  drawHUD(ctx, G);
  if (G.charging) drawChargeBar(ctx, G);
  if (G.phase === 'waiting' || G.phase === 'bite') drawDepthGauge(ctx, G);
  if (G.phase === 'fight') drawTensionBar(ctx, G);
  if (G.phase === 'caught') drawCatchCard(ctx, G, t);
  if (G.phase === 'dayend') drawDayEnd(ctx, G);
  if (G.panel === 'log') drawLog(ctx, G);
  if (G.panel === 'shop') drawShop(ctx, G);
  if (G.panel === 'help') drawHelp(ctx, G);
}

function drawLineAndBobber(ctx, G, rod, waterY, t) {
  ctx.strokeStyle = 'rgba(250,250,244,0.92)';
  ctx.lineWidth = 1.7;
  if (G.phase === 'casting' && G.bobber) {
    const b = G.bobber;
    ctx.beginPath();
    ctx.moveTo(rod.tipX, rod.tipY);
    ctx.quadraticCurveTo((rod.tipX + b.x) / 2, Math.min(rod.tipY, b.y) - 26, b.x, b.y);
    ctx.stroke();
    drawBobber(ctx, b.x, b.y, 0);
    return;
  }
  if ((G.phase === 'waiting' || G.phase === 'bite') && G.bobber) {
    const b = G.bobber;
    const bobY = waterY + Math.sin(t * 2.1) * 2.2;
    ctx.beginPath();
    ctx.moveTo(rod.tipX, rod.tipY);
    ctx.quadraticCurveTo((rod.tipX + b.x) / 2, waterY - 34, b.x, bobY - 8);
    ctx.stroke();
    // The leader sinking to the bait at the chosen depth.
    ctx.strokeStyle = 'rgba(250,250,244,0.4)';
    ctx.setLineDash([3, 5]);
    ctx.beginPath();
    ctx.moveTo(b.x, bobY);
    ctx.lineTo(b.x + Math.sin(t * 1.3) * 5, waterY + 16 + b.depth * 92);
    ctx.stroke();
    ctx.setLineDash([]);
    drawBobber(ctx, b.x, bobY, b.dip);
    ripple(ctx, b.x, waterY + 4, 15 + Math.sin(t * 2.4) * 4, 0.4);
    return;
  }
  if (G.phase === 'fight' && G.fight) {
    const f = G.fight;
    // A taut line, humming straight; slack sags toward the water.
    const sag = Math.max(0, 60 - f.tension) * 0.9;
    ctx.strokeStyle = f.tension > 80 ? 'rgba(255,170,140,0.98)' : 'rgba(250,250,244,0.95)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(rod.tipX, rod.tipY);
    ctx.quadraticCurveTo((rod.tipX + f.fishX) / 2, (rod.tipY + f.fishY) / 2 + sag, f.fishX + 30 * f.dir, f.fishY - 4);
    ctx.stroke();
    return;
  }
  if (G.phase === 'caught' && G.lastCatch) {
    ctx.beginPath();
    ctx.moveTo(rod.tipX, rod.tipY);
    ctx.quadraticCurveTo(300, waterY - 120, 252, waterY - 72);
    ctx.stroke();
    return;
  }
  // Idle: the lure dangles from the rod tip, ready.
  const lureX = rod.tipX + Math.sin(t * 1.8) * 5;
  const lureY = rod.tipY + 58;
  ctx.beginPath();
  ctx.moveTo(rod.tipX, rod.tipY);
  ctx.lineTo(lureX, lureY);
  ctx.stroke();
  drawBobber(ctx, lureX, lureY + 8, 0);
}
