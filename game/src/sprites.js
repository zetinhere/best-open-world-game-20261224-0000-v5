// sprites.js — every drawn thing in Frostmere, painted with canvas paths.
// One job: how entities look. Pines, cabins, people, the dog team, landmarks.
// Entities are anchored at their ground point (x, y) and drawn upward.

function shadow(g, x, y, rx, ry = rx * 0.32) {
  g.fillStyle = 'rgba(52,74,120,0.30)';
  g.beginPath(); g.ellipse(x, y + 4, rx, ry, 0, 0, Math.PI * 2); g.fill();
}

export function drawPine(g, x, y, s, hue) {
  shadow(g, x, y, 30 * s);
  g.fillStyle = '#5a3d26';
  g.fillRect(x - 4 * s, y - 26 * s, 8 * s, 26 * s);
  const greens = hue < 0.33 ? ['#14532d', '#1c6b3c', '#26854c']
    : hue < 0.66 ? ['#0f4c4c', '#17635f', '#1f7d74'] : ['#1d4e2e', '#27663d', '#358552'];
  for (let tier = 0; tier < 3; tier++) {
    const w = (56 - tier * 13) * s, baseY = y - (18 + tier * 34) * s, topY = baseY - 52 * s;
    g.fillStyle = greens[tier];
    g.beginPath();
    g.moveTo(x - w, baseY); g.lineTo(x, topY); g.lineTo(x + w, baseY);
    g.lineTo(x + w * 0.45, baseY - 8 * s); g.lineTo(x, baseY - 2 * s); g.lineTo(x - w * 0.45, baseY - 8 * s);
    g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.85)'; // snow resting on each tier
    g.beginPath();
    g.moveTo(x - w * 0.42, baseY - 30 * s); g.lineTo(x, topY + 4 * s); g.lineTo(x + w * 0.42, baseY - 30 * s);
    g.lineTo(x, baseY - 20 * s); g.closePath(); g.fill();
  }
}

export function drawRock(g, x, y, s, rot) {
  shadow(g, x, y, 30 * s);
  g.save(); g.translate(x, y); g.rotate(rot * 0.3);
  g.fillStyle = '#7787a3';
  g.beginPath();
  g.moveTo(-30 * s, 0); g.lineTo(-16 * s, -26 * s); g.lineTo(10 * s, -34 * s);
  g.lineTo(30 * s, -12 * s); g.lineTo(26 * s, 0); g.closePath(); g.fill();
  g.fillStyle = '#93a5c0';
  g.beginPath(); g.moveTo(-16 * s, -26 * s); g.lineTo(10 * s, -34 * s); g.lineTo(6 * s, -6 * s); g.lineTo(-14 * s, -4 * s); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.9)';
  g.beginPath(); g.moveTo(-16 * s, -26 * s); g.lineTo(10 * s, -34 * s); g.lineTo(16 * s, -24 * s); g.lineTo(-6 * s, -18 * s); g.closePath(); g.fill();
  g.restore();
}

export function drawLanternPost(g, x, y, t) {
  shadow(g, x, y, 12);
  g.strokeStyle = '#4c3620'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 58); g.lineTo(x + 16, y - 58); g.stroke();
  const flicker = 0.85 + Math.sin(t * 7 + x) * 0.15;
  const glow = g.createRadialGradient(x + 16, y - 46, 2, x + 16, y - 46, 52 * flicker);
  glow.addColorStop(0, 'rgba(255,190,80,0.55)'); glow.addColorStop(1, 'rgba(255,190,80,0)');
  g.fillStyle = glow; g.beginPath(); g.arc(x + 16, y - 46, 52 * flicker, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#2c2c34'; g.fillRect(x + 9, y - 58, 14, 20);
  g.fillStyle = '#ffd873'; g.fillRect(x + 12, y - 54, 8, 12);
}

export function drawCabin(g, cabin, t) {
  const { x, y, roof, s } = cabin;
  shadow(g, x, y, 92 * s);
  // Log walls with warm windows.
  g.fillStyle = '#8a5a33'; g.fillRect(x - 72 * s, y - 78 * s, 144 * s, 78 * s);
  g.strokeStyle = 'rgba(70,42,20,0.55)'; g.lineWidth = 3;
  for (let i = 1; i < 5; i++) {
    g.beginPath(); g.moveTo(x - 72 * s, y - i * 15 * s); g.lineTo(x + 72 * s, y - i * 15 * s); g.stroke();
  }
  g.fillStyle = '#5a3d26'; g.fillRect(x - 13 * s, y - 52 * s, 26 * s, 52 * s); // door
  g.fillStyle = '#ffd873';
  g.fillRect(x - 56 * s, y - 58 * s, 24 * s, 22 * s);
  g.fillRect(x + 32 * s, y - 58 * s, 24 * s, 22 * s);
  g.strokeStyle = '#5a3d26'; g.lineWidth = 3;
  g.strokeRect(x - 56 * s, y - 58 * s, 24 * s, 22 * s);
  g.strokeRect(x + 32 * s, y - 58 * s, 24 * s, 22 * s);
  const glow = g.createRadialGradient(x, y - 40 * s, 4, x, y - 40 * s, 120 * s);
  glow.addColorStop(0, 'rgba(255,180,80,0.20)'); glow.addColorStop(1, 'rgba(255,180,80,0)');
  g.fillStyle = glow; g.beginPath(); g.arc(x, y - 40 * s, 120 * s, 0, Math.PI * 2); g.fill();
  // Steep roof, snow-loaded, with a smoking chimney.
  g.fillStyle = roof;
  g.beginPath();
  g.moveTo(x - 88 * s, y - 74 * s); g.lineTo(x, y - 142 * s); g.lineTo(x + 88 * s, y - 74 * s);
  g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.92)';
  g.beginPath();
  g.moveTo(x - 52 * s, y - 104 * s); g.lineTo(x, y - 142 * s); g.lineTo(x + 52 * s, y - 104 * s);
  g.lineTo(x + 30 * s, y - 96 * s); g.lineTo(x, y - 112 * s); g.lineTo(x - 30 * s, y - 96 * s);
  g.closePath(); g.fill();
  g.fillStyle = '#6b6f78'; g.fillRect(x + 38 * s, y - 138 * s, 18 * s, 34 * s);
  for (let i = 0; i < 3; i++) { // chimney smoke puffs drifting east
    const ph = (t * 0.22 + i / 3 + (x % 97) / 97) % 1;
    g.fillStyle = `rgba(240,246,252,${0.5 * (1 - ph)})`;
    g.beginPath();
    g.arc(x + 47 * s + ph * 56, y - 146 * s - ph * 64, (7 + ph * 15) * s, 0, Math.PI * 2);
    g.fill();
  }
}

export function drawMarketStall(g, x, y, stripe, t) {
  shadow(g, x, y, 62);
  g.fillStyle = '#7a4e2a'; g.fillRect(x - 52, y - 34, 104, 34);
  g.strokeStyle = '#4c3620'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(x - 52, y); g.lineTo(x - 52, y - 86); g.moveTo(x + 52, y); g.lineTo(x + 52, y - 86); g.stroke();
  for (let i = 0; i < 6; i++) { // striped awning
    g.fillStyle = i % 2 ? '#f4f1e6' : stripe;
    g.beginPath();
    g.moveTo(x - 62 + i * 21, y - 82); g.lineTo(x - 52 + i * 21, y - 106);
    g.lineTo(x - 31 + i * 21, y - 106); g.lineTo(x - 41 + i * 21, y - 82);
    g.closePath(); g.fill();
  }
  const goods = ['#e8b13a', '#d1495b', '#3f9e4d', '#e07a2f', '#7b2d8b'];
  goods.forEach((col, i) => {
    g.fillStyle = col;
    g.beginPath(); g.arc(x - 36 + i * 18, y - 40, 8, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(x - 27 + i * 18, y - 48, 7, 0, Math.PI * 2); g.fill();
  });
  g.fillStyle = `rgba(255,216,115,${0.75 + Math.sin(t * 5 + x) * 0.2})`;
  g.beginPath(); g.arc(x, y - 74, 6, 0, Math.PI * 2); g.fill();
}

export function drawWindmill(g, x, y, t, aurora) {
  shadow(g, x, y, 66);
  g.fillStyle = '#9a6a3f';
  g.beginPath(); g.moveTo(x - 44, y); g.lineTo(x - 26, y - 150); g.lineTo(x + 26, y - 150); g.lineTo(x + 44, y); g.closePath(); g.fill();
  g.fillStyle = '#c1272d';
  g.beginPath(); g.moveTo(x - 38, y - 146); g.lineTo(x, y - 196); g.lineTo(x + 38, y - 146); g.closePath(); g.fill();
  g.fillStyle = '#ffd873'; g.fillRect(x - 10, y - 96, 20, 20);
  g.fillStyle = '#5a3d26'; g.fillRect(x - 13, y - 52, 26, 52);
  const spin = t * (0.15 + aurora * 1.1); // sails wake as the aurora returns
  g.save(); g.translate(x, y - 158); g.rotate(spin);
  for (let i = 0; i < 4; i++) {
    g.rotate(Math.PI / 2);
    g.fillStyle = '#f4f1e6';
    g.beginPath(); g.moveTo(0, 0); g.lineTo(14, -96); g.lineTo(38, -88); g.lineTo(10, 0); g.closePath(); g.fill();
    g.strokeStyle = '#7a4e2a'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(16, -98); g.stroke();
  }
  g.restore();
  g.fillStyle = '#4c3620'; g.beginPath(); g.arc(x, y - 158, 9, 0, Math.PI * 2); g.fill();
}

export function drawLighthouse(g, x, y, t) {
  shadow(g, x, y, 70);
  for (let i = 0; i < 5; i++) {
    g.fillStyle = i % 2 ? '#f4f1e6' : '#c1272d';
    const wBot = 46 - i * 4, wTop = 42 - i * 4, yBot = y - i * 44, yTop = yBot - 44;
    g.beginPath();
    g.moveTo(x - wBot, yBot); g.lineTo(x - wTop, yTop); g.lineTo(x + wTop, yTop); g.lineTo(x + wBot, yBot);
    g.closePath(); g.fill();
  }
  g.fillStyle = '#2c2c34'; g.fillRect(x - 30, y - 252, 60, 14);
  g.fillStyle = '#ffd873'; g.fillRect(x - 17, y - 282, 34, 32);
  g.fillStyle = '#2c2c34';
  g.beginPath(); g.moveTo(x - 26, y - 280); g.lineTo(x, y - 316); g.lineTo(x + 26, y - 280); g.closePath(); g.fill();
  // Rotating beam sweeping the fjord channel.
  const ang = t * 0.45;
  const beam = g.createLinearGradient(x, y - 266, x + Math.cos(ang) * 460, y - 266 + Math.sin(ang) * 150);
  beam.addColorStop(0, 'rgba(255,230,150,0.42)'); beam.addColorStop(1, 'rgba(255,230,150,0)');
  g.fillStyle = beam;
  g.beginPath(); g.moveTo(x, y - 266);
  g.lineTo(x + Math.cos(ang - 0.09) * 460, y - 266 + Math.sin(ang - 0.09) * 170);
  g.lineTo(x + Math.cos(ang + 0.09) * 460, y - 266 + Math.sin(ang + 0.09) * 170);
  g.closePath(); g.fill();
  g.fillStyle = '#5a3d26'; g.fillRect(x - 12, y - 48, 24, 48);
}

export function drawBrazier(g, b, t) {
  const { x, y } = b;
  shadow(g, x, y, 58);
  // Ring of standing stones around a bronze bowl on a tripod.
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.4;
    drawRock(g, x + Math.cos(a) * 72, y + Math.sin(a) * 30 + 8, 0.55, i);
  }
  g.strokeStyle = '#3d2c1c'; g.lineWidth = 8;
  g.beginPath();
  g.moveTo(x - 30, y); g.lineTo(x - 8, y - 58); g.moveTo(x + 30, y); g.lineTo(x + 8, y - 58);
  g.moveTo(x, y + 4); g.lineTo(x, y - 58); g.stroke();
  g.fillStyle = '#8a5a2b';
  g.beginPath(); g.ellipse(x, y - 62, 46, 17, 0, 0, Math.PI); g.fill();
  g.fillStyle = '#b97e3c'; g.beginPath(); g.ellipse(x, y - 62, 46, 13, 0, 0, Math.PI * 2); g.fill();
  if (b.lit) {
    const flick = Math.sin(t * 9 + x) * 6;
    const glow = g.createRadialGradient(x, y - 84, 4, x, y - 84, 190);
    glow.addColorStop(0, 'rgba(120,255,180,0.34)'); glow.addColorStop(0.5, 'rgba(255,170,70,0.20)');
    glow.addColorStop(1, 'rgba(255,170,70,0)');
    g.fillStyle = glow; g.beginPath(); g.arc(x, y - 84, 190, 0, Math.PI * 2); g.fill();
    // Aurora-green flame, the colour this fire burns in Frostmere.
    for (const [w, h, col] of [[34, 92, '#1fbf75'], [23, 70, '#5eeaa0'], [13, 48, '#d8ffe9']]) {
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(x - w, y - 64);
      g.quadraticCurveTo(x - w * 0.4, y - 64 - h * 0.6, x + flick, y - 64 - h);
      g.quadraticCurveTo(x + w * 0.4, y - 64 - h * 0.6, x + w, y - 64);
      g.closePath(); g.fill();
    }
    for (let i = 0; i < 6; i++) { // sparks spiralling up to feed the aurora
      const ph = (t * 0.5 + i / 6) % 1;
      g.fillStyle = `rgba(140,255,190,${1 - ph})`;
      g.beginPath(); g.arc(x + Math.sin(ph * 9 + i) * 22, y - 90 - ph * 130, 3.2 - ph * 1.6, 0, Math.PI * 2); g.fill();
    }
  } else {
    g.fillStyle = '#4a4238';
    g.beginPath(); g.ellipse(x, y - 64, 34, 9, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.beginPath(); g.ellipse(x - 8, y - 68, 20, 5, -0.2, 0, Math.PI * 2); g.fill();
  }
}

export function drawCrystal(g, x, y, t) {
  const bob = Math.sin(t * 2.4 + x * 0.01) * 5;
  const glow = g.createRadialGradient(x, y - 26 + bob, 2, x, y - 26 + bob, 64);
  glow.addColorStop(0, 'rgba(255,150,50,0.55)'); glow.addColorStop(1, 'rgba(255,150,50,0)');
  g.fillStyle = glow; g.beginPath(); g.arc(x, y - 26 + bob, 64, 0, Math.PI * 2); g.fill();
  shadow(g, x, y, 20);
  g.fillStyle = '#ff8c2e';
  g.beginPath();
  g.moveTo(x, y - 58 + bob); g.lineTo(x + 17, y - 26 + bob); g.lineTo(x + 8, y - 4 + bob);
  g.lineTo(x - 8, y - 4 + bob); g.lineTo(x - 17, y - 26 + bob); g.closePath(); g.fill();
  g.fillStyle = '#ffc46b';
  g.beginPath(); g.moveTo(x, y - 58 + bob); g.lineTo(x + 17, y - 26 + bob); g.lineTo(x, y - 22 + bob); g.closePath(); g.fill();
  g.fillStyle = '#fff3d6';
  g.beginPath(); g.moveTo(x, y - 58 + bob); g.lineTo(x + 7, y - 34 + bob); g.lineTo(x - 4, y - 30 + bob); g.closePath(); g.fill();
}

export function drawBell(g, x, y, t) {
  const bob = Math.sin(t * 3 + x * 0.02) * 3;
  shadow(g, x, y, 13);
  g.fillStyle = '#f2c94c';
  g.beginPath();
  g.moveTo(x - 11, y - 8 + bob); g.quadraticCurveTo(x - 11, y - 28 + bob, x, y - 30 + bob);
  g.quadraticCurveTo(x + 11, y - 28 + bob, x + 11, y - 8 + bob); g.closePath(); g.fill();
  g.fillStyle = '#c9971f'; g.fillRect(x - 13, y - 10 + bob, 26, 5);
  g.fillStyle = '#8a5a2b'; g.beginPath(); g.arc(x, y - 4 + bob, 4, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.9)';
  g.beginPath(); g.arc(x - 4, y - 22 + bob, 3, 0, Math.PI * 2); g.fill();
}

// A person in a fur-trimmed parka. dir: -1 left, 1 right. walk: phase or 0.
export function drawPerson(g, x, y, coat, dir, walk, opts = {}) {
  const bob = walk ? Math.abs(Math.sin(walk)) * 4 : Math.sin((opts.t || 0) * 2 + x) * 1.2;
  const s = opts.scale || 1;
  shadow(g, x, y, 24 * s);
  g.save(); g.translate(x, y - bob); g.scale(dir * s, s);
  // Boots stepping through the snow.
  g.fillStyle = '#3d2c1c';
  const step = walk ? Math.sin(walk) * 11 : 0;
  g.fillRect(-11 + step, -12, 10, 12); g.fillRect(2 - step, -12, 10, 12);
  // Parka body with fur hem and belt.
  g.fillStyle = coat;
  g.beginPath();
  g.moveTo(-17, -8); g.lineTo(-14, -46); g.quadraticCurveTo(0, -56, 14, -46);
  g.lineTo(17, -8); g.closePath(); g.fill();
  g.fillStyle = '#f4ead8'; g.fillRect(-17, -13, 34, 6);
  g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(-15, -28, 30, 5);
  // Swinging arm; the player's free hand carries a lantern.
  g.strokeStyle = coat; g.lineWidth = 10; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-12, -42); g.lineTo(-19, -20 + (walk ? Math.sin(walk) * 7 : 0)); g.stroke();
  g.beginPath(); g.moveTo(12, -42); g.lineTo(20, -22 - (walk ? Math.sin(walk) * 7 : 0)); g.stroke();
  if (opts.lantern) {
    const lx = 23, ly = -16 - (walk ? Math.sin(walk) * 7 : 0);
    const glow = g.createRadialGradient(lx, ly, 2, lx, ly, 66);
    glow.addColorStop(0, 'rgba(255,196,90,0.5)'); glow.addColorStop(1, 'rgba(255,196,90,0)');
    g.fillStyle = glow; g.beginPath(); g.arc(lx, ly, 66, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2c2c34'; g.fillRect(lx - 6, ly - 8, 12, 16);
    g.fillStyle = '#ffd873'; g.fillRect(lx - 3.5, ly - 5, 7, 10);
  }
  // Fur hood framing the face, plus a bright scarf.
  g.fillStyle = '#f4ead8'; g.beginPath(); g.arc(0, -58, 16, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#f2c49b'; g.beginPath(); g.arc(2, -57, 10.5, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#2c2c34';
  g.beginPath(); g.arc(6, -59, 1.8, 0, Math.PI * 2); g.fill();
  g.fillStyle = opts.scarf || '#e8b13a';
  g.fillRect(-11, -48, 22, 7);
  g.beginPath(); g.moveTo(-9, -42); g.lineTo(-16 - (walk ? Math.sin(walk) * 3 : 0), -26); g.lineTo(-5, -40); g.closePath(); g.fill();
  g.restore();
  if (opts.name) {
    g.font = 'bold 15px "Trebuchet MS", sans-serif';
    g.textAlign = 'center';
    const w = g.measureText(opts.name).width + 16;
    g.fillStyle = 'rgba(10,24,42,0.72)';
    g.beginPath(); g.roundRect(x - w / 2, y - 102 * s, w, 22, 7); g.fill();
    g.fillStyle = '#eaf4ff'; g.fillText(opts.name, x, y - 86 * s);
  }
}

const DOG_COATS = ['#3a3a42', '#8a5a33', '#d8d3c8', '#5a4632', '#2c2c34', '#a87c50'];

export function drawDog(g, x, y, ang, phase, coat) {
  g.save(); g.translate(x, y); g.rotate(ang);
  shadow(g, 0, 6, 26, 9);
  const gallop = Math.sin(phase) * 7;
  g.strokeStyle = coat; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath();
  g.moveTo(14, 4); g.lineTo(24 + gallop, 13); g.moveTo(12, -4); g.lineTo(22 - gallop, -12);
  g.moveTo(-16, 4); g.lineTo(-26 - gallop, 13); g.moveTo(-16, -4); g.lineTo(-25 + gallop, -12);
  g.stroke();
  g.fillStyle = coat; // body
  g.beginPath(); g.ellipse(0, 0, 27, 12, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.75)'; // snowy chest patch
  g.beginPath(); g.ellipse(12, 2, 13, 8, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = coat; // head with pricked ears and muzzle
  g.beginPath(); g.arc(28, -3, 11, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(22, -12); g.lineTo(25, -22); g.lineTo(30, -12); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(30, -13); g.lineTo(35, -22); g.lineTo(38, -11); g.closePath(); g.fill();
  g.beginPath(); g.ellipse(40, 0, 9, 6, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#1c1c22'; g.beginPath(); g.arc(48, -1, 3, 0, Math.PI * 2); g.fill();
  g.strokeStyle = coat; g.lineWidth = 6; // curled tail
  g.beginPath(); g.moveTo(-26, -3); g.quadraticCurveTo(-40, -14, -34, -24); g.stroke();
  g.strokeStyle = '#c1272d'; g.lineWidth = 5; // red harness
  g.beginPath(); g.moveTo(16, -10); g.lineTo(20, 10); g.stroke();
  g.restore();
}

// The whole team: six dogs in pairs, gangline, loaded sled, musher standing.
export function drawDogSled(g, sled, t, moving) {
  const { x, y, ang } = sled;
  const cos = Math.cos(ang), sin = Math.sin(ang);
  const at = (forward, side) => [x + cos * forward - sin * side, y + sin * forward + cos * side];
  // Gangline from sled to lead dogs.
  g.strokeStyle = 'rgba(60,44,28,0.85)'; g.lineWidth = 3;
  g.beginPath();
  const [gx, gy] = at(30, 0), [lx, ly] = at(238, 0);
  g.moveTo(gx, gy); g.lineTo(lx, ly); g.stroke();
  for (let pair = 0; pair < 3; pair++) {
    const f = 92 + pair * 68;
    for (const side of [-24, 24]) {
      const [dx, dy] = at(f, side);
      const phase = moving ? t * 11 + pair * 1.7 + (side > 0 ? 0.9 : 0) : pair;
      drawDog(g, dx, dy, ang, phase, DOG_COATS[pair * 2 + (side > 0 ? 1 : 0)]);
      g.strokeStyle = 'rgba(60,44,28,0.6)'; g.lineWidth = 2;
      const [tx, ty] = at(f, 0);
      g.beginPath(); g.moveTo(dx, dy); g.lineTo(tx, ty); g.stroke();
    }
  }
  // Sled: runners, slatted bed, cargo, musher on the back runners.
  g.save(); g.translate(x, y); g.rotate(ang);
  shadow(g, 0, 10, 62, 20);
  g.strokeStyle = '#7a4e2a'; g.lineWidth = 6; g.lineCap = 'round';
  for (const side of [-19, 19]) {
    g.beginPath(); g.moveTo(-58, side); g.lineTo(44, side);
    g.quadraticCurveTo(62, side, 60, side - Math.sign(side) * 4); g.stroke();
  }
  g.fillStyle = '#9a6a3f';
  g.beginPath(); g.roundRect(-48, -24, 96, 48, 8); g.fill();
  g.strokeStyle = 'rgba(70,42,20,0.6)'; g.lineWidth = 3;
  for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 13, -24); g.lineTo(i * 13, 24); g.stroke(); }
  g.fillStyle = '#c1272d'; g.beginPath(); g.roundRect(-6, -19, 42, 38, 6); g.fill(); // cargo bundle
  g.fillStyle = '#e8b13a'; g.fillRect(10, -19, 7, 38);
  g.fillStyle = '#2a7f9e'; g.beginPath(); g.roundRect(-42, -16, 30, 32, 6); g.fill(); // supply crate
  g.strokeStyle = '#4c3620'; g.lineWidth = 5; // handlebar the musher holds
  g.beginPath(); g.moveTo(-50, -22); g.lineTo(-64, -22); g.lineTo(-64, 22); g.lineTo(-50, 22); g.stroke();
  g.restore();
  if (sled.ridden) {
    const [mx, my] = at(-72, 0);
    drawPerson(g, mx, my + 26, '#c1272d', cos >= 0 ? 1 : -1, 0, { t, lantern: true, scarf: '#ffd873', scale: 1.08 });
  }
}

export function drawReindeer(g, x, y, dir, phase, grazing) {
  g.save(); g.translate(x, y); g.scale(dir, 1);
  shadow(g, 0, 6, 34, 11);
  const step = grazing ? 0 : Math.sin(phase) * 8;
  g.strokeStyle = '#6b4a2f'; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath();
  g.moveTo(20, 2); g.lineTo(24 + step, 26); g.moveTo(14, 2); g.lineTo(12 - step, 26);
  g.moveTo(-22, 2); g.lineTo(-26 - step, 26); g.moveTo(-16, 2); g.lineTo(-12 + step, 26);
  g.stroke();
  g.fillStyle = '#8a6544';
  g.beginPath(); g.ellipse(0, -12, 38, 19, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e8e0d0';
  g.beginPath(); g.ellipse(-6, -6, 26, 12, 0, 0, Math.PI * 2); g.fill();
  const headY = grazing ? 6 : -34, headX = grazing ? 48 : 42;
  g.strokeStyle = '#8a6544'; g.lineWidth = 13;
  g.beginPath(); g.moveTo(30, -18); g.lineTo(headX, headY); g.stroke();
  g.fillStyle = '#7a5638';
  g.beginPath(); g.ellipse(headX + 8, headY + 2, 15, 9, 0.4, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#d8c9a8'; g.lineWidth = 4; // branching antlers
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(headX, headY - 6);
    g.quadraticCurveTo(headX - 6, headY - 30, headX - 16 + s * 5, headY - 44);
    g.moveTo(headX - 4, headY - 20); g.lineTo(headX + 8, headY - 34);
    g.moveTo(headX - 10, headY - 32); g.lineTo(headX - 24, headY - 40);
    g.stroke();
  }
  g.fillStyle = '#c1272d'; g.fillRect(26, -24, 12, 8); // herder's collar bell band
  g.fillStyle = '#f2c94c'; g.beginPath(); g.arc(32, -13, 4.5, 0, Math.PI * 2); g.fill();
  g.restore();
}

export function drawFox(g, x, y, dir, phase) {
  g.save(); g.translate(x, y); g.scale(dir, 1);
  shadow(g, 0, 4, 24, 8);
  const step = Math.sin(phase) * 6;
  g.strokeStyle = '#b85c28'; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath();
  g.moveTo(12, 0); g.lineTo(16 + step, 14); g.moveTo(-14, 0); g.lineTo(-18 - step, 14);
  g.stroke();
  g.fillStyle = '#e07a2f';
  g.beginPath(); g.ellipse(0, -8, 26, 12, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(26, -14, 10, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(20, -22); g.lineTo(22, -32); g.lineTo(27, -22); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(28, -22); g.lineTo(32, -31); g.lineTo(35, -21); g.closePath(); g.fill();
  g.fillStyle = '#f4ead8';
  g.beginPath(); g.ellipse(34, -9, 8, 5, 0.3, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e07a2f'; // great bushy tail, white tip
  g.beginPath(); g.ellipse(-32, -12, 18, 9, -0.5, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath(); g.ellipse(-45, -18, 8, 6, -0.5, 0, Math.PI * 2); g.fill();
  g.restore();
}

export function drawSignpost(g, x, y, label) {
  shadow(g, x, y, 14);
  g.fillStyle = '#5a3d26'; g.fillRect(x - 4, y - 72, 8, 72);
  g.fillStyle = '#8a5a33';
  g.beginPath(); g.roundRect(x - 52, y - 96, 104, 30, 5); g.fill();
  g.strokeStyle = '#4c3620'; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#fff6e0';
  g.font = 'bold 14px "Trebuchet MS", sans-serif'; g.textAlign = 'center';
  g.fillText(label, x, y - 76);
}

export function drawStoneCircle(g, x, y, t) {
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const sx = x + Math.cos(a) * 120, sy = y + Math.sin(a) * 52;
    shadow(g, sx, sy, 26);
    g.fillStyle = i % 2 ? '#7787a3' : '#66788f';
    g.beginPath(); g.roundRect(sx - 17, sy - 78 - (i % 3) * 12, 34, 82 + (i % 3) * 12, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.beginPath(); g.ellipse(sx, sy - 80 - (i % 3) * 12, 17, 6, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = `rgba(120,255,190,${0.35 + Math.sin(t * 2 + i) * 0.2})`; // carved runes glow faintly
    g.fillRect(sx - 3, sy - 52, 6, 22);
  }
}

export function drawIceCave(g, x, y, t) {
  shadow(g, x, y + 10, 150, 42);
  g.fillStyle = '#5d7fa8';
  g.beginPath();
  g.moveTo(x - 170, y + 10); g.quadraticCurveTo(x - 150, y - 190, x, y - 215);
  g.quadraticCurveTo(x + 150, y - 190, x + 170, y + 10); g.closePath(); g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.moveTo(x - 120, y - 130); g.quadraticCurveTo(x, y - 225, x + 120, y - 130);
  g.quadraticCurveTo(x, y - 168, x - 120, y - 130); g.closePath(); g.fill();
  const mouth = g.createRadialGradient(x, y - 40, 8, x, y - 40, 105);
  mouth.addColorStop(0, '#0a2e4a'); mouth.addColorStop(0.7, '#14507e'); mouth.addColorStop(1, '#2f8fae');
  g.fillStyle = mouth;
  g.beginPath();
  g.moveTo(x - 78, y + 8); g.quadraticCurveTo(x - 70, y - 128, x, y - 140);
  g.quadraticCurveTo(x + 70, y - 128, x + 78, y + 8); g.closePath(); g.fill();
  for (let i = 0; i < 7; i++) { // icicle teeth
    const ix = x - 62 + i * 21, len = 34 + ((i * 37) % 40);
    g.fillStyle = 'rgba(190,240,255,0.92)';
    g.beginPath(); g.moveTo(ix - 8, y - 118 + Math.abs(i - 3) * 9); g.lineTo(ix + 8, y - 118 + Math.abs(i - 3) * 9);
    g.lineTo(ix, y - 118 + Math.abs(i - 3) * 9 + len); g.closePath(); g.fill();
  }
  const glow = g.createRadialGradient(x, y - 30, 2, x, y - 30, 130);
  glow.addColorStop(0, `rgba(255,150,60,${0.30 + Math.sin(t * 3) * 0.08})`); glow.addColorStop(1, 'rgba(255,150,60,0)');
  g.fillStyle = glow; g.beginPath(); g.arc(x, y - 30, 130, 0, Math.PI * 2); g.fill();
}

export function drawWaterfall(g, x, y, t) {
  shadow(g, x, y, 120, 34);
  g.fillStyle = '#66788f';
  g.beginPath();
  g.moveTo(x - 150, y); g.lineTo(x - 110, y - 230); g.lineTo(x + 110, y - 230); g.lineTo(x + 150, y);
  g.closePath(); g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath(); g.ellipse(x, y - 232, 118, 20, 0, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 6; i++) { // frozen falls: layered blue-white curtains
    const fx = x - 78 + i * 31, len = 150 + ((i * 53) % 70);
    const grad = g.createLinearGradient(0, y - 225, 0, y - 225 + len);
    grad.addColorStop(0, '#dff6ff'); grad.addColorStop(1, '#6fc3e8');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(fx - 13, y - 225); g.lineTo(fx + 13, y - 225); g.lineTo(fx + 4, y - 225 + len);
    g.lineTo(fx - 4, y - 225 + len); g.closePath(); g.fill();
  }
  g.fillStyle = 'rgba(190,240,255,0.85)';
  g.beginPath(); g.ellipse(x, y + 6, 120, 24, 0, 0, Math.PI * 2); g.fill();
}

export function drawShrine(g, x, y, t, released) {
  shadow(g, x, y, 110, 32);
  g.fillStyle = '#7787a3';
  g.beginPath(); g.ellipse(x, y, 118, 34, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#93a5c0';
  g.beginPath(); g.ellipse(x, y - 8, 96, 27, 0, 0, Math.PI * 2); g.fill();
  // Two carved posts and a lintel hung with prayer flags and bells.
  g.fillStyle = '#8a2d3b';
  g.fillRect(x - 78, y - 168, 18, 168); g.fillRect(x + 60, y - 168, 18, 168);
  g.fillRect(x - 96, y - 188, 192, 20);
  g.fillStyle = '#e8b13a'; g.fillRect(x - 96, y - 188, 192, 6);
  const flagCols = ['#2a7f9e', '#f4f1e6', '#c1272d', '#3f9e4d', '#e8b13a'];
  for (let i = 0; i < 9; i++) {
    const fx = x - 80 + i * 20, wave = Math.sin(t * 4 + i * 1.3) * 5;
    g.fillStyle = flagCols[i % 5];
    g.beginPath();
    g.moveTo(fx, y - 166); g.lineTo(fx + 17, y - 166); g.lineTo(fx + 9 + wave, y - 138);
    g.closePath(); g.fill();
  }
  for (const bx of [x - 69, x + 69]) drawBell(g, bx, y - 128, t);
  // The lantern basket waiting at the shrine's heart.
  if (!released) {
    g.fillStyle = '#7a4e2a';
    g.beginPath(); g.roundRect(x - 34, y - 46, 68, 40, 7); g.fill();
    for (let i = 0; i < 4; i++) {
      const lx = x - 24 + i * 16, ly = y - 58 - (i % 2) * 12;
      const glow = g.createRadialGradient(lx, ly, 1, lx, ly, 30);
      glow.addColorStop(0, 'rgba(255,200,100,0.7)'); glow.addColorStop(1, 'rgba(255,200,100,0)');
      g.fillStyle = glow; g.beginPath(); g.arc(lx, ly, 30, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffb84d';
      g.beginPath(); g.ellipse(lx, ly, 10, 13, 0, 0, Math.PI * 2); g.fill();
    }
  }
}

export function drawBoat(g, x, y, hull, t) {
  shadow(g, x, y + 8, 74, 20);
  g.fillStyle = hull;
  g.beginPath();
  g.moveTo(x - 78, y - 18); g.quadraticCurveTo(x, y + 26, x + 78, y - 18);
  g.lineTo(x + 58, y - 34); g.lineTo(x - 58, y - 34); g.closePath(); g.fill();
  g.fillStyle = '#f4f1e6'; g.fillRect(x - 58, y - 40, 116, 9);
  g.strokeStyle = '#5a3d26'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(x, y - 36); g.lineTo(x, y - 128); g.stroke();
  g.fillStyle = 'rgba(244,241,230,0.95)'; // furled sail, tied for winter
  g.beginPath(); g.moveTo(x + 3, y - 124); g.lineTo(x + 44, y - 44); g.lineTo(x + 3, y - 44); g.closePath(); g.fill();
  g.fillStyle = '#c1272d';
  g.beginPath(); g.moveTo(x, y - 128); g.lineTo(x + 30 + Math.sin(t * 5 + x) * 4, y - 120); g.lineTo(x, y - 110); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.9)';
  g.beginPath(); g.ellipse(x, y + 14, 84, 15, 0, 0, Math.PI * 2); g.fill();
}

export function drawFishingHut(g, x, y) {
  shadow(g, x, y, 52);
  g.fillStyle = '#2a7f9e'; g.fillRect(x - 42, y - 52, 84, 52);
  g.fillStyle = '#c1272d';
  g.beginPath(); g.moveTo(x - 52, y - 48); g.lineTo(x, y - 92); g.lineTo(x + 52, y - 48); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.92)';
  g.beginPath(); g.moveTo(x - 30, y - 68); g.lineTo(x, y - 92); g.lineTo(x + 30, y - 68); g.lineTo(x, y - 58); g.closePath(); g.fill();
  g.fillStyle = '#ffd873'; g.fillRect(x - 11, y - 38, 22, 20);
  g.strokeStyle = '#4c3620'; g.lineWidth = 4; // fishing rod over a drilled hole
  g.beginPath(); g.moveTo(x + 46, y - 30); g.lineTo(x + 92, y - 58); g.stroke();
  g.fillStyle = '#14507e'; g.beginPath(); g.ellipse(x + 96, y + 8, 17, 7, 0, 0, Math.PI * 2); g.fill();
}
