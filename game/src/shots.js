// shots.js — deterministic screenshot presets for Signalwake.
// ?shot=1..4 freezes the game in a staged state so each screenshot shows
// the ship, a site worth reaching, resource numbers and the discovery log.

function applyShot(state, world, n) {
  state.noOverlay = true; // keep the ship visible in every staged shot
  const glass = siteById('glass');
  const wreck = siteById('wreck');
  const storm = siteById('storm');
  const gate = siteById('gate');
  const placeShip = (site, dx, dy) => {
    state.ship.x = site.x + dx;
    state.ship.y = site.y + dy;
    state.ship.vx = 0;
    state.ship.vy = 0;
    state.ship.angle = Math.atan2(site.y - state.ship.y, site.x - state.ship.x);
    state.nav = { x: site.x, y: site.y };
  };
  if (n === 1) {
    placeShip(glass, 210, 90);
    state.fuel = 84;
    state.salvage = 12;
    state.scanned = { glass: true };
    state.discoveries = ['glass'];
    state.route = ['glass'];
    state.log = [
      'Signalwake online. A lost transmission waits out there.',
      'Approaching Glass Moon — crystal canyons glow below.',
      'Detected echoes beneath the surface.',
    ];
    state.message = 'Glass Moon charted. 1/4 discoveries.';
  } else if (n === 2) {
    placeShip(wreck, 200, 110);
    state.fuel = 61;
    state.salvage = 27;
    state.scanned = { glass: true, wreck: true };
    state.discoveries = ['glass', 'wreck'];
    state.route = ['glass', 'wreck'];
    state.log = [
      'Detected echoes beneath the surface.',
      'Drifting through the Wreck Orchard — dead ships everywhere.',
      'Recovered an unfamiliar navigation chart.',
    ];
    state.message = 'Wreck Orchard charted. 2/4 discoveries.';
  } else if (n === 3) {
    placeShip(storm, 250, 140);
    state.fuel = 39;
    state.salvage = 41;
    state.scanned = { glass: true, wreck: true, storm: true };
    state.discoveries = ['glass', 'wreck', 'storm'];
    state.route = ['glass', 'wreck', 'storm'];
    state.log = [
      'Recovered an unfamiliar navigation chart.',
      'The Living Storm hums. Something glows inside the clouds.',
      'The signal responds to movement.',
    ];
    state.message = 'Living Storm charted. 3/4 discoveries. The Gate is next.';
    // Aim the scan beam at the brightest creature in the storm.
    const c = world.creatures[0];
    state.beam = { x: c.x, y: c.y, t: 0 };
  } else if (n === 4) {
    placeShip(gate, -260, 60);
    state.fuel = 22;
    state.salvage = 58;
    state.scanned = { glass: true, wreck: true, storm: true, gate: true };
    state.discoveries = ['glass', 'wreck', 'storm', 'gate'];
    state.route = ['glass', 'wreck', 'storm', 'gate'];
    state.log = [
      'The signal responds to movement.',
      'Triangulation complete. The Gate is the source.',
      'Someone left the door open.',
    ];
    state.won = true;
    state.message = 'SIGNAL FOUND — the Gate is open. Mission complete.';
    state.beam = { x: gate.x, y: gate.y, t: 0 };
  }
  return n >= 1 && n <= 4;
}

// Read ?shot=N from the page URL. Returns 0 when absent or invalid.
function shotFromUrl() {
  try {
    const q = new URLSearchParams(window.location.search);
    const n = parseInt(q.get('shot') || '0', 10);
    return n >= 1 && n <= 4 ? n : 0;
  } catch (err) {
    return 0;
  }
}
