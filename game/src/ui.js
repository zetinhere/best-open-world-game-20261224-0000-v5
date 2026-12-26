// ui.js — everything drawn over the world of NORTHLIGHT.
// One job: quest panel, compass, minimap, full labelled map, title, dialog,
// pause and win overlays. Big, high-contrast text: readable at a glance.

import { WORLD, VIEW, LANDMARKS, TRAILS, LAKE } from './world.js';
import { QUEST_TITLE, stageLabel } from './quests.js';

function panel(g, x, y, w, h, radius = 14) {
  g.fillStyle = 'rgba(9,24,44,0.82)';
  g.beginPath(); g.roundRect(x, y, w, h, radius); g.fill();
  g.strokeStyle = 'rgba(140,220,255,0.45)'; g.lineWidth = 2; g.stroke();
}

function text(g, str, x, y, size, colour = '#eaf4ff', align = 'left', weight = 'bold') {
  g.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  g.textAlign = align; g.fillStyle = colour;
  g.fillText(str, x, y);
}

export function drawHud(g, state, objective) {
  // Quest panel, top-left: the task is never in doubt.
  panel(g, 18, 16, 436, 104);
  text(g, `★ ${QUEST_TITLE.toUpperCase()}`, 38, 48, 21, '#8ce8b0');
  text(g, objective.text, 38, 80, 19.5, '#ffffff');
  const dist = Math.round(Math.hypot(objective.x - state.player.x, objective.y - state.player.y));
  text(g, state.quest >= 5 ? stageLabel(state) : `${dist} m · follow the gold route`, 38, 106, 16, '#ffd873', 'left', 'normal');

  // Counters, top-right: crystals, braziers, bells.
  panel(g, VIEW.w - 330, 16, 312, 56);
  text(g, `◆ ${state.crystalCount}/6`, VIEW.w - 306, 53, 22, '#ffb84d');
  text(g, `♨ ${state.litCount}/4`, VIEW.w - 216, 53, 22, '#5eeaa0');
  text(g, `♪ ${state.bellCount}/24`, VIEW.w - 128, 53, 22, '#f2c94c');

  drawCompass(g, state, objective);
  drawMinimap(g, state, objective);

  // Controls strip, bottom-left.
  panel(g, 18, VIEW.h - 52, 512, 38, 10);
  text(g, 'WASD move · Shift run · E talk/use · F sled · M map · P pause',
    34, VIEW.h - 27, 15.5, '#cfe6f7', 'left', 'normal');

  if (state.toast && state.toast.until > state.t) {
    const msg = state.toast.text;
    g.font = 'bold 21px "Trebuchet MS", sans-serif';
    const w = g.measureText(msg).width + 52;
    panel(g, (VIEW.w - w) / 2, 128, w, 48, 24);
    text(g, msg, VIEW.w / 2, 160, 21, '#ffe9b0', 'center');
  }
  if (state.prompt) {
    g.font = 'bold 20px "Trebuchet MS", sans-serif';
    const w = g.measureText(state.prompt).width + 48;
    panel(g, (VIEW.w - w) / 2, VIEW.h - 118, w, 46, 23);
    text(g, state.prompt, VIEW.w / 2, VIEW.h - 88, 20, '#ffffff', 'center');
  }
  if (state.holdProgress > 0) {
    panel(g, VIEW.w / 2 - 170, VIEW.h - 168, 340, 26, 13);
    g.fillStyle = '#ffc43c';
    g.beginPath(); g.roundRect(VIEW.w / 2 - 163, VIEW.h - 161, 326 * state.holdProgress, 12, 6); g.fill();
  }
  // Off-screen objective arrow pinned to the screen edge.
  const ox = objective.x - state.cam.x, oy = objective.y - state.cam.y;
  if (state.quest < 5 && (ox < 40 || ox > VIEW.w - 40 || oy < 40 || oy > VIEW.h - 40)) {
    const cx = Math.max(56, Math.min(VIEW.w - 56, ox));
    const cy = Math.max(150, Math.min(VIEW.h - 240, oy));
    const ang = Math.atan2(oy - VIEW.h / 2, ox - VIEW.w / 2);
    g.save(); g.translate(cx, cy); g.rotate(ang);
    g.fillStyle = '#ffc43c';
    g.beginPath(); g.moveTo(24, 0); g.lineTo(-14, -15); g.lineTo(-7, 0); g.lineTo(-14, 15); g.closePath(); g.fill();
    g.restore();
    text(g, `${dist} m`, cx, cy + 38, 16, '#ffd873', 'center');
  }
}

function drawCompass(g, state, objective) {
  const x = VIEW.w / 2 - 165, y = 16, w = 330;
  panel(g, x, y, w, 44, 12);
  const heading = state.sled.ridden ? state.sled.ang : state.player.heading;
  const dirs = [['N', -Math.PI / 2], ['E', 0], ['S', Math.PI / 2], ['W', Math.PI]];
  for (const [label, ang] of dirs) {
    let rel = ang - heading;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    if (Math.abs(rel) > 1.25) continue;
    text(g, label, VIEW.w / 2 + rel * 150, y + 30, label === 'N' ? 22 : 18,
      label === 'N' ? '#ff8c8c' : '#cfe6f7', 'center');
  }
  if (state.quest < 5) { // gold tick toward the objective
    let rel = Math.atan2(objective.y - state.player.y, objective.x - state.player.x) - heading;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    if (Math.abs(rel) <= 1.25) {
      g.fillStyle = '#ffc43c';
      const tx = VIEW.w / 2 + rel * 150;
      g.beginPath(); g.moveTo(tx - 8, y + 36); g.lineTo(tx + 8, y + 36); g.lineTo(tx, y + 24); g.closePath(); g.fill();
    }
  }
  g.fillStyle = '#ffffff';
  g.beginPath(); g.moveTo(VIEW.w / 2 - 7, y + 4); g.lineTo(VIEW.w / 2 + 7, y + 4); g.lineTo(VIEW.w / 2, y + 15); g.closePath(); g.fill();
}

// Shared map painting for minimap and the full map: same fjord, two sizes.
function paintMapBase(g, x, y, w, h) {
  const sx = w / WORLD.w, sy = h / WORLD.h;
  const px = (wx) => x + wx * sx, py = (wy) => y + wy * sy;
  g.fillStyle = '#dcecf7'; g.fillRect(x, y, w, h);
  g.fillStyle = '#8fb4d8'; g.fillRect(x, y, w, 430 * sy); // northern ranges
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 26; i++) {
    const mx = x + ((i * 389) % WORLD.w) * sx, my = y + (330 - (i % 5) * 46) * sy;
    g.beginPath(); g.moveTo(mx - 16 * sx * 8, my); g.lineTo(mx, my - 120 * sy); g.lineTo(mx + 16 * sx * 8, my); g.closePath(); g.fill();
  }
  g.fillStyle = '#4db8c9'; // Mirrorice Lake + fjord channel
  g.beginPath(); g.ellipse(px(LAKE.x), py(LAKE.y), LAKE.rx * sx, LAKE.ry * sy, 0, 0, Math.PI * 2); g.fill();
  g.fillRect(px(4050), py(1500), w - (px(4050) - x), h - (py(1500) - y));
  g.strokeStyle = 'rgba(120,150,190,0.8)'; g.lineWidth = Math.max(1.5, w / 320); g.lineJoin = 'round';
  for (const trail of TRAILS) {
    g.beginPath();
    trail.forEach(([tx, ty], i) => (i ? g.lineTo(px(tx), py(ty)) : g.moveTo(px(tx), py(ty))));
    g.stroke();
  }
  return { px, py, sx, sy };
}

export function drawMinimap(g, state, objective) {
  const w = 252, h = 176, x = VIEW.w - w - 18, y = VIEW.h - h - 18;
  panel(g, x - 8, y - 8, w + 16, h + 16, 14);
  const { px, py } = paintMapBase(g, x, y, w, h);
  for (const lm of LANDMARKS) {
    g.fillStyle = lm.kind === 'brazier' ? '#1fbf75' : '#c1272d';
    g.beginPath(); g.arc(px(lm.x), py(lm.y), 3.4, 0, Math.PI * 2); g.fill();
  }
  if (state.quest < 5) {
    g.strokeStyle = '#ffc43c'; g.lineWidth = 3;
    g.beginPath(); g.arc(px(objective.x), py(objective.y), 8 + Math.sin(state.t * 5) * 2, 0, Math.PI * 2); g.stroke();
  }
  // Player arrow.
  const ang = state.sled.ridden ? state.sled.ang : state.player.heading;
  g.save(); g.translate(px(state.player.x), py(state.player.y)); g.rotate(ang);
  g.fillStyle = '#ffffff'; g.strokeStyle = '#c1272d'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(10, 0); g.lineTo(-7, -6); g.lineTo(-7, 6); g.closePath(); g.fill(); g.stroke();
  g.restore();
  text(g, 'FROSTMERE · M', x + 8, y + 20, 13, '#12304f');
}

export function drawFullMap(g, state, objective) {
  g.fillStyle = 'rgba(6,18,36,0.9)'; g.fillRect(0, 0, VIEW.w, VIEW.h);
  const w = 1020, h = 596, x = (VIEW.w - w) / 2, y = 74;
  panel(g, x - 14, y - 52, w + 28, h + 84, 18);
  text(g, 'FROSTMERE FJORD — sled trails, braziers and landmarks', VIEW.w / 2, y - 18, 24, '#8ce8b0', 'center');
  const { px, py } = paintMapBase(g, x, y, w, h);
  // Gold route across the whole fjord.
  if (state.quest < 5) {
    g.strokeStyle = '#ffc43c'; g.lineWidth = 4; g.setLineDash([12, 9]);
    g.beginPath();
    g.moveTo(px(state.player.x), py(state.player.y));
    g.lineTo(px(objective.x), py(objective.y));
    g.stroke(); g.setLineDash([]);
    g.strokeStyle = '#ff9d2e'; g.lineWidth = 4;
    g.beginPath(); g.arc(px(objective.x), py(objective.y), 17 + Math.sin(state.t * 5) * 3, 0, Math.PI * 2); g.stroke();
    text(g, 'OBJECTIVE', px(objective.x), py(objective.y) - 28, 16, '#b96a00', 'center');
  }
  for (const lm of LANDMARKS) {
    const lit = lm.kind === 'brazier' && state.braziers.find((b) => b.name === lm.name)?.lit;
    g.fillStyle = lm.kind === 'brazier' ? (lit ? '#1fbf75' : '#7a8aa0') : '#c1272d';
    g.beginPath(); g.arc(px(lm.x), py(lm.y), 6, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.stroke();
    g.font = 'bold 15px "Trebuchet MS", sans-serif';
    const tw = g.measureText(lm.name).width;
    const lx = Math.max(x + tw / 2 + 4, Math.min(x + w - tw / 2 - 4, px(lm.x)));
    g.fillStyle = 'rgba(255,255,255,0.82)';
    g.beginPath(); g.roundRect(lx - tw / 2 - 5, py(lm.y) + 9, tw + 10, 20, 6); g.fill();
    text(g, lm.name, lx, py(lm.y) + 24, 15, '#12304f', 'center');
  }
  for (const c of state.crystals) {
    if (c.taken) continue;
    g.fillStyle = '#ff8c2e';
    g.beginPath();
    g.moveTo(px(c.x), py(c.y) - 9); g.lineTo(px(c.x) + 6, py(c.y)); g.lineTo(px(c.x), py(c.y) + 9);
    g.lineTo(px(c.x) - 6, py(c.y)); g.closePath(); g.fill();
  }
  // YOU marker with heading.
  const ang = state.sled.ridden ? state.sled.ang : state.player.heading;
  g.save(); g.translate(px(state.player.x), py(state.player.y)); g.rotate(ang);
  g.fillStyle = '#c1272d'; g.strokeStyle = '#ffffff'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(15, 0); g.lineTo(-10, -9); g.lineTo(-10, 9); g.closePath(); g.fill(); g.stroke();
  g.restore();
  text(g, 'YOU', px(state.player.x), py(state.player.y) - 20, 16, '#c1272d', 'center');
  text(g, 'M / Esc — close map', VIEW.w / 2, y + h + 26, 16, '#cfe6f7', 'center', 'normal');
}

export function drawTitle(g, state) {
  // Painted title sky: aurora over the northern ranges, village lights below.
  const sky = g.createLinearGradient(0, 0, 0, VIEW.h);
  sky.addColorStop(0, '#071426'); sky.addColorStop(0.55, '#12365e'); sky.addColorStop(1, '#2a5a86');
  g.fillStyle = sky; g.fillRect(0, 0, VIEW.w, VIEW.h);
  for (let i = 0; i < 220; i++) {
    g.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(state.t * 1.4 + i * 2.7));
    g.fillStyle = '#ffffff';
    g.fillRect((i * 271) % VIEW.w, (i * 131) % 430, 2.4, 2.4);
  }
  g.globalAlpha = 1;
  const curtains = [
    { base: 60, amp: 52, col: '90,255,170', alpha: 0.5 },
    { base: 130, amp: 66, col: '110,210,255', alpha: 0.36 },
    { base: 205, amp: 74, col: '195,140,255', alpha: 0.28 },
  ];
  for (const [ci, curtain] of curtains.entries()) {
    const grad = g.createLinearGradient(0, 0, 0, 430);
    grad.addColorStop(0, `rgba(${curtain.col},${curtain.alpha})`);
    grad.addColorStop(1, `rgba(${curtain.col},0)`);
    g.fillStyle = grad;
    g.beginPath(); g.moveTo(0, 0);
    for (let x = 0; x <= VIEW.w; x += 32) {
      g.lineTo(x, curtain.base + 150 + Math.sin(x / 300 + state.t * 0.5 + ci * 2.1) * curtain.amp
        + Math.sin(x / 110 - state.t * 0.8 + ci) * 18);
    }
    g.lineTo(VIEW.w, 0); g.closePath(); g.fill();
  }
  // Mountain silhouette and snowy foreground with cabin lights.
  g.fillStyle = '#1b3350';
  g.beginPath(); g.moveTo(0, 560);
  const peaks = [90, 430, 240, 350, 400, 470, 560, 320, 720, 450, 880, 360, 1040, 480, 1180, 390, 1280, 500];
  for (let i = 0; i < peaks.length; i += 2) g.lineTo(peaks[i], peaks[i + 1]);
  g.lineTo(VIEW.w, VIEW.h); g.lineTo(0, VIEW.h); g.closePath(); g.fill();
  g.fillStyle = '#e8f2fa';
  g.beginPath(); g.moveTo(0, 640);
  g.quadraticCurveTo(420, 590, 760, 636); g.quadraticCurveTo(1040, 672, VIEW.w, 630);
  g.lineTo(VIEW.w, VIEW.h); g.lineTo(0, VIEW.h); g.closePath(); g.fill();
  for (const [cx, cy] of [[180, 648], [330, 662], [1010, 656], [1130, 644]]) {
    g.fillStyle = '#8a5a33'; g.fillRect(cx - 34, cy - 30, 68, 30);
    g.fillStyle = '#c1272d';
    g.beginPath(); g.moveTo(cx - 44, cy - 28); g.lineTo(cx, cy - 62); g.lineTo(cx + 44, cy - 28); g.closePath(); g.fill();
    g.fillStyle = '#ffd873'; g.fillRect(cx - 18, cy - 20, 12, 12); g.fillRect(cx + 8, cy - 20, 12, 12);
  }
  text(g, 'NORTHLIGHT', VIEW.w / 2, 268, 104, '#ffffff', 'center');
  text(g, 'T H E   A U R O R A   S L E D   R U N', VIEW.w / 2, 316, 27, '#8ce8b0', 'center');
  panel(g, VIEW.w / 2 - 430, 356, 860, 132, 16);
  text(g, 'The aurora over Frostmere fjord has gone dark. Drive your dog team across the', VIEW.w / 2, 396, 21, '#eaf4ff', 'center', 'normal');
  text(g, 'frozen lake, gather ember crystals, light the four braziers and bring it home.', VIEW.w / 2, 428, 21, '#eaf4ff', 'center', 'normal');
  text(g, 'WASD move · E talk/use · F dog sled · M map · P pause', VIEW.w / 2, 464, 19, '#ffd873', 'center');
  const pulse = 0.72 + Math.sin(state.t * 3.4) * 0.28;
  g.globalAlpha = pulse;
  text(g, '— press ENTER or click to begin —', VIEW.w / 2, 548, 26, '#ffffff', 'center');
  g.globalAlpha = 1;
}

export function drawDialog(g, state) {
  const d = state.dialog;
  if (!d) return;
  panel(g, 150, VIEW.h - 196, VIEW.w - 300, 150, 16);
  text(g, d.name, 190, VIEW.h - 152, 26, '#8ce8b0');
  text(g, d.role, 190 + g.measureText(d.name).width + 24, VIEW.h - 152, 17, '#ffd873', 'left', 'normal');
  // Word-wrap the current line.
  const words = d.lines[d.index].split(' ');
  let line = '', ly = VIEW.h - 112;
  g.font = '21px "Trebuchet MS", sans-serif';
  for (const word of words) {
    if (g.measureText(`${line} ${word}`).width > VIEW.w - 400 && line) {
      text(g, line, 190, ly, 21, '#ffffff', 'left', 'normal');
      line = word; ly += 30;
    } else line = line ? `${line} ${word}` : word;
  }
  if (line) text(g, line, 190, ly, 21, '#ffffff', 'left', 'normal');
  text(g, d.index < d.lines.length - 1 ? 'E / click — next ▸' : 'E / click — close',
    VIEW.w - 190, VIEW.h - 66, 17, '#cfe6f7', 'right', 'normal');
  text(g, `${d.index + 1} / ${d.lines.length}`, 190, VIEW.h - 66, 15, '#8fb4d8', 'left', 'normal');
}

export function drawPause(g, state) {
  g.fillStyle = 'rgba(6,18,36,0.66)'; g.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(g, VIEW.w / 2 - 320, 150, 640, 400, 18);
  text(g, 'PAUSED', VIEW.w / 2, 228, 52, '#ffffff', 'center');
  text(g, `${QUEST_TITLE} — ${stageLabel(state)}`, VIEW.w / 2, 272, 20, '#8ce8b0', 'center');
  const rows = [
    ['WASD / arrows', 'walk · steer the sled'], ['Shift', 'run'],
    ['E', 'talk, gather, light, hold at the shrine'], ['F', 'mount / leave the dog sled'],
    ['M', 'full map of Frostmere'], ['Mouse click', 'set a waypoint / advance dialog'],
    ['P / Esc', 'pause'],
  ];
  rows.forEach(([key, what], i) => {
    text(g, key, VIEW.w / 2 - 270, 326 + i * 30, 18, '#ffd873');
    text(g, what, VIEW.w / 2 - 60, 326 + i * 30, 18, '#eaf4ff', 'left', 'normal');
  });
}

export function drawWin(g, state) {
  g.fillStyle = 'rgba(6,24,30,0.45)'; g.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(g, VIEW.w / 2 - 430, 118, 860, 292, 20);
  text(g, '✦ THE AURORA IS HOME ✦', VIEW.w / 2, 192, 48, '#8ce8b0', 'center');
  text(g, 'Four braziers burn, a hundred lanterns climb, and green fire', VIEW.w / 2, 242, 22, '#ffffff', 'center', 'normal');
  text(g, 'rolls over Frostmere fjord again. The Long Night is lit.', VIEW.w / 2, 274, 22, '#ffffff', 'center', 'normal');
  text(g, `Ember crystals ${state.crystalCount}/6   ·   Braziers ${state.litCount}/4   ·   Silver bells ${state.bellCount}/24`,
    VIEW.w / 2, 326, 21, '#ffd873', 'center');
  text(g, `Journey time ${Math.floor(state.playTime / 60)}:${String(Math.floor(state.playTime % 60)).padStart(2, '0')}`,
    VIEW.w / 2, 358, 19, '#cfe6f7', 'center', 'normal');
  const pulse = 0.72 + Math.sin(state.t * 3.4) * 0.28;
  g.globalAlpha = pulse;
  text(g, '— press ENTER to keep roaming Frostmere —', VIEW.w / 2, 392, 22, '#ffffff', 'center');
  g.globalAlpha = 1;
}
