// All of Dawnwater's drawing: sky, water, dock, angler, and the fish
// themselves. Pure canvas paths, no image assets anywhere.
import { phaseAt } from './species.js';

export const W = 960;
export const H = 540;

function lerp(a, b, t) { return a + (b - a) * t; }

// Deterministic pseudo-random from an integer seed, for stable scenery.
export function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function drawSky(ctx, hour, t) {
  const phase = phaseAt(hour);
  const grad = ctx.createLinearGradient(0, 0, 0, 340);
  grad.addColorStop(0, phase.sky[0]);
  grad.addColorStop(0.62, phase.sky[1]);
  grad.addColorStop(1, phase.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Sun or moon riding an arc across the day.
  const dayT = Math.min(1, Math.max(0, (hour - 5.5) / 15));
  const sunX = lerp(90, 870, dayT);
  const sunY = 268 - Math.sin(dayT * Math.PI) * 205;
  const halo = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 130);
  halo.addColorStop(0, phase.sun + 'cc');
  halo.addColorStop(1, phase.sun + '00');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
  ctx.fillStyle = phase.sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, phase.id === 'night' ? 21 : 27, 0, Math.PI * 2);
  ctx.fill();
  if (phase.id === 'night') {
    ctx.fillStyle = phase.sky[0];
    ctx.beginPath();
    ctx.arc(sunX + 11, sunY - 6, 18, 0, Math.PI * 2);
    ctx.fill();
    const rnd = seeded(77);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 90; i++) {
      const x = rnd() * W, y = rnd() * 240, r = rnd() * 1.4 + 0.4;
      ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + i));
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Drifting clouds, tinted by the hour.
  const rnd = seeded(31);
  ctx.fillStyle = phase.id === 'night' ? 'rgba(40,52,92,0.55)' : 'rgba(255,255,255,0.72)';
  for (let i = 0; i < 7; i++) {
    const baseX = rnd() * W;
    const y = 34 + rnd() * 110;
    const scale = 0.6 + rnd() * 0.9;
    const x = ((baseX + t * (4 + i)) % (W + 260)) - 130;
    cloud(ctx, x, y, scale);
  }

  // Far shore: two hill lines and a pine fringe.
  hillLine(ctx, 292, '#00000022', 11, 26);
  hillLine(ctx, 308, phase.id === 'night' ? '#101c33' : '#2c5d50', 23, 15);
  const pines = seeded(9);
  ctx.fillStyle = phase.id === 'night' ? '#0b1526' : '#1e463c';
  for (let x = 6; x < W; x += 17) {
    const hgt = 22 + pines() * 30;
    pine(ctx, x + pines() * 6, 314, hgt);
  }
}

function cloud(ctx, x, y, s) {
  ctx.beginPath();
  ctx.ellipse(x, y, 52 * s, 15 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 34 * s, y + 5 * s, 34 * s, 11 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 36 * s, y + 4 * s, 38 * s, 12 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 2 * s, y - 10 * s, 32 * s, 13 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function hillLine(ctx, baseY, color, seed, amp) {
  const rnd = seeded(seed);
  const pts = [];
  for (let x = 0; x <= W; x += 80) pts.push([x, baseY - rnd() * amp]);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 340);
  for (const [x, y] of pts) ctx.lineTo(x, y);
  ctx.lineTo(W, 340);
  ctx.closePath();
  ctx.fill();
}

function pine(ctx, x, baseY, h) {
  ctx.beginPath();
  ctx.moveTo(x, baseY - h);
  ctx.lineTo(x - h * 0.24, baseY);
  ctx.lineTo(x + h * 0.24, baseY);
  ctx.closePath();
  ctx.fill();
}

export function drawWater(ctx, hour, waterY, t) {
  const phase = phaseAt(hour);
  const grad = ctx.createLinearGradient(0, waterY, 0, H);
  grad.addColorStop(0, phase.water[0]);
  grad.addColorStop(1, phase.water[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, waterY, W, H - waterY);

  // Sun glitter path.
  const dayT = Math.min(1, Math.max(0, (hour - 5.5) / 15));
  const sunX = lerp(90, 870, dayT);
  ctx.save();
  ctx.globalAlpha = 0.09 * phase.glow + 0.03;
  ctx.fillStyle = phase.sun;
  ctx.beginPath();
  ctx.moveTo(sunX - 26, waterY);
  ctx.lineTo(sunX + 26, waterY);
  ctx.lineTo(sunX + 95, H);
  ctx.lineTo(sunX - 95, H);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Moving light flecks on the surface.
  const rnd = seeded(101);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  for (let i = 0; i < 70; i++) {
    const x0 = rnd() * W;
    const depth = rnd();
    const y = waterY + 6 + depth * (H - waterY - 26);
    const len = 8 + rnd() * 30 * (0.4 + depth);
    const x = x0 + Math.sin(t * 0.9 + i * 1.7) * 7;
    ctx.globalAlpha = 0.1 + 0.35 * (1 - depth) * (0.6 + 0.4 * Math.sin(t * 1.6 + i));
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Bright surface line with a gentle swell.
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = waterY + Math.sin(x * 0.02 + t * 1.8) * 1.6;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

export function drawReedsAndPads(ctx, spotId, waterY, t) {
  const rnd = seeded(spotId === 'reeds' ? 5 : spotId === 'pier' ? 15 : 25);
  // Lily pads with the odd flower.
  for (let i = 0; i < (spotId === 'channel' ? 3 : 8); i++) {
    const x = 300 + rnd() * 620;
    const y = waterY + 14 + rnd() * 66;
    const r = 13 + rnd() * 15;
    ctx.fillStyle = 'rgba(46,110,64,0.92)';
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.36, 0, 0.35, Math.PI * 2 - 0.35);
    ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
    if (i % 3 === 0) {
      ctx.fillStyle = '#f4a7c3';
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(a) * 4, y - 3 + Math.sin(a) * 2, 4.6, 2.6, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(x, y - 3, 2.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Reed clumps swaying at the edges.
  const clumps = spotId === 'reeds' ? [252, 880, 930] : spotId === 'pier' ? [905] : [925];
  for (const baseX of clumps) {
    for (let i = 0; i < 13; i++) {
      const x = baseX + (rnd() - 0.5) * 52;
      const h = 52 + rnd() * 62;
      const sway = Math.sin(t * 1.1 + i * 0.8 + baseX) * 4;
      ctx.strokeStyle = i % 3 ? '#2f6b45' : '#47895a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, waterY + 16);
      ctx.quadraticCurveTo(x + sway * 0.4, waterY - h * 0.55, x + sway, waterY - h);
      ctx.stroke();
      if (i % 4 === 0) {
        ctx.fillStyle = '#7a5230';
        ctx.beginPath();
        ctx.ellipse(x + sway, waterY - h - 7, 3.4, 10, sway * 0.02, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  if (spotId === 'pier') {
    // Old pier posts marching into the water, lantern on the last one.
    ctx.fillStyle = '#4c3a28';
    for (const px of [700, 786, 872]) {
      ctx.fillRect(px, waterY - 44, 13, 96);
      ctx.fillStyle = '#5d4832';
      ctx.fillRect(px, waterY - 44, 13, 7);
      ctx.fillStyle = '#4c3a28';
    }
    ctx.fillRect(694, waterY - 52, 196, 8);
    const flicker = 0.85 + 0.15 * Math.sin(t * 7.3);
    const glow = ctx.createRadialGradient(872, waterY - 72, 2, 872, waterY - 72, 66);
    glow.addColorStop(0, 'rgba(255,196,96,' + (0.75 * flicker) + ')');
    glow.addColorStop(1, 'rgba(255,196,96,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(800, waterY - 140, 150, 140);
    ctx.fillStyle = '#2c2118';
    ctx.fillRect(864, waterY - 84, 16, 22);
    ctx.fillStyle = '#ffcf7d';
    ctx.fillRect(868, waterY - 80, 8, 14);
  }
}

export function drawDock(ctx, waterY) {
  // Weathered planks the angler stands on, posts into the water.
  ctx.fillStyle = '#5d4630';
  ctx.fillRect(28, waterY + 52, 14, 74);
  ctx.fillRect(196, waterY + 52, 14, 74);
  for (let i = 0; i < 7; i++) {
    const x = 8 + i * 34;
    ctx.fillStyle = i % 2 ? '#8a6a48' : '#7c5f3f';
    ctx.fillRect(x, waterY + 38, 31, 13);
    ctx.strokeStyle = 'rgba(60,40,20,0.5)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, waterY + 38.5, 30, 12);
  }
  ctx.fillStyle = '#6e5439';
  ctx.fillRect(4, waterY + 51, 240, 6);
  // Tackle box and creel basket waiting by the angler's feet.
  ctx.fillStyle = '#b8452f';
  ctx.fillRect(52, waterY + 14, 44, 24);
  ctx.fillStyle = '#93351f';
  ctx.fillRect(52, waterY + 14, 44, 7);
  ctx.strokeStyle = '#5e2415';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(74, waterY + 15, 13, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#c9a15c';
  ctx.beginPath();
  ctx.moveTo(196, waterY + 38);
  ctx.lineTo(202, waterY + 12);
  ctx.lineTo(236, waterY + 12);
  ctx.lineTo(242, waterY + 38);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(110,80,35,0.75)';
  ctx.lineWidth = 1.6;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(198 + i * 2, waterY + 12 + i * 7);
    ctx.lineTo(240 - i * 2, waterY + 12 + i * 7);
    ctx.stroke();
  }
}

// The angler, drawn side-on; rodBend 0..1 flexes the rod under load.
// Returns the rod tip so the line can be drawn from it.
export function drawAngler(ctx, waterY, t, rodBend, pose) {
  const x = 148;
  const feetY = waterY + 38;
  const bob = Math.sin(t * 1.4) * 1.2;
  const hipY = feetY - 52 + bob;
  const shoulderY = hipY - 42;
  // Legs in waders, boots on the planks.
  ctx.strokeStyle = '#3c4a3a';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 4, hipY); ctx.lineTo(x - 14, feetY - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 6, hipY); ctx.lineTo(x + 18, feetY - 4); ctx.stroke();
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(x - 26, feetY - 7, 22, 8);
  ctx.fillRect(x + 8, feetY - 7, 24, 8);
  // Coat and vest.
  ctx.fillStyle = '#a34d2d';
  ctx.beginPath();
  ctx.moveTo(x - 17, hipY + 8);
  ctx.quadraticCurveTo(x - 20, shoulderY, x - 6, shoulderY - 4);
  ctx.lineTo(x + 15, shoulderY - 2);
  ctx.quadraticCurveTo(x + 21, hipY, x + 16, hipY + 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7d8c4f';
  ctx.fillRect(x - 4, shoulderY + 4, 19, 30);
  ctx.fillStyle = '#67743f';
  ctx.fillRect(x - 1, shoulderY + 10, 6, 7);
  ctx.fillRect(x + 8, shoulderY + 10, 6, 7);
  ctx.fillRect(x - 1, shoulderY + 22, 6, 7);
  ctx.fillRect(x + 8, shoulderY + 22, 6, 7);
  // Head with a wide-brim hat.
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(x + 4, shoulderY - 16, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d4630';
  ctx.beginPath(); ctx.ellipse(x + 4, shoulderY - 24, 22, 5.5, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 3, shoulderY - 29, 12, 8, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#a34d2d';
  ctx.fillRect(x - 9, shoulderY - 27, 24, 4);
  // Arms reaching to the rod grip; pose lifts them on a hook-set or a catch.
  const lift = pose === 'hook' ? -26 : pose === 'hold' ? -34 : pose === 'charge' ? 10 : 0;
  const handX = x + 44;
  const handY = shoulderY + 16 + lift;
  ctx.strokeStyle = '#a34d2d';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(x + 10, shoulderY + 6); ctx.quadraticCurveTo(x + 30, shoulderY + 20 + lift * 0.5, handX, handY); ctx.stroke();
  ctx.strokeStyle = '#8f4226';
  ctx.beginPath(); ctx.moveTo(x + 6, shoulderY + 12); ctx.quadraticCurveTo(x + 24, shoulderY + 30 + lift * 0.4, handX - 12, handY + 9); ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(handX, handY, 6, 0, Math.PI * 2); ctx.fill();
  // The rod: a tapered curve that bends toward the fish under tension.
  const gripX = handX - 16, gripY = handY + 12;
  const restTipX = x + 168, restTipY = shoulderY - 74 + lift * 0.7;
  const tipX = restTipX - rodBend * 58;
  const tipY = restTipY + rodBend * 66;
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(gripX - 10, gripY + 8); ctx.lineTo(handX + 8, handY - 4); ctx.stroke();
  ctx.strokeStyle = '#6e4a2a';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(handX, handY);
  ctx.quadraticCurveTo(
    lerp(handX, restTipX, 0.55), lerp(handY, restTipY, 0.55) + rodBend * 34,
    tipX, tipY);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = '#39424e';
  ctx.beginPath(); ctx.arc(handX - 4, handY + 13, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c8d2dc';
  ctx.beginPath(); ctx.arc(handX - 4, handY + 13, 3.4, 0, Math.PI * 2); ctx.fill();
  return { tipX, tipY, handX, handY };
}

// A fish of the given species, centred on (x, y), head toward dir (1/-1).
// flop adds a tail-beat wobble; alpha lets underwater shadows fade.
export function drawFish(ctx, sp, x, y, len, dir, flop, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = alpha == null ? 1 : alpha;
  const hgt = len * (sp.long ? 0.2 : 0.34);
  const wag = Math.sin(flop) * len * 0.07;

  // Tail fin.
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.66, -hgt * 0.95 + wag, -len * 0.6, wag * 0.6);
  ctx.quadraticCurveTo(-len * 0.66, hgt * 0.95 + wag, -len * 0.42, 0);
  ctx.fill();
  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-len * 0.22, -hgt * 0.42);
  ctx.quadraticCurveTo(len * 0.02, -hgt * 1.05, len * 0.24, -hgt * 0.4);
  ctx.quadraticCurveTo(0, -hgt * 0.2, -len * 0.22, -hgt * 0.42);
  ctx.fill();

  // Body: a pointed ellipse, belly lighter below the lateral line.
  const bodyGrad = ctx.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
  bodyGrad.addColorStop(0, sp.body);
  bodyGrad.addColorStop(0.58, sp.body);
  bodyGrad.addColorStop(1, sp.belly);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.quadraticCurveTo(len * 0.18, -hgt * 0.62, -len * 0.3, -hgt * 0.34);
  ctx.quadraticCurveTo(-len * 0.48, 0, -len * 0.3, hgt * 0.34);
  ctx.quadraticCurveTo(len * 0.18, hgt * 0.62, len * 0.5, 0);
  ctx.fill();

  // Species markings, clipped to the body.
  ctx.save();
  ctx.clip();
  if (sp.pattern === 'stripes') {
    ctx.fillStyle = 'rgba(90,45,15,0.55)';
    for (let i = 0; i < 5; i++) ctx.fillRect(-len * 0.3 + i * len * 0.15, -hgt / 2, len * 0.06, hgt);
  } else if (sp.pattern === 'stripe-side') {
    ctx.fillStyle = 'rgba(30,60,30,0.6)';
    ctx.fillRect(-len * 0.5, -hgt * 0.1, len, hgt * 0.2);
  } else if (sp.pattern === 'spots' || sp.pattern === 'longspots') {
    ctx.fillStyle = 'rgba(60,35,25,0.5)';
    const rnd = seeded(sp.id.length * 131 + len | 0);
    for (let i = 0; i < 26; i++) {
      ctx.beginPath();
      ctx.arc((rnd() - 0.42) * len, (rnd() - 0.5) * hgt * 0.8, 1.6 + rnd() * 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'koi') {
    ctx.fillStyle = '#d94f30';
    ctx.beginPath(); ctx.ellipse(len * 0.12, -hgt * 0.16, len * 0.16, hgt * 0.3, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-len * 0.24, hgt * 0.08, len * 0.12, hgt * 0.26, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2e2a26';
    ctx.beginPath(); ctx.ellipse(-len * 0.02, hgt * 0.2, len * 0.07, hgt * 0.16, 0.2, 0, Math.PI * 2); ctx.fill();
  } else if (sp.pattern === 'scales') {
    ctx.strokeStyle = 'rgba(140,95,15,0.65)';
    ctx.lineWidth = 1.6;
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.arc(-len * 0.34 + i * len * 0.12 + (row % 2) * len * 0.06, -hgt * 0.26 + row * hgt * 0.26, len * 0.065, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
  } else if (sp.pattern === 'eel') {
    ctx.strokeStyle = 'rgba(210,190,240,0.5)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-len * 0.48, 0);
    ctx.quadraticCurveTo(0, -hgt * 0.4, len * 0.48, -hgt * 0.08);
    ctx.stroke();
  }
  ctx.restore();

  // Gill curve and pectoral fin.
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, hgt * 0.42, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.16, hgt * 0.18);
  ctx.quadraticCurveTo(len * 0.02, hgt * 0.62, -len * 0.1, hgt * 0.55);
  ctx.quadraticCurveTo(len * 0.02, hgt * 0.3, len * 0.16, hgt * 0.18);
  ctx.fill();

  if (sp.pattern === 'whiskers') {
    ctx.strokeStyle = 'rgba(230,230,238,0.9)';
    ctx.lineWidth = 1.8;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.46, s * hgt * 0.1);
      ctx.quadraticCurveTo(len * 0.66, s * hgt * 0.34, len * 0.78, s * hgt * 0.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(len * 0.44, s * hgt * 0.22);
      ctx.quadraticCurveTo(len * 0.6, s * hgt * 0.55, len * 0.7, s * hgt * 0.62);
      ctx.stroke();
    }
  }
  // Eye and mouth.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(len * 0.36, -hgt * 0.14, Math.max(2.2, len * 0.033), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#17202a';
  ctx.beginPath(); ctx.arc(len * 0.372, -hgt * 0.14, Math.max(1.3, len * 0.02), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(len * 0.47, hgt * 0.06, len * 0.05, 0.4, 2.4);
  ctx.stroke();
  ctx.restore();
}

export function drawBobber(ctx, x, y, dip) {
  ctx.save();
  ctx.translate(x, y + dip);
  ctx.fillStyle = '#f4f1e8';
  ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#d93b2f';
  ctx.beginPath(); ctx.arc(0, 0, 7, Math.PI, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a1f18';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(0, -15); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(0, -16, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function ripple(ctx, x, y, r, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.3, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
