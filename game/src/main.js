// Dawnwater Angler boot: canvas, input (keyboard and mouse), the frame
// loop, and the screenshot staging hook.
import { createGame, update, pressAction, releaseAction, adjustDepth, switchSpot, buyGear, buyBait, sellCreel } from './state.js';
import { drawScene } from './scene.js';
import { shopRows } from './panels.js';
import { setMuted, isMuted, sfx } from './audio.js';
import { stageShot } from './shots.js';
import { W, H } from './art.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const G = createGame();
const input = { held: false };
let heldByKey = false;
let heldByMouse = false;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const frozen = shot ? stageShot(G, shot) : false;
if (frozen) document.body.classList.add('shot');

function syncHeld() {
  const held = heldByKey || heldByMouse;
  if (held && !input.held) pressAction(G);
  if (!held && input.held) releaseAction(G);
  input.held = held;
}

function togglePanel(name) {
  G.panel = G.panel === name ? null : name;
  sfx.page();
}

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === ' ') {
    event.preventDefault();
    if (!event.repeat) { heldByKey = true; syncHeld(); }
    return;
  }
  if (event.repeat && key !== 'w' && key !== 's' && key !== 'arrowup' && key !== 'arrowdown') return;
  if (G.panel === 'shop' && ['1', '2', '3', '4', '5'].includes(key)) {
    const kinds = ['rod', 'line', 'lure', 'bait', 'sell'];
    const kind = kinds[Number(key) - 1];
    if (kind === 'bait') buyBait(G);
    else if (kind === 'sell') sellCreel(G);
    else buyGear(G, kind);
    return;
  }
  switch (key) {
    case '1': case '2': case '3': switchSpot(G, Number(key) - 1); break;
    case 'w': case 'arrowup': adjustDepth(G, -0.07); break;
    case 's': case 'arrowdown': adjustDepth(G, 0.07); break;
    case 'l': togglePanel('log'); break;
    case 'b': togglePanel('shop'); break;
    case 'h': togglePanel('help'); break;
    case 'escape': G.panel = null; break;
    case 'm': setMuted(!isMuted()); G.message = isMuted() ? 'Sound off. The lake keeps its own counsel.' : 'Sound on.'; break;
    case 'enter': if (G.phase === 'caught' || G.phase === 'dayend') pressAction(G); break;
  }
});

window.addEventListener('keyup', (event) => {
  if (event.key === ' ') { heldByKey = false; syncHeld(); }
});

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * W / rect.width,
    y: (event.clientY - rect.top) * H / rect.height,
  };
}

canvas.addEventListener('pointerdown', (event) => {
  canvas.focus();
  if (G.panel === 'shop') {
    const p = canvasPoint(event);
    for (const row of shopRows(G)) {
      if (p.x >= row.x && p.x <= row.x + row.w && p.y >= row.y && p.y <= row.y + row.h) {
        if (row.kind === 'bait') buyBait(G);
        else if (row.kind === 'sell') sellCreel(G);
        else buyGear(G, row.kind);
        return;
      }
    }
    return;
  }
  if (G.panel) { G.panel = null; return; }
  heldByMouse = true;
  syncHeld();
});
window.addEventListener('pointerup', () => { heldByMouse = false; syncHeld(); });
canvas.addEventListener('wheel', (event) => {
  event.preventDefault();
  adjustDepth(G, event.deltaY > 0 ? 0.06 : -0.06);
}, { passive: false });

let last = performance.now();
let elapsed = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!frozen) {
    elapsed += dt;
    update(G, dt, input);
  }
  drawScene(ctx, G, frozen ? 3.7 : elapsed);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
