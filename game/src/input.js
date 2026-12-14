// Stillwater Ledger — hands on the rod: mouse aim and charge, the strike,
// reeling, the shop keys, and the depth-setting click in the water.

import { FIELD } from './config.js';
import { PHASE_AIM, PHASE_BITE, PHASE_DUSK, PHASE_FIGHT, PHASE_SHOP, PHASE_TITLE } from './world.js';

export class Input {
  constructor(canvas, world) {
    this.canvas = canvas;
    this.world = world;
    this.reeling = false;
    this.pointerDown = false;

    const toGame = (event) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
        y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
      };
    };

    canvas.addEventListener('pointermove', (event) => {
      const p = toGame(event);
      world.setAim(p.x);
      this.lastPointer = p;
    });

    canvas.addEventListener('pointerdown', (event) => {
      const p = toGame(event);
      this.pointerDown = true;
      if (world.phase === PHASE_TITLE) { world.startDay(); return; }
      if (world.phase === PHASE_SHOP) return;
      if (world.phase === PHASE_BITE) { world.strike(); this.reeling = true; return; }
      if (world.phase === PHASE_FIGHT) { this.reeling = true; return; }
      if (world.phase === PHASE_AIM) { world.beginCharge(); return; }
      // In the water: a click above or below the lure settles its depth.
      if (p.y > FIELD.waterline) {
        world.setSinkTarget((p.y - FIELD.waterline) / (FIELD.bottom - FIELD.waterline));
      }
    });

    const release = (event) => {
      this.pointerDown = false;
      this.reeling = false;
      if (world.phase === PHASE_AIM && world.charging) {
        const p = event ? toGame(event) : this.lastPointer;
        if (p) world.setAim(p.x);
        world.releaseCast();
      }
    };
    canvas.addEventListener('pointerup', release);
    canvas.addEventListener('pointerleave', () => { this.reeling = false; });

    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      const key = event.key;
      if (key === 'Tab') {
        event.preventDefault();
        if (world.phase === PHASE_SHOP) world.closeShop();
        else world.openShop();
        return;
      }
      if (key === 'Escape' && world.phase === PHASE_SHOP) { world.closeShop(); return; }
      if (world.phase === PHASE_SHOP && ['1', '2', '3'].includes(key)) {
        const ids = ['rod', 'line', 'lure'];
        world.buyUpgrade(ids[Number(key) - 1]);
        return;
      }
      if (key === ' ' || key === 'Spacebar') {
        event.preventDefault();
        if (world.phase === PHASE_TITLE) { world.startDay(); return; }
        if (world.phase === PHASE_BITE) world.strike();
        if (world.phase === PHASE_AIM) world.beginCharge();
        this.reeling = true;
      }
      if ((key === 'r' || key === 'R') && world.phase === PHASE_DUSK) {
        world.reset();
        world.startDay();
      }
    });
    window.addEventListener('keyup', (event) => {
      if (event.key === ' ' || event.key === 'Spacebar') {
        this.reeling = false;
        if (world.phase === PHASE_AIM && world.charging) world.releaseCast();
      }
    });
  }

  /** The per-step input the world reads: is the angler reeling right now? */
  read() {
    return { reeling: this.reeling || (this.pointerDown && this.world.phase === PHASE_FIGHT) };
  }
}
