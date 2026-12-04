// discoveries.js — resources, scanning, the discovery log and the win/lose
// rules of Signalwake. Pure game state: no drawing, no input here.

const FUEL_MAX = 100;
const SCAN_FUEL = 10;
const REFUEL_AMOUNT = 40;
const REFUEL_PRICE = 10;
const SALVAGE_PICKUP = 5;
const FIELD_SALVAGE = 15;

function newState() {
  return {
    ship: { x: 350, y: 800, vx: 0, vy: 0, angle: -Math.PI / 2, thrusting: false },
    fuel: 100,
    salvage: 0,
    discoveries: [], // site ids scanned, in order
    scanned: {}, // site id -> true
    log: [
      'Signalwake online. A lost transmission waits out there.',
      'Follow the signal. Scan sites to learn where it comes from.',
    ],
    won: false,
    over: false,
    noOverlay: false, // staged screenshots skip the win/lose overlay
    nav: null, // {x, y} autopilot target, or null
    beam: null, // {x, y, t} active scan beam, or null
    route: [], // visited site ids, drawn as the discovery route
    message: 'Fly to a site and press E to scan it.',
  };
}

function addLog(state, line) {
  state.log.push(line);
  if (state.log.length > 6) state.log.shift();
}

function discoveryCount(state) {
  return state.discoveries.length;
}

function missionText(state) {
  if (state.won) return 'SIGNAL FOUND — the Gate is open. Mission complete.';
  if (state.over) return 'Fuel exhausted. Press R to fly again.';
  if (discoveryCount(state) >= 3) {
    return 'The signal is at the Listening Gate. Go scan it to win.';
  }
  return `Scan ${3 - discoveryCount(state)} more site${3 - discoveryCount(state) === 1 ? '' : 's'} to triangulate the signal.`;
}

// Scan the site the ship is near. Returns a short result string.
function scanSite(state, site) {
  if (state.won || state.over) return 'The mission is over.';
  if (!site) return 'No site in scan range.';
  if (site.id === 'depot') return refuel(state);
  if (state.fuel < site.scanCost) return 'Not enough fuel to scan.';
  if (site.id === 'ember') {
    state.fuel -= site.scanCost;
    state.salvage += FIELD_SALVAGE;
    addLog(state, site.log);
    state.beam = { x: site.x, y: site.y, t: 0 };
    state.message = `+${FIELD_SALVAGE} salvage from the Ember field.`;
    return 'salvage';
  }
  if (site.id === 'gate' && discoveryCount(state) < (site.needsDiscoveries || 3)) {
    return `The Gate stays silent. Scan ${site.needsDiscoveries - discoveryCount(state)} more site(s) first.`;
  }
  if (state.scanned[site.id]) return `${site.name} is already charted.`;
  state.fuel -= site.scanCost;
  state.scanned[site.id] = true;
  state.discoveries.push(site.id);
  state.route.push(site.id);
  addLog(state, site.log);
  state.beam = { x: site.x, y: site.y, t: 0 };
  if (site.id === 'gate') {
    state.won = true;
    state.message = 'SIGNAL FOUND — the Gate is open. Mission complete.';
  } else {
    state.message = `${site.name} charted. ${discoveryCount(state)}/4 discoveries.`;
  }
  return 'scanned';
}

// Refuel at the depot: salvage pays for fuel.
function refuel(state) {
  if (state.fuel >= FUEL_MAX) return 'Tanks already full.';
  if (state.salvage < REFUEL_PRICE) {
    return `Need ${REFUEL_PRICE} salvage to refuel. Collect drifting salvage.`;
  }
  state.salvage -= REFUEL_PRICE;
  state.fuel = Math.min(FUEL_MAX, state.fuel + REFUEL_AMOUNT);
  addLog(state, 'Tanks topped up at the Fuel Depot.');
  state.message = `Refuelled +${REFUEL_AMOUNT} fuel for ${REFUEL_PRICE} salvage.`;
  return 'refuelled';
}

// Collect a drifting salvage pickup the ship flies through.
function collectSalvage(state, pickup) {
  if (pickup.taken) return false;
  pickup.taken = true;
  state.salvage += SALVAGE_PICKUP;
  addLog(state, `Salvaged ${SALVAGE_PICKUP} units of drifting metal.`);
  return true;
}

// Drain fuel while thrusting; returns true the moment fuel runs out.
function drainFuel(state, amount) {
  if (state.won || state.over) return false;
  state.fuel = Math.max(0, state.fuel - amount);
  if (state.fuel <= 0) {
    state.over = true;
    state.message = 'Fuel exhausted. Press R to fly again.';
    addLog(state, 'Fuel exhausted. The ship drifts dark.');
    return true;
  }
  return false;
}
