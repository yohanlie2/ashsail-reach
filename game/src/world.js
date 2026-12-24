// Ashsail Reach world data: one volcanic ash desert, crossed on foot or by
// wind-sail cart. Pure data and terrain maths, no canvas, so tests can import it.

export const WORLD = { w: 3800, h: 2700 };

export const LANDMARKS = [
  { id: 'oasis', name: 'Sable Oasis', kind: 'town', x: 760, y: 1980, r: 300 },
  { id: 'volcano', name: 'Mount Cindervault', kind: 'volcano', x: 3050, y: 520, r: 420 },
  { id: 'spires', name: 'Obsidian Spires', kind: 'spires', x: 1980, y: 820, r: 260 },
  { id: 'temple', name: 'Buried Sun Temple', kind: 'temple', x: 1420, y: 1420, r: 240 },
  { id: 'lavafalls', name: 'Ember Falls', kind: 'lavafalls', x: 2720, y: 1560, r: 260 },
  { id: 'salt', name: 'Mirror Salt Flats', kind: 'salt', x: 1180, y: 420, r: 340 },
  { id: 'canyon', name: 'Howling Canyon', kind: 'canyon', x: 3350, y: 2220, r: 300 },
  { id: 'wreck', name: 'The Beached Ark', kind: 'wreck', x: 430, y: 760, r: 220 },
];

export const SHRINES = [
  { id: 'shrine-oasis', name: 'Oasis Wind Shrine', x: 1010, y: 1740 },
  { id: 'shrine-salt', name: 'Salt Wind Shrine', x: 1180, y: 430 },
  { id: 'shrine-temple', name: 'Temple Wind Shrine', x: 1500, y: 1330 },
  { id: 'shrine-spires', name: 'Spire Wind Shrine', x: 2070, y: 760 },
  { id: 'shrine-falls', name: 'Ember Wind Shrine', x: 2620, y: 1460 },
  { id: 'shrine-canyon', name: 'Canyon Wind Shrine', x: 3260, y: 2130 },
];

export const NPCS = [
  { id: 'keeper', name: 'Keeper Sari', x: 820, y: 1900, color: '#e4572e',
    lines: ['The ash storm is coming off Cindervault, sailor.',
            'Raise all six wind shrines and the Reach will breathe again.',
            'Your sail cart waits by the palms. E climbs aboard.'] },
  { id: 'smith', name: 'Bram the Hullwright', x: 690, y: 2060, color: '#2a9d8f',
    lines: ['Sail with the wind at your back, never straight into it.',
            'Salt flats are fast. Lava is not a shortcut. Trust me.'] },
  { id: 'child', name: 'Pip', x: 900, y: 2050, color: '#f2c14e',
    lines: ['I hid ember shards all over the Reach!',
            'Fourteen of them. Bet you cannot find them all.'] },
  { id: 'hermit', name: 'Old Tua', x: 1460, y: 1500, color: '#9b5de5',
    lines: ['The temple sank in one night of ash, long ago.',
            'Its shrine still remembers the old wind roads.'] },
  { id: 'scout', name: 'Rin the Scout', x: 2560, y: 1620, color: '#00bbf9',
    lines: ['Ember Falls sings when the wind turns east.',
            'Mind the lava river south of here, it bites.'] },
];

export const SHARDS = [
  [520, 1120], [980, 1520], [1240, 980], [1620, 560], [1780, 1180],
  [2240, 1080], [2460, 620], [2920, 1080], [3100, 1900], [2820, 2260],
  [2060, 1980], [1560, 2140], [640, 2420], [3520, 1420],
].map(([x, y], i) => ({ id: 'shard-' + i, x, y }));

// Wind roads: the old cart routes between landmarks, drawn as pale tracks.
export const ROADS = [
  [[760, 1980], [1010, 1740], [1280, 1560], [1420, 1420]],
  [[1420, 1420], [1700, 1120], [1980, 820]],
  [[1980, 820], [2320, 1180], [2620, 1460], [2720, 1560]],
  [[760, 1980], [900, 1400], [1060, 880], [1180, 430]],
  [[2720, 1560], [3000, 1900], [3260, 2130], [3350, 2220]],
  [[430, 760], [760, 1200], [760, 1980]],
  [[1180, 430], [1700, 430], [2400, 480], [3050, 520]],
];

// The lava river: a sine band running down from the volcano.
export function lavaCenterX(y) {
  return 2880 + Math.sin(y / 420) * 260 + (y > 1500 ? (y - 1500) * 0.18 : 0);
}
export function inLava(x, y) {
  if (y < 620) return false;
  return Math.abs(x - lavaCenterX(y)) < 54;
}

function ellipse(x, y, cx, cy, rx, ry) {
  const dx = (x - cx) / rx, dy = (y - cy) / ry;
  return dx * dx + dy * dy;
}

export function terrainAt(x, y) {
  if (inLava(x, y)) return 'lava';
  if (ellipse(x, y, 760, 1980, 330, 250) < 1) {
    return ellipse(x, y, 760, 2000, 170, 105) < 1 ? 'water' : 'oasis';
  }
  if (ellipse(x, y, 1180, 420, 430, 250) < 1) return 'salt';
  if (ellipse(x, y, 3050, 520, 470, 360) < 1) return 'volcano';
  if (ellipse(x, y, 3350, 2220, 360, 300) < 1) return 'canyon';
  if (ellipse(x, y, 1500, 1900, 700, 430) < 1) return 'dunes';
  if (ellipse(x, y, 430, 760, 300, 240) < 1) return 'wreckfield';
  return 'ash';
}

// How fast each surface lets you move, foot and sail cart separately.
export const SURFACE_SPEED = {
  ash:      { foot: 1.0,  cart: 1.0 },
  dunes:    { foot: 0.82, cart: 1.18 },
  salt:     { foot: 1.05, cart: 1.45 },
  oasis:    { foot: 1.0,  cart: 0.55 },
  water:    { foot: 0.45, cart: 0.0 },
  volcano:  { foot: 0.78, cart: 0.7 },
  canyon:   { foot: 0.9,  cart: 0.8 },
  wreckfield: { foot: 0.92, cart: 0.85 },
  lava:     { foot: 0.0,  cart: 0.0 },
};

// Wind: direction it blows TOWARD, radians. It veers slowly all day.
export function windAt(tSeconds) {
  const base = -0.5 + Math.sin(tSeconds / 47) * 0.85 + Math.sin(tSeconds / 13) * 0.18;
  const strength = 0.72 + 0.28 * Math.sin(tSeconds / 29 + 1.7);
  return { angle: base, strength };
}

// Sail power: full with the wind behind you, nothing head-on. 0..1
export function sailPower(heading, windAngle) {
  const dot = Math.cos(heading - windAngle);
  return Math.max(0, (dot + 0.35) / 1.35);
}

export function dist(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}

export function nearestLandmark(x, y) {
  let best = null, bestD = Infinity;
  for (const lm of LANDMARKS) {
    const d = dist(x, y, lm.x, lm.y);
    if (d < bestD) { bestD = d; best = lm; }
  }
  return { landmark: best, distance: bestD };
}

// Deterministic scatter for rocks, palms, bones: same world every load.
export function scatter(seed, count, w = WORLD.w, h = WORLD.h) {
  let s = seed >>> 0;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push({ x: rnd() * w, y: rnd() * h, s: 0.6 + rnd() * 0.9, r: rnd() * Math.PI * 2 });
  }
  return out;
}
