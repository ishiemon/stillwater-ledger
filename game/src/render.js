// Stillwater Ledger — everything the eye sees: the dawn-to-dusk sky, the
// dock, the angler with the bending rod, the layered water with its five
// depth zones, twelve species drawn to look like themselves, and the
// ledger panels (catch log, dock shop, dusk results) that price the day.

import { FIELD, SPECIES, UPGRADES, ZONES } from './config.js';
import { PHASE_AIM, PHASE_BITE, PHASE_DUSK, PHASE_FIGHT, PHASE_FLY, PHASE_SHOP, PHASE_SINK, PHASE_TITLE, PHASE_WAIT } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_SHOP = 'shop';
export const SCREEN_DUSK = 'dusk';

const FONT = 'Georgia, "Times New Roman", serif';
const SANS = 'Verdana, Geneva, sans-serif';

function lerp(a, b, t) { return a + (b - a) * t; }

function mixColor(c1, c2, t) {
  const p = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const a = p(c1); const b = p(c2);
  return `rgb(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))})`;
}

/** Sky colours across the day: dawn gold, noon blue, dusk ember. */
export function skyColors(dayFraction) {
  if (dayFraction < 0.5) return [mixColor('#f7b267', '#8ec9e8', dayFraction * 2), mixColor('#f4845f', '#cfe8f5', dayFraction * 2)];
  return [mixColor('#8ec9e8', '#3d4a7a', (dayFraction - 0.5) * 2), mixColor('#cfe8f5', '#f4845f', (dayFraction - 0.5) * 2)];
}

function drawSky(ctx, world) {
  const [top, horizon] = skyColors(world.dayFraction);
  const g = ctx.createLinearGradient(0, 0, 0, FIELD.waterline);
  g.addColorStop(0, top);
  g.addColorStop(1, horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.waterline);
  // The sun rides an arc and reddens as it sets.
  const sunX = lerp(180, 1120, world.dayFraction);
  const sunY = FIELD.waterline - 40 - Math.sin(world.dayFraction * Math.PI) * 190;
  ctx.fillStyle = world.dayFraction > 0.75 ? '#f2703f' : '#ffd98a';
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,240,200,0.35)';
  ctx.beginPath(); ctx.arc(sunX, sunY, 52, 0, Math.PI * 2); ctx.fill();
  // Far shore: a tree line and two hills.
  ctx.fillStyle = 'rgba(46,84,66,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, FIELD.waterline);
  for (let x = 0; x <= FIELD.width; x += 64) {
    ctx.lineTo(x, FIELD.waterline - 26 - 22 * Math.abs(Math.sin(x * 0.011 + 2)));
  }
  ctx.lineTo(FIELD.width, FIELD.waterline);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(32,62,50,0.8)';
  ctx.beginPath();
  ctx.moveTo(0, FIELD.waterline);
  for (let x = 0; x <= FIELD.width; x += 40) {
    ctx.lineTo(x, FIELD.waterline - 10 - 13 * Math.abs(Math.sin(x * 0.02)));
  }
  ctx.lineTo(FIELD.width, FIELD.waterline);
  ctx.closePath(); ctx.fill();
}

function drawWater(ctx, world) {
  for (let i = 0; i < ZONES.length; i += 1) {
    const zone = ZONES[i];
    const y0 = i === 0 ? FIELD.waterline : FIELD.waterline + zone.depth * (FIELD.bottom - FIELD.waterline) - 46;
    const y1 = i === ZONES.length - 1 ? FIELD.height : FIELD.waterline + ZONES[i + 1].depth * (FIELD.bottom - FIELD.waterline) - 46;
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, zone.light);
    g.addColorStop(1, zone.tint);
    ctx.fillStyle = g;
    ctx.fillRect(0, y0, FIELD.width, y1 - y0);
  }
  // Sun glitter on the surface.
  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  for (let i = 0; i < 22; i += 1) {
    const x = (i * 173 + Math.sin(world.elapsed * 0.7 + i) * 14) % FIELD.width;
    ctx.fillRect(x, FIELD.waterline + 3 + (i % 4) * 4, 26 + (i % 5) * 9, 2);
  }
  // Weeds in the shallows, rocks in the deep.
  ctx.strokeStyle = 'rgba(24,80,52,0.75)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 12; i += 1) {
    const x = 360 + i * 74;
    const h = 34 + (i % 4) * 13;
    ctx.beginPath();
    ctx.moveTo(x, FIELD.waterline + 118);
    ctx.quadraticCurveTo(x + Math.sin(world.elapsed + i) * 7, FIELD.waterline + 118 - h * 0.6, x + Math.sin(world.elapsed * 0.8 + i * 2) * 10, FIELD.waterline + 118 - h);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(10,30,50,0.5)';
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath();
    ctx.ellipse(420 + i * 128, FIELD.bottom + 18, 58, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Zone names along the right edge, quiet but legible.
  ctx.font = `13px ${SANS}`;
  ctx.textAlign = 'right';
  for (let i = 0; i < ZONES.length; i += 1) {
    const y = FIELD.waterline + 34 + i * ((FIELD.bottom - FIELD.waterline) / ZONES.length);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillText(ZONES[i].name, FIELD.width - 14, y);
  }
  for (const ripple of world.ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${0.5 * ripple.life})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(ripple.x, FIELD.waterline + 5, ripple.r, ripple.r * 0.28, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** One fish, drawn by body plan. Faces +x when dir is 1. Length in pixels. */
export function drawFish(ctx, species, x, y, length, dir, opts = {}) {
  const h = length * (species.shape === 'panfish' ? 0.52 : species.shape === 'sturgeon' ? 0.3 : species.shape === 'catfish' ? 0.34 : 0.36);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
  const wag = opts.wag ? Math.sin(opts.wag) * length * 0.07 : 0;
  // Tail fin.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-length * 0.42, 0);
  ctx.lineTo(-length * 0.62, -h * 0.42 + wag);
  ctx.lineTo(-length * 0.58, wag * 0.4);
  ctx.lineTo(-length * 0.62, h * 0.42 + wag);
  ctx.closePath(); ctx.fill();
  // Body.
  const body = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  body.addColorStop(0, species.body);
  body.addColorStop(0.62, species.body);
  body.addColorStop(1, species.belly);
  ctx.fillStyle = body;
  ctx.beginPath();
  if (species.shape === 'pike') {
    ctx.moveTo(-length * 0.5, 0);
    ctx.quadraticCurveTo(-length * 0.1, -h * 0.55, length * 0.34, -h * 0.3);
    ctx.quadraticCurveTo(length * 0.55, -h * 0.12, length * 0.52, 0);
    ctx.quadraticCurveTo(length * 0.55, h * 0.12, length * 0.34, h * 0.3);
    ctx.quadraticCurveTo(-length * 0.1, h * 0.55, -length * 0.5, 0);
  } else if (species.shape === 'panfish') {
    ctx.ellipse(0, 0, length * 0.46, h * 0.56, 0, 0, Math.PI * 2);
  } else {
    ctx.moveTo(-length * 0.48, 0);
    ctx.quadraticCurveTo(-length * 0.05, -h * 0.62, length * 0.3, -h * 0.34);
    ctx.quadraticCurveTo(length * 0.52, -h * 0.1, length * 0.5, 0);
    ctx.quadraticCurveTo(length * 0.52, h * 0.1, length * 0.3, h * 0.34);
    ctx.quadraticCurveTo(-length * 0.05, h * 0.62, -length * 0.48, 0);
  }
  ctx.closePath(); ctx.fill();
  // Markings by shape.
  ctx.fillStyle = species.stripe;
  if (species.shape === 'perch') {
    for (let i = 0; i < 5; i += 1) {
      ctx.fillRect(-length * 0.3 + i * length * 0.14, -h * 0.4, length * 0.055, h * 0.8);
    }
  } else if (species.shape === 'bass') {
    ctx.fillRect(-length * 0.42, -h * 0.07, length * 0.82, h * 0.14);
  } else if (species.shape === 'trout') {
    ctx.fillRect(-length * 0.44, -h * 0.1, length * 0.86, h * 0.2);
    ctx.fillStyle = 'rgba(40,50,60,0.55)';
    for (let i = 0; i < 9; i += 1) ctx.fillRect(-length * 0.4 + i * length * 0.1, -h * 0.32 + (i % 3) * h * 0.2, 3.4, 3.4);
  } else if (species.shape === 'pike') {
    ctx.fillStyle = species.stripe;
    for (let i = 0; i < 8; i += 1) {
      ctx.beginPath();
      ctx.ellipse(-length * 0.36 + i * length * 0.11, (i % 2 ? -1 : 1) * h * 0.16, length * 0.035, h * 0.1, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.shape === 'carp') {
    ctx.strokeStyle = species.stripe;
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.arc(-length * 0.3 + i * length * 0.12, 0, h * 0.3, -1.1, 1.1);
      ctx.stroke();
    }
  } else if (species.shape === 'catfish') {
    ctx.strokeStyle = species.body;
    ctx.lineWidth = 2;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(length * 0.42, s * h * 0.14);
      ctx.quadraticCurveTo(length * 0.62, s * h * 0.4, length * 0.7, s * h * 0.2);
      ctx.stroke();
    }
  } else if (species.shape === 'sturgeon') {
    ctx.fillStyle = species.stripe;
    for (let i = 0; i < 5; i += 1) ctx.fillRect(-length * 0.36 + i * length * 0.15, -h * 0.2, length * 0.07, h * 0.4);
  }
  // Dorsal fin and eye.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-length * 0.08, -h * 0.42);
  ctx.lineTo(length * 0.14, -h * 0.66);
  ctx.lineTo(length * 0.2, -h * 0.36);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#12202b';
  ctx.beginPath(); ctx.arc(length * 0.36, -h * 0.1, Math.max(2.4, length * 0.028), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.arc(length * 0.37, -h * 0.13, 1.1, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawDockAndAngler(ctx, world) {
  // Dock planks reaching in from the left.
  ctx.fillStyle = '#7a5a38';
  ctx.fillRect(0, FIELD.waterline - 26, FIELD.dockRight, 16);
  ctx.fillStyle = '#8f6c44';
  for (let x = 6; x < FIELD.dockRight; x += 36) ctx.fillRect(x, FIELD.waterline - 26, 30, 16);
  ctx.fillStyle = '#5f4527';
  ctx.fillRect(24, FIELD.waterline - 10, 14, 66);
  ctx.fillRect(FIELD.dockRight - 42, FIELD.waterline - 10, 14, 66);
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.fillRect(0, FIELD.waterline + 44, FIELD.dockRight - 20, 10);
  // The angler: boots, coat, hat, and the rod that bends with the fight.
  const ax = FIELD.dockRight - 92;
  const ay = FIELD.waterline - 26;
  ctx.fillStyle = '#31435c';
  ctx.fillRect(ax - 6, ay - 52, 13, 52);
  ctx.fillRect(ax + 14, ay - 52, 13, 52);
  ctx.fillStyle = '#274b63';
  ctx.beginPath();
  ctx.moveTo(ax - 14, ay - 104);
  ctx.lineTo(ax + 38, ay - 104);
  ctx.lineTo(ax + 30, ay - 46);
  ctx.lineTo(ax - 8, ay - 46);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath(); ctx.arc(ax + 12, ay - 118, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9862e';
  ctx.fillRect(ax - 4, ay - 132, 34, 7);
  ctx.fillRect(ax + 2, ay - 142, 22, 10);
  // Rod: a curve whose bend follows tension (or the cast charge).
  let bend = 0.12;
  if (world.phase === PHASE_FIGHT && world.fight) bend = 0.12 + world.fight.tension / 130;
  else if (world.charging) bend = 0.12 + world.charge * 0.22;
  const gripX = ax + 30; const gripY = ay - 88;
  const tipX = gripX + 128; const tipY = gripY - 64 - bend * 26;
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(gripX - 16, gripY + 12);
  ctx.quadraticCurveTo(gripX + 60, gripY - 46 - bend * 30, tipX, tipY);
  ctx.stroke();
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(gripX + 8, gripY + 2, 6, 0, Math.PI * 2); ctx.fill();
  return { tipX, tipY };
}

function drawLineAndLure(ctx, world, tip) {
  const lure = world.lure;
  if (world.phase === PHASE_AIM) {
    // A dashed aim guide toward the mouse while charging.
    if (world.charging) {
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 8]);
      ctx.beginPath();
      ctx.moveTo(tip.tipX, tip.tipY);
      ctx.quadraticCurveTo((tip.tipX + world.aimX) / 2, tip.tipY - 120 - world.charge * 60, world.aimX, FIELD.waterline + 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    return;
  }
  if (!lure && !world.fight) return;
  let endX; let endY;
  if (world.fight) {
    endX = world.fightX; endY = world.fightY;
  } else {
    endX = lure.x; endY = lure.y;
  }
  const sag = world.fight ? 8 : 26;
  ctx.strokeStyle = 'rgba(240,248,255,0.9)';
  ctx.lineWidth = world.fight ? 2.4 : 1.8;
  ctx.beginPath();
  ctx.moveTo(tip.tipX, tip.tipY);
  ctx.quadraticCurveTo((tip.tipX + endX) / 2, Math.min(tip.tipY, endY) + sag, endX, endY);
  ctx.stroke();
  if (!world.fight && lure) {
    // Bobber at the surface point above the lure, lure below it.
    ctx.strokeStyle = 'rgba(240,248,255,0.45)';
    ctx.beginPath(); ctx.moveTo(lure.x, FIELD.waterline + 2); ctx.lineTo(lure.x, lure.y); ctx.stroke();
    ctx.fillStyle = '#e33f2e';
    ctx.beginPath(); ctx.arc(lure.x, FIELD.waterline + 1, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(lure.x, FIELD.waterline - 2, 6, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath(); ctx.arc(lure.x, lure.y, 5, 0, Math.PI * 2); ctx.fill();
    if (world.phase === PHASE_BITE) {
      ctx.font = `bold 30px ${SANS}`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffe14d';
      ctx.strokeStyle = 'rgba(0,0,0,0.55)';
      ctx.lineWidth = 5;
      const bob = Math.sin(world.elapsed * 26) * 3;
      ctx.strokeText('BITE!', lure.x, FIELD.waterline - 44 + bob);
      ctx.fillText('BITE!', lure.x, FIELD.waterline - 44 + bob);
    }
  }
}

function drawShadowAndFightFish(ctx, world) {
  if (world.shadow && world.lure) {
    const s = world.shadow;
    const near = 1 - Math.min(1, Math.hypot(s.x - world.lure.x, s.y - world.lure.y) / 260);
    drawFish(ctx, s.fish, s.x, s.y, 44 + s.fish.weightKg[1] * 7, s.x < world.lure.x ? 1 : -1, { alpha: 0.35 + near * 0.5, wag: world.elapsed * 6 });
  }
  if (world.fight) {
    const f = world.fight;
    // The hooked fish hangs off the rod tip, closing in as distance falls.
    const t = Math.max(0, Math.min(1, f.distance / 460));
    const fx = lerp(FIELD.dockRight + 120, FIELD.width - 180, t) + Math.sin(f.struggle) * 16 * (f.surging > 0 ? 1.6 : 0.7);
    const fy = FIELD.waterline + 66 + t * 190 + Math.cos(f.struggle * 0.8) * 12;
    world.fightX = fx; world.fightY = fy;
    const length = 64 + Math.min(120, f.weightKg * 11);
    drawFish(ctx, f.species, fx, fy, length, fx > FIELD.dockRight + 200 ? -1 : 1, { wag: f.struggle * 2.4 });
    if (f.surging > 0) {
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(fx - length * 0.5 - i * 13, fy + (i - 1) * 8, 7 + i * 4, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(10,26,38,0.88)';
  ctx.strokeStyle = 'rgba(255,214,130,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill(); ctx.stroke();
  ctx.font = `bold 19px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd682';
  ctx.fillText(title, x + 16, y + 30);
}

function drawLogPanel(ctx, world, x, y, w, maxRows) {
  const rows = world.catches.slice(-maxRows);
  const h = 64 + Math.max(1, rows.length) * 24 + 40;
  panel(ctx, x, y, w, h, `CATCH LOG — ${world.catchCount} fish`);
  ctx.font = `14px ${SANS}`;
  let cy = y + 58;
  if (rows.length === 0) {
    ctx.fillStyle = '#cfe3ee';
    ctx.fillText('Nothing in the creel yet.', x + 16, cy);
    cy += 24;
  }
  for (const c of rows) {
    ctx.fillStyle = '#f2f7fa';
    ctx.textAlign = 'left';
    ctx.fillText(c.name, x + 16, cy);
    ctx.textAlign = 'right';
    ctx.fillText(`${c.weightKg.toFixed(2)} kg`, x + w - 76, cy);
    ctx.fillStyle = '#ffd682';
    ctx.fillText(`$${c.price}`, x + w - 14, cy);
    cy += 24;
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = '#a8e07a';
  ctx.font = `bold 15px ${SANS}`;
  ctx.fillText(`Creel: ${world.creelWeight.toFixed(1)} kg — worth $${world.creelValue}`, x + 16, cy + 6);
  return h;
}

function drawShopPanel(ctx, world, x, y, w) {
  const h = 218;
  panel(ctx, x, y, w, h, `DOCK SHOP — purse $${world.money}`);
  ctx.font = `14px ${SANS}`;
  let cy = y + 60;
  UPGRADES.forEach((u, i) => {
    const owned = world.upgrades[u.id];
    ctx.fillStyle = owned ? '#8fd07a' : '#f2f7fa';
    ctx.textAlign = 'left';
    ctx.fillText(`${i + 1}. ${u.name}`, x + 16, cy);
    ctx.textAlign = 'right';
    ctx.fillText(owned ? 'FITTED' : `$${u.cost}`, x + w - 14, cy);
    ctx.fillStyle = '#b9cfdd';
    ctx.textAlign = 'left';
    ctx.font = `12.5px ${SANS}`;
    ctx.fillText(u.blurb, x + 30, cy + 17);
    ctx.font = `14px ${SANS}`;
    cy += 48;
  });
  return h;
}

function drawHud(ctx, world) {
  // Top bar: the clock, the count, the money — the day at a glance.
  ctx.fillStyle = 'rgba(8,20,30,0.72)';
  ctx.fillRect(0, 0, FIELD.width, 46);
  ctx.font = `bold 17px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff';
  const mins = Math.floor(world.timeLeft / 60);
  const secs = Math.floor(world.timeLeft % 60).toString().padStart(2, '0');
  ctx.fillText(`Day ends in ${mins}:${secs}`, 16, 30);
  ctx.fillText(`Catch: ${world.catchCount} fish`, 300, 30);
  ctx.fillStyle = '#ffd682';
  ctx.fillText(`Purse $${world.money}`, 520, 30);
  ctx.fillStyle = '#a8e07a';
  ctx.fillText(`Creel worth $${world.creelValue}`, 680, 30);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'right';
  ctx.fillText('Tab: log & shop', FIELD.width - 16, 30);
  // The day-progress sun track.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(16, 52, 300, 5);
  ctx.fillStyle = '#ffd23e';
  ctx.fillRect(16, 52, 300 * world.dayFraction, 5);
  if (world.phase === PHASE_FIGHT && world.fight) {
    drawTensionGauge(ctx, world);
  }
  // The spoken line of guidance along the bottom.
  ctx.fillStyle = 'rgba(8,20,30,0.78)';
  ctx.fillRect(0, FIELD.height - 40, FIELD.width, 40);
  ctx.font = `15.5px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#eaf4fa';
  ctx.fillText(world.message, FIELD.width / 2, FIELD.height - 15);
  if (world.bannerTimer > 0 && world.banner) {
    ctx.font = `bold 34px ${FONT}`;
    ctx.fillStyle = '#ffe14d';
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = 6;
    ctx.strokeText(world.banner, FIELD.width / 2, 120);
    ctx.fillText(world.banner, FIELD.width / 2, 120);
  }
  if (world.phase === PHASE_AIM && world.charging) {
    ctx.fillStyle = 'rgba(8,20,30,0.8)';
    ctx.beginPath(); ctx.roundRect(520, 66, 240, 26, 8); ctx.fill();
    ctx.fillStyle = world.charge > 0.85 ? '#e3543f' : '#ffd23e';
    ctx.fillRect(528, 73, 224 * world.charge, 12);
    ctx.font = `bold 13px ${SANS}`;
    ctx.fillStyle = '#fff';
    ctx.fillText('CAST POWER', 640, 62 + 4);
  }
}

function drawTensionGauge(ctx, world) {
  const f = world.fight;
  const x = 880; const y = 60; const w = 372; const h = 96;
  panel(ctx, x, y, w, h, `${f.species.name} — ${f.weightKg.toFixed(2)} kg`);
  // Tension bar with its green safe zone and red break zone.
  const bx = x + 16; const bw = w - 32;
  ctx.fillStyle = '#3a4a55';
  ctx.fillRect(bx, y + 44, bw, 16);
  ctx.fillStyle = '#57b24c';
  ctx.fillRect(bx, y + 44, bw * 0.68, 16);
  ctx.fillStyle = '#d94f3d';
  ctx.fillRect(bx + bw * 0.86, y + 44, bw * 0.14, 16);
  const limit = world.upgrades.line ? 118 : 100;
  const tx = bx + bw * Math.min(1, f.tension / limit);
  ctx.fillStyle = '#fff';
  ctx.fillRect(tx - 3, y + 38, 6, 28);
  ctx.font = `bold 13px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillStyle = f.surging > 0 ? '#ff9a7a' : '#cfe3ee';
  const state = f.surging > 0 ? 'IT RUNS — EASE OFF!' : 'Hold to reel, ease off on the run';
  ctx.fillText(`Tension — ${state}`, bx, y + 80);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#fff';
  ctx.fillText(`${Math.max(0, Math.round(f.distance))} of line out`, x + w - 14, y + 80);
}

export function drawWorld(ctx, world, screen) {
  drawSky(ctx, world);
  drawWater(ctx, world);
  // Ambient fish silhouettes drifting in their zones.
  for (const f of world.ambient) {
    drawFish(ctx, f.species, f.x, f.y + Math.sin(f.wobble) * 4, f.size, f.dir, { alpha: 0.4, wag: world.elapsed * 3 + f.wobble });
  }
  drawShadowAndFightFish(ctx, world);
  const tip = drawDockAndAngler(ctx, world);
  drawLineAndLure(ctx, world, tip);
  drawHud(ctx, world);

  if (screen === SCREEN_TITLE || world.phase === PHASE_TITLE) {
    ctx.fillStyle = 'rgba(6,16,26,0.45)';
    ctx.fillRect(0, 46, FIELD.width, FIELD.height - 86);
    ctx.textAlign = 'center';
    ctx.font = `bold 74px ${FONT}`;
    ctx.fillStyle = '#fff7e0';
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 8;
    ctx.strokeText('STILLWATER LEDGER', FIELD.width / 2, 150);
    ctx.fillText('STILLWATER LEDGER', FIELD.width / 2, 150);
    ctx.font = `23px ${FONT}`;
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText('Read the ripple. Fight 12 species on one line. Sell the day before dusk.', FIELD.width / 2, 192);
    // A leaping fish beside the title, on the end of the drawn line.
    drawFish(ctx, SPECIES[11], 950, 210, 120, -1, { wag: 2 });
    ctx.font = `18px ${SANS}`;
    ctx.fillStyle = '#eaf4fa';
    ctx.fillText('Hold mouse: charge cast · Release: throw · Click water: set depth · Click / Space: strike & reel', FIELD.width / 2, FIELD.height - 120);
    ctx.fillText('One day: dawn to dusk, 180 seconds. The golden koi is out there.', FIELD.width / 2, FIELD.height - 92);
    ctx.font = `bold 21px ${SANS}`;
    ctx.fillStyle = '#ffd23e';
    ctx.fillText('CLICK TO START THE DAY', FIELD.width / 2, FIELD.height - 58);
  }

  if (screen === SCREEN_SHOP || world.phase === PHASE_SHOP) {
    drawLogPanel(ctx, world, 60, 90, 540, 8);
    drawShopPanel(ctx, world, 660, 90, 560);
    ctx.font = `15px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#eaf4fa';
    ctx.fillText('Press 1, 2 or 3 to buy — Tab or Esc to go back to the water', FIELD.width / 2, 356);
  }

  if (screen === SCREEN_DUSK || world.phase === PHASE_DUSK) {
    ctx.fillStyle = 'rgba(6,14,24,0.55)';
    ctx.fillRect(0, 46, FIELD.width, FIELD.height - 86);
    const rows = Math.min(10, world.catches.length);
    drawLogPanel(ctx, world, 90, 84, 560, rows);
    panel(ctx, 690, 84, 500, 348, 'DUSK AT THE DOCK');
    ctx.font = `19px ${SANS}`;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f2f7fa';
    let cy = 140;
    const lines = [
      `Fish landed: ${world.catchCount}`,
      `Total weight: ${world.creelWeight.toFixed(1)} kg`,
      `Catch value: $${world.creelValue}`,
      `Escaped: ${world.escaped} · Lines broken: ${world.brokenLines}`,
      `Casts made: ${world.casts}`,
      `Final purse: $${world.money}`,
    ];
    for (const line of lines) { ctx.fillText(line, 716, cy); cy += 34; }
    const best = world.catches.reduce((a, c) => (a && a.weightKg >= c.weightKg ? a : c), null);
    ctx.fillStyle = '#ffd682';
    ctx.font = `bold 19px ${SANS}`;
    if (best) ctx.fillText(`Best fish: ${best.name}, ${best.weightKg.toFixed(2)} kg`, 716, cy + 6);
    ctx.font = `17px ${SANS}`;
    ctx.fillStyle = '#eaf4fa';
    ctx.fillText('Press R to fish another day', 716, cy + 44);
  }
}
