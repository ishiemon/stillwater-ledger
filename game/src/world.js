// Stillwater Ledger — the lake itself: the day clock, the cast, the wait,
// the bite, the fight, and the ledger every catch is written into.
// Rendering and input live elsewhere; this file is pure state and rules, so
// the screenshot scenes can drive it step by step with a fixed seed.

import { CAST, DAY_SECONDS, FIELD, FIGHT, SPECIES, UPGRADES, ZONES } from './config.js';
import { makeRandom } from './random.js';

export const PHASE_TITLE = 'title';
export const PHASE_AIM = 'aim';
export const PHASE_FLY = 'fly';
export const PHASE_SINK = 'sink';
export const PHASE_WAIT = 'wait';
export const PHASE_BITE = 'bite';
export const PHASE_FIGHT = 'fight';
export const PHASE_LANDED = 'landed';
export const PHASE_SHOP = 'shop';
export const PHASE_DUSK = 'dusk';

export const EVENT_NONE = 0;
export const EVENT_BITE = 1;
export const EVENT_LANDED = 2;
export const EVENT_LOST = 4;
export const EVENT_DUSK = 8;

/** Which depth zone a water depth fraction (0 at the surface) belongs to. */
export function zoneAt(depthFraction) {
  let best = 0;
  for (let i = 0; i < ZONES.length; i += 1) {
    if (depthFraction >= ZONES[i].depth - 0.1) best = i;
  }
  return best;
}

/** The species that can bite in a zone, weighted by rarity (and the lure). */
export function pickSpecies(random, zoneIndex, lureOwned) {
  const pool = SPECIES.filter((s) => s.zones.includes(zoneIndex));
  let total = 0;
  const weights = pool.map((s) => {
    const rareBoost = lureOwned && s.rarity < 0.5 ? 2 : 1;
    const w = Math.pow(s.rarity, 1.6) * rareBoost;
    total += w;
    return w;
  });
  let roll = random.next() * total;
  for (let i = 0; i < pool.length; i += 1) {
    roll -= weights[i];
    if (roll <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

/** A believable weight for a species: mostly modest, sometimes a great one. */
export function rollWeight(random, species) {
  const [lo, hi] = species.weightKg;
  const skew = Math.pow(random.next(), 2.1);
  return lo + (hi - lo) * skew;
}

export function fishPrice(species, weightKg) {
  return Math.max(1, Math.round(species.pricePerKg * weightKg));
}

/** How hard a fish fights, from its weight and its species' temperament. */
export function fightStrength(species, weightKg) {
  return 0.55 + Math.min(1.6, weightKg / 6) + (1 - species.rarity) * 0.35;
}

export class World {
  constructor(seed) {
    this.random = makeRandom(seed);
    this.reset();
  }

  reset() {
    const r = this.random;
    this.phase = PHASE_TITLE;
    this.timeLeft = DAY_SECONDS;
    this.elapsed = 0;
    this.money = 12;
    this.totalEarned = 0;
    this.catches = [];
    this.escaped = 0;
    this.brokenLines = 0;
    this.casts = 0;
    this.upgrades = { rod: false, line: false, lure: false };
    this.phaseBeforeShop = PHASE_AIM;
    this.aimX = FIELD.width * 0.62;
    this.charge = 0;
    this.charging = false;
    this.lure = null;
    this.shadow = null;
    this.biteTimer = 0;
    this.biteWindow = 0;
    this.fight = null;
    this.banner = null;
    this.bannerTimer = 0;
    this.message = 'Hold the mouse to charge a cast, let go to throw.';
    this.ambient = [];
    for (let i = 0; i < 26; i += 1) {
      this.ambient.push({
        x: r.range(330, FIELD.width - 30),
        y: r.range(FIELD.waterline + 30, FIELD.bottom - 16),
        speed: r.range(6, 20),
        size: r.range(14, 42),
        dir: r.chance(0.5) ? 1 : -1,
        species: SPECIES[r.int(0, 5)],
        wobble: r.range(0, Math.PI * 2),
      });
    }
    this.ripples = [];
  }

  get dayFraction() {
    return 1 - this.timeLeft / DAY_SECONDS;
  }

  get catchCount() {
    return this.catches.length;
  }

  get creelWeight() {
    return this.catches.reduce((sum, c) => sum + c.weightKg, 0);
  }

  get creelValue() {
    return this.catches.reduce((sum, c) => sum + c.price, 0);
  }

  startDay() {
    if (this.phase === PHASE_TITLE) this.phase = PHASE_AIM;
  }

  setAim(x) {
    this.aimX = Math.max(FIELD.dockRight + 40, Math.min(FIELD.width - 24, x));
  }

  beginCharge() {
    if (this.phase !== PHASE_AIM) return;
    this.charging = true;
    this.charge = CAST.minPower;
  }

  releaseCast() {
    if (this.phase !== PHASE_AIM || !this.charging) return;
    this.charging = false;
    const power = this.charge;
    const distance = CAST.minDistance + (CAST.maxDistance - CAST.minDistance) * power;
    const startX = FIELD.dockRight - 66;
    const startY = FIELD.waterline - 118;
    const landX = startX + distance;
    const flightTime = 0.55 + power * 0.75;
    this.lure = {
      x: startX, y: startY, startX, startY, landX,
      vy: 0, t: 0, flightTime,
      peakY: startY - 130 - power * 90,
      depth: 0, targetDepth: 0, zone: 0, splash: 0,
    };
    this.casts += 1;
    this.phase = PHASE_FLY;
    this.message = 'The lure is away…';
  }

  /** While sinking or waiting, the player eases the lure down or holds it. */
  setSinkTarget(depthFraction) {
    if (!this.lure) return;
    this.lure.targetDepth = Math.max(0.05, Math.min(0.97, depthFraction));
  }

  /** The strike: the player clicks or presses Space inside the bite window. */
  strike() {
    if (this.phase === PHASE_BITE && this.shadow && this.shadow.fish) {
      const species = this.shadow.fish;
      const weightKg = rollWeight(this.random, species);
      this.fight = {
        species,
        weightKg,
        distance: this.random.range(300, 460),
        tension: 34,
        slackTimer: 0,
        surgeTimer: this.random.range(0.8, 1.6),
        surging: 0,
        dir: this.random.chance(0.5) ? 1 : -1,
        struggle: 0,
      };
      this.phase = PHASE_FIGHT;
      this.message = `${species.name} on! Hold to reel — ease off when it runs.`;
      return true;
    }
    if (this.phase === PHASE_WAIT) {
      // Striking at water: the lure jerks and the waiting fish spooks.
      if (this.shadow) this.shadow.approach = Math.max(0, this.shadow.approach - 0.35);
      this.message = 'Too soon — you struck at a ripple.';
    }
    return false;
  }

  buyUpgrade(id) {
    const item = UPGRADES.find((u) => u.id === id);
    if (!item || this.upgrades[id] || this.money < item.cost) return false;
    this.money -= item.cost;
    this.upgrades[id] = true;
    this.message = `${item.name} fitted. ${item.blurb}.`;
    return true;
  }

  openShop() {
    if (this.phase === PHASE_AIM || this.phase === PHASE_LANDED) {
      this.phaseBeforeShop = this.phase;
      this.phase = PHASE_SHOP;
    }
  }

  closeShop() {
    if (this.phase === PHASE_SHOP) this.phase = this.phaseBeforeShop === PHASE_SHOP ? PHASE_AIM : this.phaseBeforeShop;
  }

  breakLine(reason) {
    this.brokenLines += 1;
    this.fight = null;
    this.lure = null;
    this.shadow = null;
    this.phase = PHASE_AIM;
    this.banner = reason;
    this.bannerTimer = 2.4;
    this.message = reason;
    return EVENT_LOST;
  }

  step(dt, input) {
    let events = EVENT_NONE;
    if (this.bannerTimer > 0) this.bannerTimer -= dt;
    for (const f of this.ambient) {
      f.x += f.dir * f.speed * dt;
      f.wobble += dt * 2;
      if (f.x < 330) { f.x = 330; f.dir = 1; }
      if (f.x > FIELD.width - 26) { f.x = FIELD.width - 26; f.dir = -1; }
    }
    for (const ripple of this.ripples) {
      ripple.r += dt * 26;
      ripple.life -= dt * 0.7;
    }
    this.ripples = this.ripples.filter((r) => r.life > 0);

    if (this.phase === PHASE_TITLE || this.phase === PHASE_DUSK || this.phase === PHASE_SHOP) return events;

    this.timeLeft -= dt;
    this.elapsed += dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.phase = PHASE_DUSK;
      return EVENT_DUSK;
    }

    if (this.phase === PHASE_AIM) {
      if (this.charging) {
        this.charge = Math.min(CAST.maxPower, this.charge + dt / CAST.chargeSeconds);
      }
      return events;
    }

    if (this.phase === PHASE_FLY && this.lure) {
      const l = this.lure;
      l.t += dt / l.flightTime;
      if (l.t >= 1) {
        l.x = l.landX;
        l.y = FIELD.waterline + 4;
        l.splash = 1;
        this.ripples.push({ x: l.landX, r: 4, life: 1 });
        this.phase = PHASE_SINK;
        this.message = 'Click lower or higher in the water to settle the lure, then wait.';
      } else {
        const t = l.t;
        l.x = l.startX + (l.landX - l.startX) * t;
        l.y = (1 - t) * (1 - t) * l.startY + 2 * (1 - t) * t * l.peakY + t * t * (FIELD.waterline + 4);
      }
      return events;
    }

    if ((this.phase === PHASE_SINK || this.phase === PHASE_WAIT || this.phase === PHASE_BITE) && this.lure) {
      const l = this.lure;
      const depthPx = FIELD.waterline + 24 + l.depth * (FIELD.bottom - FIELD.waterline - 48);
      l.y += (depthPx - l.y) * Math.min(1, dt * 3.2);
      l.depth += (l.targetDepth - l.depth) * Math.min(1, dt * 1.6);
      l.zone = zoneAt(l.depth);
      if (this.phase === PHASE_SINK && Math.abs(l.depth - l.targetDepth) < 0.03 && l.targetDepth > 0) {
        this.phase = PHASE_WAIT;
      }
      if (this.phase === PHASE_SINK) return events;

      if (!this.shadow) {
        this.biteTimer -= dt;
        if (this.biteTimer <= 0) {
          const species = pickSpecies(this.random, l.zone, this.upgrades.lure);
          const side = this.random.chance(0.5) ? -1 : 1;
          this.shadow = {
            fish: species,
            x: l.x + side * this.random.range(170, 260),
            y: l.y + this.random.range(-26, 30),
            approach: 0,
            nibbles: 0,
            nibbleTimer: this.random.range(0.7, 1.4),
          };
          this.biteTimer = this.random.range(2.2, 4.5);
        }
        return events;
      }

      const s = this.shadow;
      const dx = l.x - s.x;
      const dy = l.y - s.y;
      const dist = Math.hypot(dx, dy) || 1;
      const speed = 26 + s.approach * 55;
      s.x += (dx / dist) * speed * dt;
      s.y += (dy / dist) * speed * dt;
      s.approach = Math.min(1, s.approach + dt * 0.22);
      if (dist < 90) {
        s.nibbleTimer -= dt;
        if (s.nibbleTimer <= 0) {
          s.nibbles += 1;
          s.nibbleTimer = this.random.range(0.55, 1.1);
          this.ripples.push({ x: l.x, r: 3, life: 0.8 });
          if (s.nibbles >= 2 && this.phase === PHASE_WAIT) {
            this.phase = PHASE_BITE;
            this.biteWindow = 0.85;
            this.message = 'BITE! Click or press Space — now!';
            return EVENT_BITE;
          }
        }
      }
      if (this.phase === PHASE_BITE) {
        this.biteWindow -= dt;
        if (this.biteWindow <= 0) {
          this.phase = PHASE_WAIT;
          this.shadow = null;
          this.biteTimer = this.random.range(1.6, 3.2);
          this.message = 'It slipped the hook. Patience — another will come.';
        }
      }
      return events;
    }

    if (this.phase === PHASE_FIGHT && this.fight) {
      const f = this.fight;
      const strength = fightStrength(f.species, f.weightKg);
      f.surgeTimer -= dt;
      if (f.surgeTimer <= 0) {
        f.surging = this.random.range(0.5, 1.0);
        f.surgeTimer = this.random.range(1.4, 2.8);
        f.dir = this.random.chance(0.5) ? 1 : -1;
      }
      if (f.surging > 0) f.surging -= dt;
      const rodFactor = this.upgrades.rod ? 0.75 : 1;
      if (input.reeling) {
        f.distance -= FIGHT.reelSpeed * dt * (1.15 - Math.min(0.5, f.tension / 220));
        f.tension += FIGHT.tensionReelRate * rodFactor * dt * strength;
        f.slackTimer = 0;
      } else {
        f.tension -= FIGHT.tensionEaseRate * dt;
        f.slackTimer += dt;
      }
      if (f.surging > 0) {
        f.tension += FIGHT.tensionSurgeRate * rodFactor * dt * strength * 0.7;
        f.distance += 26 * dt * strength;
      }
      f.tension = Math.max(4, f.tension);
      f.struggle += dt * (f.surging > 0 ? 9 : 4);
      const limit = this.upgrades.line ? 118 : FIGHT.breakTension;
      if (f.tension >= limit) {
        events |= this.breakLine(`Snap! The ${f.species.name} broke the line.`);
        return events;
      }
      if (f.slackTimer >= FIGHT.slackEscapeSeconds) {
        this.escaped += 1;
        this.fight = null;
        this.lure = null;
        this.shadow = null;
        this.phase = PHASE_AIM;
        this.banner = 'It shook free in the slack.';
        this.bannerTimer = 2.4;
        this.message = this.banner;
        return EVENT_LOST;
      }
      if (f.distance <= 0) {
        const price = fishPrice(f.species, f.weightKg);
        this.catches.push({
          speciesId: f.species.id,
          name: f.species.name,
          weightKg: Math.round(f.weightKg * 100) / 100,
          price,
          zone: ZONES[this.lure ? this.lure.zone : 0].name,
          atSeconds: Math.round(this.elapsed),
        });
        this.money += price;
        this.totalEarned += price;
        this.banner = `${f.species.name} — ${f.weightKg.toFixed(2)} kg — $${price}`;
        this.bannerTimer = 3;
        this.message = `Landed! ${this.banner}. It is in the log.`;
        this.fight = null;
        this.lure = null;
        this.shadow = null;
        this.phase = PHASE_LANDED;
        this.phaseTimer = 1.1;
        return EVENT_LANDED;
      }
      return events;
    }

    if (this.phase === PHASE_LANDED) {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) this.phase = PHASE_AIM;
      return events;
    }

    return events;
  }
}
