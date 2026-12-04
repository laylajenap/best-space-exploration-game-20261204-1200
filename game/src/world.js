// world.js — the star system of Signalwake: its six sites, the background
// stars and nebulae, the asteroid field and the drifting salvage.
// All placements are seeded, so the map is identical on every load.

const WORLD_W = 2600;
const WORLD_H = 1600;
const WORLD_SEED = 20261204;

const SITES = [
  {
    id: 'glass',
    name: 'Glass Moon',
    kind: 'moon',
    x: 520, y: 420, r: 92,
    color: '#5fe8d8',
    blurb: 'A turquoise planet split by glowing crystal canyons.',
    scanCost: 10,
    log: 'Detected echoes beneath the surface.',
  },
  {
    id: 'wreck',
    name: 'Wreck Orchard',
    kind: 'wreck',
    x: 1150, y: 300, r: 82,
    color: '#ffb347',
    blurb: 'Dead ships drift in a slow orbit around a burnt-out star.',
    scanCost: 10,
    log: 'Recovered an unfamiliar navigation chart.',
  },
  {
    id: 'storm',
    name: 'Living Storm',
    kind: 'storm',
    x: 1780, y: 920, r: 122,
    color: '#c78bff',
    blurb: 'A violet gas giant. Something luminous moves in its clouds.',
    scanCost: 10,
    log: 'The signal responds to movement.',
  },
  {
    id: 'gate',
    name: 'Listening Gate',
    kind: 'gate',
    x: 2280, y: 430, r: 112,
    color: '#ffd76a',
    blurb: 'A giant golden ring framing a far galaxy. The final signal.',
    scanCost: 10,
    log: 'Someone left the door open.',
    needsDiscoveries: 3,
  },
  {
    id: 'depot',
    name: 'Fuel Depot',
    kind: 'depot',
    x: 700, y: 1180, r: 72,
    color: '#7dff8a',
    blurb: 'A crewed refuelling station. Fuel costs salvage here.',
    scanCost: 0,
    log: 'Tanks topped up at the Fuel Depot.',
  },
  {
    id: 'ember',
    name: 'Ember Asteroid Field',
    kind: 'field',
    x: 1520, y: 1280, r: 104,
    color: '#ff8a5c',
    blurb: 'Warm rocks, rich in salvageable metal.',
    scanCost: 5,
    log: 'Pulled raw salvage from the Ember field.',
  },
];

function siteById(id) {
  return SITES.find((s) => s.id === id) || null;
}

// Build the decorative world from the fixed seed: stars, nebula blobs,
// asteroids inside the Ember field, and drifting salvage pickups.
function buildWorld() {
  const rng = makeRng(WORLD_SEED);
  const stars = [];
  for (let i = 0; i < 420; i++) {
    stars.push({
      x: randRange(rng, 0, WORLD_W),
      y: randRange(rng, 0, WORLD_H),
      r: randRange(rng, 0.6, 2.2),
      tw: randRange(rng, 0.4, 1.6),
      ph: randRange(rng, 0, Math.PI * 2),
      warm: rng() < 0.22,
    });
  }
  const nebulae = [];
  const nebColors = ['#1d2f6e', '#4a2060', '#0d4a4a', '#5a2a12'];
  for (let i = 0; i < 9; i++) {
    nebulae.push({
      x: randRange(rng, 0, WORLD_W),
      y: randRange(rng, 0, WORLD_H),
      r: randRange(rng, 260, 520),
      color: nebColors[i % nebColors.length],
    });
  }
  const asteroids = [];
  const field = siteById('ember');
  for (let i = 0; i < 26; i++) {
    const a = randRange(rng, 0, Math.PI * 2);
    const d = randRange(rng, 10, field.r + 40);
    asteroids.push({
      x: field.x + Math.cos(a) * d,
      y: field.y + Math.sin(a) * d * 0.8,
      r: randRange(rng, 7, 22),
      rot: randRange(rng, 0, Math.PI * 2),
      points: 7,
    });
  }
  const salvage = [];
  const salvageSpots = [
    [380, 760], [880, 640], [980, 1080], [1330, 620], [1420, 980],
    [1660, 560], [1980, 760], [2100, 1080], [2360, 900], [620, 900],
    [1080, 1420], [1900, 1300], [760, 240], [2050, 240],
  ];
  for (const [x, y] of salvageSpots) {
    salvage.push({ x, y, taken: false, bob: randRange(rng, 0, Math.PI * 2) });
  }
  // Luminous creatures drifting inside the Living Storm.
  const creatures = [];
  const storm = siteById('storm');
  for (let i = 0; i < 7; i++) {
    const a = randRange(rng, 0, Math.PI * 2);
    const d = randRange(rng, 20, storm.r - 18);
    creatures.push({
      x: storm.x + Math.cos(a) * d,
      y: storm.y + Math.sin(a) * d * 0.75,
      r: randRange(rng, 4, 8),
      ph: randRange(rng, 0, Math.PI * 2),
    });
  }
  return { stars, nebulae, asteroids, salvage, creatures };
}

function dist(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

// The closest site to a point, with its distance.
function nearestSite(x, y) {
  let best = null;
  let bestD = Infinity;
  for (const s of SITES) {
    const d = dist(x, y, s.x, s.y) - s.r;
    if (d < bestD) {
      bestD = d;
      best = s;
    }
  }
  return { site: best, gap: Math.max(0, Math.round(bestD)) };
}

// A site the ship is close enough to scan (edge within 110 px).
function siteInScanRange(x, y) {
  for (const s of SITES) {
    if (dist(x, y, s.x, s.y) <= s.r + 110) return s;
  }
  return null;
}
