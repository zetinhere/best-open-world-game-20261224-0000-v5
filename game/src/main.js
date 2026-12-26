// main.js — NORTHLIGHT: The Aurora Sled Run. Game state, input and rules.
// One job: run the open world. Geography in world.js, story in quests.js,
// painting in render.js / sprites.js / ui.js, sound in audio.js.
//
// You are the musher of Frostmere fjord. The aurora has gone dark: talk to
// Elder Maren, gather six ember crystals from the ice, light the four
// aurora braziers by dog sled, fetch sky lanterns from the lighthouse
// keeper, and release them at the Summit Shrine to bring the light home.

import { WORLD, VIEW, onIce, buildCrystals, buildBraziers, buildBells, buildNpcs, buildCabins, scatterNature, paintTerrain, mulberry } from './world.js';
import { DIALOGS, objectiveFor } from './quests.js';
import { AuroraAudio } from './audio.js';
import { drawScene } from './render.js';
import { drawHud, drawFullMap, drawTitle, drawDialog, drawPause, drawWin } from './ui.js';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
const audio = new AuroraAudio();
const rng = mulberry(90210);

const nature = scatterNature();
const state = {
  mode: 'title', // title | play | pause | win
  t: 0, playTime: 0,
  quest: 0, crystalCount: 0, litCount: 0, bellCount: 0,
  aurora: 0.18,
  player: { x: 800, y: 2400, dir: 1, heading: 0, walkPhase: 0, moving: false },
  sled: { x: 990, y: 2430, ang: -0.5, speed: 0, ridden: false, moving: false },
  cam: { x: 300, y: 1750 },
  crystals: buildCrystals(),
  braziers: buildBraziers(),
  bells: buildBells(),
  npcs: buildNpcs(),
  cabins: buildCabins(),
  nature,
  terrain: paintTerrain(nature),
  dialog: null, dialogNpc: null,
  prompt: null, toast: null, holdProgress: 0,
  showMap: false, waypoint: null,
  tracks: [], lanterns: [], trackTimer: 0, stepTimer: 0,
  snow: Array.from({ length: 170 }, () => ({
    x: rng() * VIEW.w, y: rng() * VIEW.h, r: 1 + rng() * 2.6,
    fall: 34 + rng() * 70, drift: rng() * Math.PI * 2, alpha: 0.35 + rng() * 0.6,
  })),
  reindeer: Array.from({ length: 7 }, (_, i) => ({
    x: 1580 + rng() * 380, y: 880 + rng() * 190, dir: rng() < 0.5 ? -1 : 1,
    phase: rng() * 9, grazing: i % 3 === 0, timer: rng() * 5, homeX: 1750, homeY: 950,
  })),
  foxes: [
    { x: 1250, y: 1450, dir: 1, phase: 0, timer: 0, homeX: 1300, homeY: 1400 },
    { x: 3050, y: 2250, dir: -1, phase: 2, timer: 0, homeX: 3050, homeY: 2250 },
    { x: 760, y: 2620, dir: 1, phase: 4, timer: 0, homeX: 760, homeY: 2620 },
  ],
  ravens: Array.from({ length: 5 }, (_, i) => ({
    cx: 1900 + i * 420, cy: 520 + (i % 3) * 130, r: 130 + i * 26,
    speed: 0.14 + i * 0.02, phase: i * 1.7, x: 0, y: 0,
  })),
  shotMode: false, frozenCam: false,
};
for (const npc of state.npcs) { npc.dir = 1; npc.walkPhase = 0; npc.timer = rng() * 4; npc.tx = npc.x; npc.ty = npc.y; }

const keys = new Set();
let interactQueued = false;

function toast(text, seconds = 4.2) {
  state.toast = { text, until: state.t + seconds };
}

function nearest(list, maxDist, filter = () => true) {
  let best = null, bestD = maxDist;
  for (const item of list) {
    if (!filter(item)) continue;
    const d = Math.hypot(item.x - state.player.x, item.y - state.player.y);
    if (d < bestD) { bestD = d; best = item; }
  }
  return best;
}

function openDialog(npc) {
  const dialog = DIALOGS[npc.id];
  state.dialog = { name: dialog.name, role: dialog.role, lines: dialog.lines, index: 0 };
  state.dialogNpc = npc.id;
  audio.talk();
}

function closeDialog() {
  const who = state.dialogNpc;
  state.dialog = null; state.dialogNpc = null;
  if (who === 'maren' && state.quest === 0) {
    state.quest = state.crystalCount >= 6 ? 2 : 1;
    toast(state.quest === 2
      ? 'You already carry six crystals — light the four braziers!'
      : 'Quest updated: gather six ember crystals from the ice');
    audio.brazier();
  }
  if (who === 'finn' && state.quest === 3) {
    state.quest = 4;
    toast('Sky lanterns received — climb to the Summit Shrine, far north');
    audio.bell();
  }
}

function advanceDialog() {
  if (!state.dialog) return;
  if (state.dialog.index < state.dialog.lines.length - 1) {
    state.dialog.index++;
    audio.talk();
  } else closeDialog();
}

function lightBrazier(brazier) {
  if (state.quest < 2) {
    toast('The bowl is cold. Elder Maren said ember crystals first.');
    return;
  }
  brazier.lit = true;
  state.litCount++;
  audio.brazier();
  if (state.litCount >= 4) {
    state.quest = 3;
    toast('All four braziers burn green! Visit Keeper Finn at the lighthouse');
  } else {
    toast(`${brazier.name} lit — the aurora strengthens (${state.litCount}/4)`);
  }
}

function releaseLanterns() {
  state.quest = 5;
  state.mode = 'win';
  state.holdProgress = 0;
  for (let i = 0; i < 90; i++) {
    state.lanterns.push({
      x: 2300 + (rng() - 0.5) * 700, y: 430 - rng() * 60,
      vy: 26 + rng() * 42, phase: rng() * 9,
    });
  }
  audio.win();
}

// What pressing E would do right now, and the prompt that advertises it.
function currentInteraction() {
  if (state.dialog) return { kind: 'dialog', prompt: null };
  const brazier = nearest(state.braziers, 125, (b) => !b.lit);
  if (brazier) return { kind: 'brazier', target: brazier, prompt: `E — light the ${brazier.name}` };
  if (state.quest === 4 && Math.hypot(state.player.x - 2300, state.player.y - 430) < 150) {
    return { kind: 'shrine', prompt: 'Hold E — release the sky lanterns' };
  }
  const npc = nearest(state.npcs, 105);
  if (npc) return { kind: 'npc', target: npc, prompt: `E — talk to ${npc.name}` };
  return { kind: null, prompt: null };
}

function doInteract() {
  const action = currentInteraction();
  if (action.kind === 'dialog') advanceDialog();
  else if (action.kind === 'brazier') lightBrazier(action.target);
  else if (action.kind === 'npc') openDialog(action.target);
}

function toggleSled() {
  if (state.sled.ridden) {
    state.sled.ridden = false;
    state.sled.speed = 0;
    state.player.x = state.sled.x - Math.cos(state.sled.ang) * 90;
    state.player.y = state.sled.y - Math.sin(state.sled.ang) * 90 + 30;
    toast('You step off the runners. The dogs wait, steaming in the cold.');
  } else if (Math.hypot(state.player.x - state.sled.x, state.player.y - state.sled.y) < 170) {
    state.sled.ridden = true;
    audio.mount();
    toast('Mush! W/S speed, A/D steer — the team knows the trails');
  }
}

function collectChecks() {
  for (const crystal of state.crystals) {
    if (!crystal.taken && Math.hypot(crystal.x - state.player.x, crystal.y - state.player.y) < 58) {
      crystal.taken = true;
      state.crystalCount++;
      audio.crystal(state.crystalCount);
      if (state.quest === 1 && state.crystalCount >= 6) {
        state.quest = 2;
        toast('Six ember crystals! Now light the four aurora braziers');
      } else {
        toast(`Ember crystal from the ${crystal.where} (${state.crystalCount}/6)`);
      }
    }
  }
  for (const bell of state.bells) {
    if (!bell.taken && Math.hypot(bell.x - state.player.x, bell.y - state.player.y) < 52) {
      bell.taken = true;
      state.bellCount++;
      audio.bell();
      toast(`Silver bell found (${state.bellCount}/24) — the reindeer look up`);
    }
  }
}

const COLLIDERS = [
  ...state.cabins.map((c) => ({ x: c.x, y: c.y - 30, r: 74 * c.s })),
  { x: 4200, y: 2320, r: 52 }, { x: 1180, y: 1600, r: 46 },
  { x: 3650, y: 540, r: 120 }, { x: 3350, y: 380, r: 110 },
];
function collide(p, radius) {
  for (const c of COLLIDERS) {
    const dx = p.x - c.x, dy = p.y - c.y;
    const d = Math.hypot(dx, dy), min = c.r + radius;
    if (d > 0.01 && d < min) { p.x = c.x + (dx / d) * min; p.y = c.y + (dy / d) * min; }
  }
  p.x = Math.max(70, Math.min(WORLD.w - 70, p.x));
  p.y = Math.max(310, Math.min(WORLD.h - 60, p.y));
}

function updatePlayer(dt) {
  const p = state.player;
  if (state.sled.ridden) {
    const sled = state.sled;
    const throttle = (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0);
    const steer = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
    const topSpeed = onIce(sled.x, sled.y) ? 560 : 470;
    sled.speed += throttle * 340 * dt;
    sled.speed -= sled.speed * (throttle === 0 ? 0.55 : 0.12) * dt;
    sled.speed = Math.max(-90, Math.min(topSpeed, sled.speed));
    if (Math.abs(sled.speed) > 8) sled.ang += steer * 1.55 * dt * Math.sign(sled.speed) * Math.min(1, Math.abs(sled.speed) / 220 + 0.35);
    sled.x += Math.cos(sled.ang) * sled.speed * dt;
    sled.y += Math.sin(sled.ang) * sled.speed * dt;
    collide(sled, 30);
    sled.moving = Math.abs(sled.speed) > 25;
    p.x = sled.x - Math.cos(sled.ang) * 72;
    p.y = sled.y - Math.sin(sled.ang) * 72;
    p.heading = sled.ang;
    p.dir = Math.cos(sled.ang) >= 0 ? 1 : -1;
    p.moving = sled.moving;
  } else {
    let mx = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
    let my = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
    const len = Math.hypot(mx, my);
    p.moving = len > 0 && !state.dialog;
    if (p.moving) {
      mx /= len; my /= len;
      const run = keys.has('shift') ? 1.5 : 1;
      const speed = 235 * run * (onIce(p.x, p.y) ? 1.18 : 1);
      p.x += mx * speed * dt;
      p.y += my * speed * dt;
      p.heading = Math.atan2(my, mx);
      if (mx !== 0) p.dir = mx > 0 ? 1 : -1;
      p.walkPhase += dt * (keys.has('shift') ? 13 : 9.5);
      collide(p, 20);
    }
    state.sled.moving = false;
  }
  // Footstep / runner sounds and snow tracks.
  if (p.moving) {
    state.stepTimer -= dt;
    if (state.stepTimer <= 0) {
      state.stepTimer = state.sled.ridden ? 0.34 : 0.3;
      audio.step(state.sled.ridden);
    }
    state.trackTimer -= dt;
    if (state.trackTimer <= 0) {
      state.trackTimer = 0.07;
      const src = state.sled.ridden ? state.sled : p;
      state.tracks.push({ x: src.x, y: src.y + 8, ang: p.heading, life: 9 });
      if (state.tracks.length > 420) state.tracks.splice(0, state.tracks.length - 420);
    }
  }
}

function updateAnimals(dt) {
  for (const deer of state.reindeer) {
    deer.timer -= dt;
    if (deer.timer <= 0) {
      deer.timer = 2.5 + rng() * 4;
      deer.grazing = rng() < 0.45;
      deer.tx = deer.homeX + (rng() - 0.5) * 560;
      deer.ty = deer.homeY + (rng() - 0.5) * 300;
    }
    if (!deer.grazing && deer.tx !== undefined) {
      const dx = deer.tx - deer.x, dy = deer.ty - deer.y, d = Math.hypot(dx, dy);
      if (d > 12) {
        deer.x += (dx / d) * 52 * dt; deer.y += (dy / d) * 52 * dt;
        deer.dir = dx >= 0 ? 1 : -1; deer.phase += dt * 7;
      }
    }
  }
  for (const fox of state.foxes) {
    fox.timer -= dt;
    if (fox.timer <= 0) {
      fox.timer = 3 + rng() * 4;
      fox.tx = fox.homeX + (rng() - 0.5) * 700;
      fox.ty = fox.homeY + (rng() - 0.5) * 420;
    }
    const dx = (fox.tx ?? fox.x) - fox.x, dy = (fox.ty ?? fox.y) - fox.y, d = Math.hypot(dx, dy);
    if (d > 14) {
      fox.x += (dx / d) * 105 * dt; fox.y += (dy / d) * 105 * dt;
      fox.dir = dx >= 0 ? 1 : -1; fox.phase += dt * 12;
    }
  }
  for (const raven of state.ravens) {
    const a = state.t * raven.speed + raven.phase;
    raven.x = raven.cx + Math.cos(a) * raven.r;
    raven.y = raven.cy + Math.sin(a) * raven.r * 0.42;
  }
  for (const npc of state.npcs) {
    if (!npc.wander || state.dialogNpc === npc.id) { npc.walkPhase = 0; continue; }
    npc.timer -= dt;
    if (npc.timer <= 0) {
      npc.timer = 3 + rng() * 5;
      npc.tx = npc.homeX + (rng() - 0.5) * npc.wander * 2;
      npc.ty = npc.homeY + (rng() - 0.5) * npc.wander * 1.2;
    }
    const dx = npc.tx - npc.x, dy = npc.ty - npc.y, d = Math.hypot(dx, dy);
    if (d > 10) {
      npc.x += (dx / d) * 58 * dt; npc.y += (dy / d) * 58 * dt;
      npc.dir = dx >= 0 ? 1 : -1; npc.walkPhase += dt * 8;
    } else npc.walkPhase = 0;
  }
}

function update(dt) {
  state.t += dt;
  // Snowfall drifts with the polar wind.
  for (const flake of state.snow) {
    flake.y += flake.fall * dt;
    flake.x += Math.sin(state.t * 1.3 + flake.drift) * 26 * dt + 14 * dt;
    if (flake.y > VIEW.h + 4) { flake.y = -4; flake.x = rng() * VIEW.w; }
    if (flake.x > VIEW.w + 4) flake.x = -4;
  }
  for (const track of state.tracks) track.life -= dt;
  state.tracks = state.tracks.filter((tr) => tr.life > 0);
  for (const lamp of state.lanterns) {
    lamp.y -= lamp.vy * dt;
    lamp.x += Math.sin(state.t * 1.4 + lamp.phase) * 22 * dt;
  }
  const targetAurora = Math.min(1, 0.18 + state.litCount * 0.17 + (state.quest >= 5 ? 0.3 : 0));
  state.aurora += (targetAurora - state.aurora) * Math.min(1, dt * 0.7);
  audio.tick(dt, state.aurora);
  if (state.shotMode) return; // staged screenshots: world holds its pose

  if (state.mode === 'play') {
    state.playTime += dt;
    if (interactQueued) { interactQueued = false; doInteract(); }
    updatePlayer(dt);
    collectChecks();
    // Holding E at the shrine releases the lanterns.
    const action = currentInteraction();
    state.prompt = action.prompt;
    if (!state.prompt && !state.sled.ridden &&
        Math.hypot(state.player.x - state.sled.x, state.player.y - state.sled.y) < 170) {
      state.prompt = 'F — take the dog sled';
    }
    if (action.kind === 'shrine' && keys.has('e')) {
      state.holdProgress += dt / 2.2;
      if (state.holdProgress >= 1) releaseLanterns();
    } else {
      state.holdProgress = Math.max(0, state.holdProgress - dt * 1.6);
    }
    if (state.waypoint && Math.hypot(state.waypoint.x - state.player.x, state.waypoint.y - state.player.y) < 46) {
      state.waypoint = null;
      toast('Waypoint reached');
      audio.pluck(4);
    }
  }
  updateAnimals(dt);
  // Camera glides after the sled, looking a little way ahead of the team.
  if (!state.frozenCam) {
    const lookX = state.sled.ridden ? Math.cos(state.sled.ang) * 110 : 0;
    const lookY = state.sled.ridden ? Math.sin(state.sled.ang) * 70 : 0;
    const tx = state.player.x + lookX - VIEW.w / 2;
    const ty = state.player.y + lookY - VIEW.h / 2;
    const k = Math.min(1, dt * 4.2);
    state.cam.x += (tx - state.cam.x) * k;
    state.cam.y += (ty - state.cam.y) * k;
    state.cam.x = Math.max(-90, Math.min(WORLD.w - VIEW.w + 90, state.cam.x));
    state.cam.y = Math.max(-90, Math.min(WORLD.h - VIEW.h + 90, state.cam.y));
  }
}

function draw() {
  const objective = objectiveFor(state);
  if (state.mode === 'title') { drawTitle(g, state); return; }
  drawScene(g, state, objective);
  if (state.waypoint) { // mouse-set waypoint marker
    const wx = state.waypoint.x - state.cam.x, wy = state.waypoint.y - state.cam.y;
    g.strokeStyle = '#ffffff'; g.lineWidth = 4;
    g.beginPath();
    g.moveTo(wx - 13, wy - 13); g.lineTo(wx + 13, wy + 13);
    g.moveTo(wx + 13, wy - 13); g.lineTo(wx - 13, wy + 13);
    g.stroke();
    g.strokeStyle = '#2a7f9e';
    g.beginPath(); g.arc(wx, wy, 22 + Math.sin(state.t * 5) * 3, 0, Math.PI * 2); g.stroke();
  }
  drawHud(g, state, objective);
  if (state.dialog) drawDialog(g, state);
  if (state.showMap) drawFullMap(g, state, objective);
  if (state.mode === 'pause') drawPause(g, state);
  if (state.mode === 'win') drawWin(g, state);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

// ---- Input ---------------------------------------------------------------
window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  audio.ensure();
  if (state.mode === 'title' && (key === 'enter' || key === ' ')) { state.mode = 'play'; return; }
  if (state.mode === 'win' && key === 'enter') { state.mode = 'play'; toast('Free roam — 24 silver bells hide across Frostmere'); return; }
  if (key === 'm' && (state.mode === 'play')) state.showMap = !state.showMap;
  if (key === 'escape') {
    if (state.showMap) state.showMap = false;
    else if (state.mode === 'play') state.mode = 'pause';
    else if (state.mode === 'pause') state.mode = 'play';
  }
  if (key === 'p') {
    if (state.mode === 'play') state.mode = 'pause';
    else if (state.mode === 'pause') state.mode = 'play';
  }
  if (state.mode !== 'play') return;
  keys.add(key);
  if (key === 'e' && !event.repeat) interactQueued = true;
  if (key === 'f' && !event.repeat && !state.dialog) toggleSled();
});
window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));
window.addEventListener('blur', () => keys.clear());

canvas.addEventListener('pointerdown', (event) => {
  audio.ensure();
  if (state.mode === 'title') { state.mode = 'play'; return; }
  if (state.mode === 'win') { state.mode = 'play'; return; }
  if (state.mode !== 'play') return;
  if (state.dialog) { advanceDialog(); return; }
  const rect = canvas.getBoundingClientRect();
  const cx = ((event.clientX - rect.left) / rect.width) * VIEW.w;
  const cy = ((event.clientY - rect.top) / rect.height) * VIEW.h;
  state.waypoint = { x: state.cam.x + cx, y: state.cam.y + cy };
  toast('Waypoint set — the white cross marks your mark');
});

// ---- Screenshot staging (?shot=cover|map|village|win) ---------------------
// Real renders of the game's own code, posed at story beats for the dossier.
function stageShot(name) {
  state.shotMode = true;
  state.frozenCam = true;
  state.mode = 'play';
  state.t = 14.6;
  const giveCrystals = () => { state.crystals.forEach((c) => { c.taken = true; }); state.crystalCount = 6; };
  if (name === 'cover') {
    state.quest = 2; giveCrystals();
    state.braziers[1].lit = true; state.braziers[3].lit = true; state.litCount = 2;
    state.aurora = 0.62; state.bellCount = 5;
    state.sled.x = 1980; state.sled.y = 1010; state.sled.ang = -0.22;
    state.sled.ridden = true; state.sled.moving = true; state.sled.speed = 380;
    state.player.x = state.sled.x - Math.cos(state.sled.ang) * 72;
    state.player.y = state.sled.y - Math.sin(state.sled.ang) * 72;
    state.player.heading = state.sled.ang; state.player.dir = 1;
    state.cam.x = 1430; state.cam.y = 520;
    toast('Fjordgate Brazier lit — the aurora strengthens (2/4)', 999);
  } else if (name === 'map') {
    state.quest = 2; giveCrystals();
    state.braziers[0].lit = true; state.braziers[1].lit = true; state.litCount = 2;
    state.aurora = 0.62; state.bellCount = 5;
    state.sled.x = 2350; state.sled.y = 1750; state.sled.ang = -0.3; state.sled.ridden = true;
    state.player.x = 2282; state.player.y = 1772; state.player.heading = -0.3;
    state.cam.x = 1710; state.cam.y = 1390;
    state.showMap = true;
  } else if (name === 'village') {
    state.quest = 1; state.crystalCount = 2;
    state.crystals[2].taken = true; state.crystals[4].taken = true;
    state.aurora = 0.3; state.bellCount = 2;
    state.player.x = 1052; state.player.y = 2108; state.player.dir = -1; state.player.heading = Math.PI;
    state.sled.x = 1130; state.sled.y = 2340; state.sled.ang = -0.35;
    state.cam.x = 320; state.cam.y = 1752;
    const petra = state.npcs.find((n) => n.id === 'petra');
    petra.x = 838; petra.y = 2212; petra.dir = 1;
    openDialog(petra);
  } else if (name === 'win') {
    state.quest = 5; giveCrystals();
    state.braziers.forEach((b) => { b.lit = true; }); state.litCount = 4;
    state.aurora = 1; state.bellCount = 11; state.playTime = 754;
    state.player.x = 2300; state.player.y = 512; state.player.dir = 1;
    state.sled.x = 2130; state.sled.y = 590; state.sled.ang = 0.25;
    state.cam.x = 1660; state.cam.y = -30;
    for (let i = 0; i < 70; i++) {
      state.lanterns.push({
        x: 2300 + (rng() - 0.5) * 980, y: 470 - rng() * 430,
        vy: 22 + rng() * 34, phase: rng() * 9,
      });
    }
    state.mode = 'win';
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
else {
  state.cam.x = state.player.x - VIEW.w / 2;
  state.cam.y = state.player.y - VIEW.h / 2;
}

// Exposed for headless playtests; harmless in normal play.
window.__northlight = { state, audio, stageShot };

requestAnimationFrame(frame);
