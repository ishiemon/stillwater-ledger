// Stillwater Ledger — the four screenshot scenes (?shot=cover|fight|log|dusk).
// Each scene builds a world from the given seed and writes a believable
// mid-day state into it by hand — the same fish, weights and prices the real
// rules would produce — so every frame is a true picture of the game's own
// screens, and the same seed always gives the same frame.

import { SPECIES, ZONES } from './config.js';
import { fishPrice } from './world.js';
import { SCREEN_DUSK, SCREEN_PLAY, SCREEN_SHOP, SCREEN_TITLE } from './render.js';

function addCatch(world, speciesId, weightKg, zoneIndex, atSeconds) {
  const species = SPECIES.find((s) => s.id === speciesId);
  const price = fishPrice(species, weightKg);
  world.catches.push({
    speciesId,
    name: species.name,
    weightKg,
    price,
    zone: ZONES[zoneIndex].name,
    atSeconds,
  });
  world.money += price;
  world.totalEarned += price;
  return species;
}

/** A creel a good morning would hold: six fish, one of them memorable. */
function stockMorning(world) {
  addCatch(world, 'bluegill', 0.42, 0, 18);
  addCatch(world, 'perch', 0.68, 1, 41);
  addCatch(world, 'bass', 1.85, 2, 74);
  addCatch(world, 'crappie', 0.94, 1, 96);
  addCatch(world, 'trout', 2.3, 3, 128);
  addCatch(world, 'carp', 4.65, 3, 152);
}

export function stageShot(name, world) {
  world.reset();
  if (name === 'fight') {
    stockMorning(world);
    world.phase = 'fight';
    world.elapsed = 163;
    world.timeLeft = 180 - 71;
    world.dayFractionOverride = null;
    const species = SPECIES.find((s) => s.id === 'pike');
    world.fight = {
      species,
      weightKg: 3.9,
      distance: 320,
      tension: 57,
      slackTimer: 0,
      surgeTimer: 1.2,
      surging: 0.4,
      dir: 1,
      struggle: 2.2,
    };
    world.message = 'Northern Pike on! Hold to reel — ease off when it runs.';
    return { screen: SCREEN_PLAY };
  }
  if (name === 'log') {
    stockMorning(world);
    world.upgrades.rod = true;
    world.money -= 45;
    world.phase = 'shop';
    world.elapsed = 158;
    world.timeLeft = 22 + 60;
    world.message = 'The log prices every fish. The shop spends the purse.';
    return { screen: SCREEN_SHOP };
  }
  if (name === 'dusk') {
    stockMorning(world);
    addCatch(world, 'pike', 3.9, 3, 166);
    addCatch(world, 'koi', 2.85, 4, 174);
    world.upgrades.rod = true;
    world.money -= 45;
    world.phase = 'dusk';
    world.elapsed = 180;
    world.timeLeft = 0;
    world.casts = 14;
    world.escaped = 2;
    world.brokenLines = 1;
    world.message = 'Dusk. The ledger closes on the day.';
    return { screen: SCREEN_DUSK };
  }
  // cover: the title over a living lake, a cast mid-flight.
  world.phase = 'title';
  world.elapsed = 70;
  world.timeLeft = 110;
  return { screen: SCREEN_TITLE };
}
