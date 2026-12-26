// render.js — painting one frame of Frostmere.
// One job: terrain, route guide, every entity in depth order, weather and
// the aurora itself. HUD and menus live in ui.js; rules live in main.js.

import { WORLD, VIEW } from './world.js';
import {
  drawPine, drawRock, drawLanternPost, drawCabin, drawMarketStall, drawWindmill,
  drawLighthouse, drawBrazier, drawCrystal, drawBell, drawPerson, drawDogSled,
  drawReindeer, drawFox, drawSignpost, drawStoneCircle, drawIceCave,
  drawWaterfall, drawShrine, drawBoat, drawFishingHut,
} from './sprites.js';

const STALLS = [
  { x: 790, y: 2200, stripe: '#c1272d' }, { x: 1030, y: 2160, stripe: '#2a7f9e' },
  { x: 905, y: 2330, stripe: '#e8b13a' },
];
const SIGNS = [
  { x: 1180, y: 1760, label: 'MIRRORICE →' }, { x: 1420, y: 1280, label: 'STONE CIRCLE' },
  { x: 2350, y: 980, label: 'SUMMIT ↑' }, { x: 3680, y: 760, label: 'ICE CAVE' },
  { x: 3980, y: 2420, label: 'LIGHTHOUSE →' }, { x: 1520, y: 2520, label: 'HOT SPRINGS' },
];
const HUTS = [{ x: 1980, y: 1980 }, { x: 2560, y: 1520 }, { x: 2920, y: 1900 }];
const BOATS = [
  { x: 3780, y: 2720, hull: '#c1272d' }, { x: 3980, y: 2820, hull: '#2a7f9e' },
  { x: 4160, y: 2680, hull: '#e8b13a' },
];

function inView(state, x, y, pad = 220) {
  return x > state.cam.x - pad && x < state.cam.x + VIEW.w + pad &&
         y > state.cam.y - pad && y < state.cam.y + VIEW.h + pad;
}

// The gold route: dotted guide from the player to the current objective,
// with a light column standing over the destination.
export function drawRouteGuide(g, state, objective) {
  const { player, t } = state;
  if (state.quest >= 5) return;
  g.save();
  g.translate(-state.cam.x, -state.cam.y);
  const dx = objective.x - player.x, dy = objective.y - player.y;
  const dist = Math.hypot(dx, dy);
  const dots = Math.min(60, Math.floor(dist / 46));
  for (let i = 1; i <= dots; i++) {
    const px = player.x + (dx * i) / (dots + 1);
    const py = player.y + (dy * i) / (dots + 1) + Math.sin(t * 4 - i * 0.7) * 4;
    const pulse = 0.55 + Math.sin(t * 5 - i * 0.8) * 0.35;
    g.fillStyle = `rgba(255,196,60,${pulse})`;
    g.beginPath(); g.arc(px, py, 7, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,246,220,0.9)';
    g.beginPath(); g.arc(px, py, 3, 0, Math.PI * 2); g.fill();
  }
  if (inView(state, objective.x, objective.y, 60)) {
    const beam = g.createLinearGradient(0, objective.y - 260, 0, objective.y);
    beam.addColorStop(0, 'rgba(255,205,80,0)');
    beam.addColorStop(1, 'rgba(255,205,80,0.45)');
    g.fillStyle = beam;
    g.fillRect(objective.x - 17, objective.y - 260, 34, 260);
    g.strokeStyle = 'rgba(255,196,60,0.95)'; g.lineWidth = 4;
    const ring = 40 + Math.sin(t * 4) * 7;
    g.beginPath(); g.ellipse(objective.x, objective.y + 6, ring, ring * 0.36, 0, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#ffc43c';
    const bobY = objective.y - 118 + Math.sin(t * 3.4) * 8;
    g.beginPath();
    g.moveTo(objective.x - 17, bobY); g.lineTo(objective.x + 17, bobY); g.lineTo(objective.x, bobY + 26);
    g.closePath(); g.fill();
  }
  g.restore();
}

export function drawScene(g, state, objective) {
  const { cam, t } = state;
  g.clearRect(0, 0, VIEW.w, VIEW.h);
  // Terrain window blitted from the pre-painted fjord.
  const sx = Math.max(0, Math.min(WORLD.w - VIEW.w, cam.x));
  const sy = Math.max(0, Math.min(WORLD.h - VIEW.h, cam.y));
  g.drawImage(state.terrain, sx, sy, VIEW.w, VIEW.h, sx - cam.x, sy - cam.y, VIEW.w, VIEW.h);
  if (cam.x < 0 || cam.y < 0 || cam.x + VIEW.w > WORLD.w || cam.y + VIEW.h > WORLD.h) {
    g.fillStyle = '#a9c6e2'; // beyond the fjord: endless snow haze
    if (cam.x < 0) g.fillRect(0, 0, -cam.x, VIEW.h);
    if (cam.y < 0) g.fillRect(0, 0, VIEW.w, -cam.y);
    if (cam.x + VIEW.w > WORLD.w) g.fillRect(WORLD.w - cam.x, 0, VIEW.w, VIEW.h);
    if (cam.y + VIEW.h > WORLD.h) g.fillRect(0, WORLD.h - cam.y, VIEW.w, VIEW.h);
  }

  g.save();
  g.translate(-cam.x, -cam.y);

  // Sled runner tracks and footprints pressed into the snow.
  g.strokeStyle = 'rgba(110,140,185,0.5)'; g.lineWidth = 4; g.lineCap = 'round';
  for (const track of state.tracks) {
    if (!inView(state, track.x, track.y, 40)) continue;
    g.globalAlpha = Math.min(0.8, track.life / 6);
    g.beginPath(); g.moveTo(track.x, track.y);
    g.lineTo(track.x - Math.cos(track.ang) * 26, track.y - Math.sin(track.ang) * 26); g.stroke();
  }
  g.globalAlpha = 1;

  // Steam curling off the hot springs.
  if (inView(state, 1500, 2750, 320)) {
    for (let i = 0; i < 14; i++) {
      const ph = (t * 0.14 + i / 14) % 1;
      const px = 1430 + (i % 5) * 42 + Math.sin(ph * 7 + i) * 22;
      g.fillStyle = `rgba(255,255,255,${0.42 * (1 - ph)})`;
      g.beginPath(); g.arc(px, 2740 - ph * 190, 13 + ph * 30, 0, Math.PI * 2); g.fill();
    }
  }
  g.restore();

  drawRouteGuide(g, state, objective);

  // Everything standing on the snow, painted back-to-front by ground depth.
  const drawables = [];
  const add = (y, fn) => drawables.push({ y, fn });
  for (const pine of state.nature.pines) {
    if (inView(state, pine.x, pine.y, 130)) add(pine.y, () => drawPine(g, pine.x, pine.y, pine.s, pine.hue));
  }
  for (const rock of state.nature.rocks) {
    if (inView(state, rock.x, rock.y, 90)) add(rock.y, () => drawRock(g, rock.x, rock.y, rock.s, rock.rot));
  }
  for (const post of state.nature.posts) {
    if (inView(state, post.x, post.y, 90)) add(post.y, () => drawLanternPost(g, post.x, post.y, t));
  }
  for (const cabin of state.cabins) {
    if (inView(state, cabin.x, cabin.y, 240)) add(cabin.y, () => drawCabin(g, cabin, t));
  }
  for (const stall of STALLS) if (inView(state, stall.x, stall.y, 160)) add(stall.y, () => drawMarketStall(g, stall.x, stall.y, stall.stripe, t));
  for (const sign of SIGNS) if (inView(state, sign.x, sign.y, 140)) add(sign.y, () => drawSignpost(g, sign.x, sign.y, sign.label));
  for (const hut of HUTS) if (inView(state, hut.x, hut.y, 170)) add(hut.y, () => drawFishingHut(g, hut.x, hut.y));
  for (const boat of BOATS) if (inView(state, boat.x, boat.y, 220)) add(boat.y, () => drawBoat(g, boat.x, boat.y, boat.hull, t));
  if (inView(state, 1180, 1620, 320)) add(1620, () => drawWindmill(g, 1180, 1620, t, state.aurora));
  if (inView(state, 4200, 2350, 620)) add(2350, () => drawLighthouse(g, 4200, 2350, t));
  if (inView(state, 1300, 1200, 300)) add(1200, () => drawStoneCircle(g, 1300, 1200, t));
  if (inView(state, 3650, 560, 420)) add(560, () => drawIceCave(g, 3650, 560, t));
  if (inView(state, 3350, 380, 420)) add(380, () => drawWaterfall(g, 3350, 380, t));
  if (inView(state, 2300, 430, 380)) add(430, () => drawShrine(g, 2300, 430, t, state.quest >= 5));
  for (const b of state.braziers) if (inView(state, b.x, b.y, 320)) add(b.y, () => drawBrazier(g, b, t));
  for (const c of state.crystals) if (!c.taken && inView(state, c.x, c.y, 120)) add(c.y, () => drawCrystal(g, c.x, c.y, t));
  for (const bell of state.bells) if (!bell.taken && inView(state, bell.x, bell.y, 90)) add(bell.y, () => drawBell(g, bell.x, bell.y, t));
  for (const deer of state.reindeer) {
    if (inView(state, deer.x, deer.y, 180)) add(deer.y, () => drawReindeer(g, deer.x, deer.y, deer.dir, deer.phase, deer.grazing));
  }
  for (const fox of state.foxes) {
    if (inView(state, fox.x, fox.y, 140)) add(fox.y, () => drawFox(g, fox.x, fox.y, fox.dir, fox.phase));
  }
  for (const npc of state.npcs) {
    if (inView(state, npc.x, npc.y, 160)) {
      add(npc.y, () => drawPerson(g, npc.x, npc.y, npc.coat, npc.dir || 1, npc.walkPhase || 0,
        { t, name: npc.name, scarf: '#f4ead8' }));
    }
  }
  add(state.sled.y, () => drawDogSled(g, state.sled, t, state.sled.moving));
  if (!state.sled.ridden) {
    add(state.player.y, () => drawPerson(g, state.player.x, state.player.y, '#c1272d',
      state.player.dir, state.player.walkPhase, { t, lantern: true, scarf: '#ffd873', scale: 1.12 }));
  }
  drawables.sort((a, b) => a.y - b.y);
  g.save();
  g.translate(-cam.x, -cam.y);
  for (const d of drawables) d.fn();

  // Sky lanterns drifting up after the release.
  for (const lamp of state.lanterns) {
    const glow = g.createRadialGradient(lamp.x, lamp.y, 2, lamp.x, lamp.y, 58);
    glow.addColorStop(0, 'rgba(255,205,110,0.75)'); glow.addColorStop(1, 'rgba(255,205,110,0)');
    g.fillStyle = glow; g.beginPath(); g.arc(lamp.x, lamp.y, 58, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffb84d';
    g.beginPath(); g.ellipse(lamp.x, lamp.y, 15, 19, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff0c8';
    g.beginPath(); g.ellipse(lamp.x, lamp.y + 4, 8, 10, 0, 0, Math.PI * 2); g.fill();
  }
  // Ravens circling the ridge.
  g.strokeStyle = 'rgba(24,30,44,0.9)'; g.lineWidth = 3.4; g.lineCap = 'round';
  for (const raven of state.ravens) {
    const flap = Math.sin(t * 9 + raven.phase) * 7;
    g.beginPath();
    g.moveTo(raven.x - 17, raven.y - flap); g.quadraticCurveTo(raven.x - 6, raven.y + 3, raven.x, raven.y);
    g.quadraticCurveTo(raven.x + 6, raven.y + 3, raven.x + 17, raven.y - flap);
    g.stroke();
  }
  g.restore();

  drawAuroraAndWeather(g, state);
}

// The aurora curtains, night tint, falling snow and vignette — screen space,
// so the sky always crowns the frame however far the sled has run.
export function drawAuroraAndWeather(g, state) {
  const { t, aurora } = state;
  // Deep polar-night tint at the edges; lanterns and braziers punch through.
  const tint = g.createRadialGradient(640, 360, 300, 640, 360, 860);
  tint.addColorStop(0, 'rgba(16,42,86,0)');
  tint.addColorStop(1, `rgba(12,30,72,${0.34 - aurora * 0.08})`);
  g.fillStyle = tint; g.fillRect(0, 0, VIEW.w, VIEW.h);

  // Stars in the upper sky band.
  g.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 90; i++) {
    const sx = (i * 173) % VIEW.w, sy = (i * 97) % 190;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.6 + i * 2.3));
    g.globalAlpha = tw * (0.35 + aurora * 0.6);
    g.fillRect(sx, sy, 2.4, 2.4);
  }
  g.globalAlpha = 1;

  // A deepening sky band so the aurora reads against bright snow.
  const skyBand = g.createLinearGradient(0, 0, 0, 205);
  skyBand.addColorStop(0, `rgba(8,26,58,${0.42 + aurora * 0.18})`);
  skyBand.addColorStop(1, 'rgba(8,26,58,0)');
  g.fillStyle = skyBand; g.fillRect(0, 0, VIEW.w, 205);

  // Three aurora curtains rippling across the top of the sky.
  const curtains = [
    { base: 26, amp: 34, col: '90,255,170', alpha: 0.52 },
    { base: 66, amp: 44, col: '110,210,255', alpha: 0.40 },
    { base: 108, amp: 52, col: '195,140,255', alpha: 0.32 },
  ];
  for (const [ci, curtain] of curtains.entries()) {
    const strength = (0.35 + aurora * 0.95) * curtain.alpha;
    const grad = g.createLinearGradient(0, 0, 0, 250);
    grad.addColorStop(0, `rgba(${curtain.col},${strength})`);
    grad.addColorStop(1, `rgba(${curtain.col},0)`);
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(0, 0);
    for (let x = 0; x <= VIEW.w; x += 32) {
      const y = curtain.base + Math.sin(x / 260 + t * 0.55 + ci * 2.1) * curtain.amp
        + Math.sin(x / 97 - t * 0.9 + ci) * 13;
      g.lineTo(x, Math.max(4, y + 62));
    }
    g.lineTo(VIEW.w, 0); g.closePath(); g.fill();
    // Bright lower edge of the curtain.
    g.strokeStyle = `rgba(${curtain.col},${strength * 0.9})`;
    g.lineWidth = 3;
    g.beginPath();
    for (let x = 0; x <= VIEW.w; x += 32) {
      const y = curtain.base + 62 + Math.sin(x / 260 + t * 0.55 + ci * 2.1) * curtain.amp
        + Math.sin(x / 97 - t * 0.9 + ci) * 13;
      x === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.stroke();
  }

  // Falling snow, two depths.
  for (const flake of state.snow) {
    g.fillStyle = `rgba(255,255,255,${flake.alpha})`;
    g.beginPath(); g.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2); g.fill();
  }

  // Vignette to hold the eye on the sled.
  const vig = g.createRadialGradient(640, 360, 430, 640, 360, 880);
  vig.addColorStop(0, 'rgba(6,16,34,0)'); vig.addColorStop(1, 'rgba(6,16,34,0.34)');
  g.fillStyle = vig; g.fillRect(0, 0, VIEW.w, VIEW.h);
}
