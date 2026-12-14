// Stillwater Ledger — the loop: fixed-step simulation, one canvas, and the
// ?shot= scenes the screenshots are taken from.

import { FIELD, STEP } from './config.js';
import { Input } from './input.js';
import { drawWorld, SCREEN_PLAY } from './render.js';
import { stageShot } from './shots.js';
import { World } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = FIELD.width;
canvas.height = FIELD.height;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? '20261213') || 20261213;
const world = new World(seed);
const input = new Input(canvas, world);

const status = document.getElementById('status');
let lastStatus = '';
function announce() {
  const text = `${world.phase}: ${world.catchCount} fish, $${world.money}. ${world.message}`;
  if (text !== lastStatus) {
    lastStatus = text;
    if (status) status.textContent = text;
  }
}

const shotName = params.get('shot');
if (shotName) {
  const { screen } = stageShot(shotName, world);
  drawWorld(ctx, world, screen);
  announce();
  window.__shotReady = true;
} else {
  let last = performance.now();
  let accumulator = 0;
  const frame = (now) => {
    accumulator += Math.min(0.1, (now - last) / 1000);
    last = now;
    while (accumulator >= STEP) {
      world.step(STEP, input.read());
      accumulator -= STEP;
    }
    drawWorld(ctx, world, SCREEN_PLAY);
    announce();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
