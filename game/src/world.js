// world.js — the geography of Frostmere fjord.
// One job: where everything is. Landmarks, trails, the frozen lake, forests,
// villages and every collectible — plus the pre-rendered terrain painting.

export const WORLD = { w: 4600, h: 3200 };
export const VIEW = { w: 1280, h: 720 };

// Deterministic random so the fjord is identical on every visit and screenshot.
export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const LANDMARKS = [
  { name: 'Hearthholm Village', x: 950, y: 2050, kind: 'village' },
  { name: 'Mirrorice Lake', x: 2350, y: 1750, kind: 'lake' },
  { name: 'Westpine Brazier', x: 650, y: 900, kind: 'brazier' },
  { name: 'Fjordgate Brazier', x: 2350, y: 820, kind: 'brazier' },
  { name: 'Eastcliff Brazier', x: 3950, y: 1150, kind: 'brazier' },
  { name: 'Southmere Brazier', x: 2900, y: 2650, kind: 'brazier' },
  { name: 'Ice Cave', x: 3650, y: 560, kind: 'cave' },
  { name: 'Hot Springs', x: 1500, y: 2750, kind: 'springs' },
  { name: 'Lighthouse', x: 4200, y: 2350, kind: 'lighthouse' },
  { name: 'Summit Shrine', x: 2300, y: 430, kind: 'shrine' },
  { name: 'Stone Circle', x: 1300, y: 1200, kind: 'stones' },
  { name: 'Frozen Waterfall', x: 3350, y: 380, kind: 'waterfall' },
  { name: 'Reindeer Meadow', x: 1750, y: 950, kind: 'meadow' },
  { name: 'Windmill', x: 1180, y: 1620, kind: 'windmill' },
  { name: 'Ice Harbour', x: 3850, y: 2600, kind: 'harbour' },
];

// Packed-snow sled trails: the route network the gold guide follows visually.
export const TRAILS = [
  [[820, 2280], [950, 2050], [1180, 1620], [1300, 1200], [650, 900]],
  [[950, 2050], [1500, 2750], [2900, 2650], [3850, 2600], [4200, 2350]],
  [[1180, 1620], [1750, 1250], [2350, 1080], [2350, 820], [2300, 430]],
  [[2350, 820], [3000, 700], [3650, 560], [3950, 1150], [4200, 2350]],
  [[1750, 1250], [2350, 1750], [2900, 2650]],
  [[2350, 1750], [3300, 1900], [3850, 2600]],
  [[1300, 1200], [1750, 950], [2350, 820]],
  [[3000, 700], [3350, 380], [3650, 560]],
];

export const LAKE = { x: 2350, y: 1750, rx: 980, ry: 560 };

export function onIce(x, y) {
  const dx = (x - LAKE.x) / LAKE.rx, dy = (y - LAKE.y) / LAKE.ry;
  if (dx * dx + dy * dy < 1) return true;
  return x > 4050 && y > 1500; // the fjord channel past the lighthouse
}

export function buildCrystals() {
  return [
    { x: 3620, y: 620, taken: false, where: 'Ice Cave' },
    { x: 3720, y: 500, taken: false, where: 'Ice Cave' },
    { x: 2050, y: 1600, taken: false, where: 'Mirrorice Lake' },
    { x: 2680, y: 1950, taken: false, where: 'Mirrorice Lake' },
    { x: 1300, y: 1200, taken: false, where: 'Stone Circle' },
    { x: 3350, y: 470, taken: false, where: 'Frozen Waterfall' },
  ];
}

export function buildBraziers() {
  return [
    { name: 'Westpine Brazier', x: 650, y: 900, lit: false },
    { name: 'Fjordgate Brazier', x: 2350, y: 820, lit: false },
    { name: 'Eastcliff Brazier', x: 3950, y: 1150, lit: false },
    { name: 'Southmere Brazier', x: 2900, y: 2650, lit: false },
  ];
}

export function buildBells() {
  const rng = mulberry(20261226);
  const spots = [
    [700, 2300], [1150, 1900], [1500, 1500], [1900, 2100], [2350, 1350], [2800, 1500],
    [3200, 1200], [3600, 1600], [4000, 1900], [1100, 2650], [2000, 2750], [2500, 2350],
    [3400, 2300], [900, 1300], [1600, 700], [2700, 600], [3150, 900], [4200, 900],
    [500, 1700], [500, 2800], [4300, 2900], [2050, 500], [1450, 3050], [3750, 2950],
  ];
  return spots.map(([x, y]) => ({ x: x + (rng() - 0.5) * 60, y: y + (rng() - 0.5) * 60, taken: false }));
}

export function buildNpcs() {
  return [
    { id: 'maren', name: 'Elder Maren', x: 950, y: 1985, homeX: 950, homeY: 1985, coat: '#7b2d8b', wander: 0 },
    { id: 'finn', name: 'Keeper Finn', x: 4185, y: 2285, homeX: 4185, homeY: 2285, coat: '#e8b13a', wander: 0 },
    { id: 'petra', name: 'Petra', x: 830, y: 2120, homeX: 830, homeY: 2120, coat: '#d1495b', wander: 70 },
    { id: 'tomas', name: 'Tomas', x: 2150, y: 1850, homeX: 2150, homeY: 1850, coat: '#2a7f9e', wander: 90 },
    { id: 'sanna', name: 'Sanna', x: 1750, y: 1010, homeX: 1750, homeY: 1010, coat: '#3f9e4d', wander: 120 },
    { id: 'bram', name: 'Bram', x: 1500, y: 2660, homeX: 1500, homeY: 2660, coat: '#e07a2f', wander: 80 },
    { id: 'ilse', name: 'Ilse', x: 1180, y: 1700, homeX: 1180, homeY: 1700, coat: '#4a6fd4', wander: 60 },
    { id: 'oskar', name: 'Oskar', x: 3850, y: 2500, homeX: 3850, homeY: 2500, coat: '#8a5a33', wander: 100 },
  ];
}

// Cabins of Hearthholm plus outposts: x, y, roof colour, scale.
export function buildCabins() {
  return [
    [760, 1920, '#c1272d', 1.1], [1010, 1900, '#a31e22', 1.0], [1140, 2050, '#c1272d', 1.15],
    [720, 2140, '#8f1d2c', 0.95], [1080, 2220, '#c1272d', 1.0], [880, 2280, '#a31e22', 0.9],
    [1250, 1880, '#c1272d', 0.9], [640, 2000, '#a31e22', 0.85],
    [1500, 2580, '#8f1d2c', 0.9], [3880, 2420, '#c1272d', 0.95], [4020, 2620, '#a31e22', 0.85],
    [1750, 830, '#8f1d2c', 0.85], [3580, 700, '#a31e22', 0.8],
  ].map(([x, y, roof, s]) => ({ x, y, roof, s }));
}

const FORESTS = [
  [500, 700, 520, 380], [1100, 500, 620, 340], [2900, 450, 560, 320], [4100, 600, 480, 420],
  [450, 1450, 420, 560], [4300, 1500, 360, 520], [700, 2750, 620, 380], [2100, 2900, 700, 320],
  [3450, 2900, 620, 340], [1500, 1050, 420, 300], [3200, 1050, 460, 300], [950, 2450, 380, 260],
];

export function scatterNature() {
  const rng = mulberry(77123);
  const pines = [], rocks = [], drifts = [], posts = [];
  for (const [cx, cy, rx, ry] of FORESTS) {
    const n = Math.floor((rx * ry) / 5200);
    for (let i = 0; i < n; i++) {
      const a = rng() * Math.PI * 2, r = Math.sqrt(rng());
      const x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r;
      if (onIce(x, y)) continue;
      pines.push({ x, y, s: 0.75 + rng() * 0.85, hue: rng() });
    }
  }
  // Lone pines and rocks sprinkled over the open snowfields.
  for (let i = 0; i < 260; i++) {
    const x = 120 + rng() * (WORLD.w - 240), y = 260 + rng() * (WORLD.h - 380);
    if (onIce(x, y) || Math.hypot(x - 950, y - 2050) < 330) continue;
    if (rng() < 0.62) pines.push({ x, y, s: 0.7 + rng() * 0.7, hue: rng() });
    else rocks.push({ x, y, s: 0.6 + rng() * 1.1, rot: rng() * Math.PI });
  }
  for (let i = 0; i < 340; i++) {
    drifts.push({ x: rng() * WORLD.w, y: rng() * WORLD.h, rx: 60 + rng() * 190, ry: 16 + rng() * 42, a: rng() });
  }
  // Lantern posts along every trail so routes read at a glance, day or night.
  for (const trail of TRAILS) {
    for (let i = 0; i < trail.length - 1; i++) {
      const [x1, y1] = trail[i], [x2, y2] = trail[i + 1];
      const len = Math.hypot(x2 - x1, y2 - y1), steps = Math.floor(len / 300);
      for (let s = 1; s <= steps; s++) {
        const t = s / (steps + 1);
        posts.push({ x: x1 + (x2 - x1) * t + 26, y: y1 + (y2 - y1) * t + 10 });
      }
    }
  }
  pines.sort((a, b) => a.y - b.y);
  return { pines, rocks, drifts, posts };
}

// Paint the whole fjord once onto an offscreen canvas; the game then blits
// the visible window each frame, which keeps movement at a steady 60 fps.
export function paintTerrain(nature) {
  const c = document.createElement('canvas');
  c.width = WORLD.w; c.height = WORLD.h;
  const g = c.getContext('2d');
  const rng = mulberry(4451);

  // Snowfield base: deep blue-violet in the north, brighter toward the shore.
  const base = g.createLinearGradient(0, 0, 0, WORLD.h);
  base.addColorStop(0, '#b9d2ea'); base.addColorStop(0.45, '#d9eaf6'); base.addColorStop(1, '#eef6fb');
  g.fillStyle = base; g.fillRect(0, 0, WORLD.w, WORLD.h);

  // Wind drifts: soft violet shadow scoops that give the snow its shape.
  for (const d of nature.drifts) {
    g.fillStyle = d.a < 0.5 ? 'rgba(146,170,214,0.20)' : 'rgba(255,255,255,0.35)';
    g.beginPath(); g.ellipse(d.x, d.y, d.rx, d.ry, -0.25, 0, Math.PI * 2); g.fill();
  }

  // Forest floor tint under the pine stands.
  for (const [cx, cy, rx, ry] of FORESTS) {
    const grad = g.createRadialGradient(cx, cy, 10, cx, cy, rx);
    grad.addColorStop(0, 'rgba(31,84,74,0.34)'); grad.addColorStop(1, 'rgba(31,84,74,0)');
    g.fillStyle = grad;
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
  }

  // Mirrorice Lake and the fjord channel: turquoise ice, white cracks.
  const ice = g.createRadialGradient(LAKE.x - 260, LAKE.y - 160, 80, LAKE.x, LAKE.y, LAKE.rx);
  ice.addColorStop(0, '#a8e6e2'); ice.addColorStop(0.55, '#5fc4cf'); ice.addColorStop(1, '#2f8fae');
  g.fillStyle = ice;
  g.beginPath(); g.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, Math.PI * 2); g.fill();
  g.fillRect(4050, 1500, WORLD.w - 4050, WORLD.h - 1500);
  g.strokeStyle = 'rgba(240,255,255,0.75)'; g.lineWidth = 7;
  g.beginPath(); g.ellipse(LAKE.x, LAKE.y, LAKE.rx - 6, LAKE.ry - 6, 0, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 2;
  for (let i = 0; i < 46; i++) { // pressure cracks spidering across the ice
    let x = LAKE.x + (rng() - 0.5) * LAKE.rx * 1.6, y = LAKE.y + (rng() - 0.5) * LAKE.ry * 1.6;
    g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 5; s++) { x += (rng() - 0.5) * 190; y += (rng() - 0.5) * 90; g.lineTo(x, y); }
    g.stroke();
  }
  // Aurora light already shimmering faintly in the ice.
  for (let band = 0; band < 3; band++) {
    g.strokeStyle = ['rgba(90,255,170,0.20)', 'rgba(120,200,255,0.18)', 'rgba(190,130,255,0.16)'][band];
    g.lineWidth = 26 - band * 6;
    g.beginPath();
    for (let x = LAKE.x - LAKE.rx + 60; x <= LAKE.x + LAKE.rx - 60; x += 40) {
      const y = LAKE.y - 190 + band * 130 + Math.sin(x / 230 + band * 2) * 46;
      x === LAKE.x - LAKE.rx + 60 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.stroke();
  }

  // Hot springs: steaming teal pools ringed with dark wet rock.
  for (const [x, y, r] of [[1450, 2720, 95], [1580, 2820, 70], [1380, 2860, 58]]) {
    g.fillStyle = '#4a4238'; g.beginPath(); g.ellipse(x, y, r + 26, (r + 26) * 0.62, 0, 0, Math.PI * 2); g.fill();
    const pool = g.createRadialGradient(x, y, 4, x, y, r);
    pool.addColorStop(0, '#b8fff2'); pool.addColorStop(1, '#1f9e9a');
    g.fillStyle = pool; g.beginPath(); g.ellipse(x, y, r, r * 0.62, 0, 0, Math.PI * 2); g.fill();
  }

  // Packed sled trails with runner grooves.
  for (const trail of TRAILS) {
    for (const [width, style] of [[46, 'rgba(196,214,232,0.9)'], [34, '#e8f1f8']]) {
      g.strokeStyle = style; g.lineWidth = width; g.lineJoin = 'round'; g.lineCap = 'round';
      g.beginPath(); trail.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    }
    g.strokeStyle = 'rgba(120,150,190,0.55)'; g.lineWidth = 3; g.setLineDash([16, 14]);
    g.beginPath(); trail.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    g.setLineDash([]);
  }

  // The northern mountain wall and its foothill ridges.
  paintMountains(g, rng);
  return c;
}

function paintMountains(g, rng) {
  // Back range: tall violet peaks with snow caps along the top of the world.
  for (let x = -120; x < WORLD.w + 160; x += 150 + rng() * 90) {
    const h = 300 + rng() * 230, w = 300 + rng() * 190;
    g.fillStyle = '#5d6fa8';
    g.beginPath(); g.moveTo(x - w / 2, 430); g.lineTo(x, 430 - h); g.lineTo(x + w / 2, 430); g.closePath(); g.fill();
    g.fillStyle = '#48598f';
    g.beginPath(); g.moveTo(x, 430 - h); g.lineTo(x + w / 2, 430); g.lineTo(x + w * 0.08, 430); g.closePath(); g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.moveTo(x - w * 0.16, 430 - h * 0.72); g.lineTo(x, 430 - h); g.lineTo(x + w * 0.16, 430 - h * 0.72);
    g.lineTo(x + w * 0.05, 430 - h * 0.62); g.lineTo(x - w * 0.04, 430 - h * 0.66); g.closePath(); g.fill();
  }
  // Foothill ridge the trails climb over, with a rocky face.
  const ridge = g.createLinearGradient(0, 330, 0, 620);
  ridge.addColorStop(0, 'rgba(230,240,250,0)'); ridge.addColorStop(1, 'rgba(168,190,222,0.85)');
  g.fillStyle = ridge; g.fillRect(0, 330, WORLD.w, 290);
  g.fillStyle = 'rgba(90,104,140,0.5)';
  for (let i = 0; i < 130; i++) {
    const x = rng() * WORLD.w, y = 400 + rng() * 210, s = 12 + rng() * 34;
    g.beginPath(); g.moveTo(x - s, y); g.lineTo(x, y - s * 0.8); g.lineTo(x + s, y); g.closePath(); g.fill();
  }
}
