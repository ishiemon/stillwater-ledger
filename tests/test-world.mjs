import { World } from '../game/src/world.js';
import { STEP } from '../game/src/config.js';

let landed = 0, bites = 0, casts = 0, errors = [];
for (let seed = 1; seed <= 6; seed++) {
  const w = new World(seed * 7919);
  w.startDay();
  let reelPhase = 0;
  for (let t = 0; t < 180 && w.phase !== 'dusk'; t += STEP) {
    const input = { reeling: false };
    if (w.phase === 'aim') {
      if (!w.charging) w.beginCharge();
      else if (w.charge > 0.55) { w.setAim(800); w.releaseCast(); casts++; }
    } else if (w.phase === 'sink' || w.phase === 'wait') {
      w.setSinkTarget(0.45);
    } else if (w.phase === 'bite') {
      w.strike(); bites++;
    } else if (w.phase === 'fight') {
      // A sensible angler: reel in the green, ease off in the red.
      input.reeling = w.fight.tension < 62;
    }
    try { w.step(STEP, input); } catch (e) { errors.push(String(e)); break; }
  }
  landed += w.catchCount;
  console.log(`seed ${seed}: phase=${w.phase} catches=${w.catchCount} escaped=${w.escaped} broken=${w.brokenLines} casts=${w.casts} money=${w.money}`);
}
console.log(`TOTAL catches=${landed} bites=${bites} casts=${casts} errors=${errors.length}`);
if (errors.length) { console.log(errors); process.exit(1); }
if (landed < 3) { console.log('TOO FEW CATCHES'); process.exit(1); }
console.log('WORLD TEST PASS');
