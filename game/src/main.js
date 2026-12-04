// main.js — the game loop of Signalwake: update, camera, autopilot and
// the glue between input, discovery rules, sound and rendering.

const THRUST = 300;
const MAX_SPEED = 330;
const DRAG = 0.55;
const THRUST_FUEL_PER_S = 2.2;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const world = buildWorld();
let state = newState();
let shot = 0;
let cam = { x: 0, y: 0 };
let lastT = 0;
let shotTime = 1.2; // frozen clock for deterministic screenshots

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function clampCamera() {
  const w = canvas.width;
  const h = canvas.height;
  cam.x = Math.max(0, Math.min(WORLD_W - w, state.ship.x - w / 2));
  cam.y = Math.max(0, Math.min(WORLD_H - h, state.ship.y - h / 2));
  if (WORLD_W < w) cam.x = (WORLD_W - w) / 2;
  if (WORLD_H < h) cam.y = (WORLD_H - h) / 2;
}

function screenToWorld(sx, sy) {
  return { x: sx + cam.x, y: sy + cam.y };
}

function restart() {
  const keepShot = shot;
  state = newState();
  shot = keepShot;
  if (shot) applyShot(state, world, shot);
  lastT = 0;
}

function doScan() {
  if (state.won || state.over) return;
  const site = siteInScanRange(state.ship.x, state.ship.y);
  if (!site) {
    state.message = 'No site in scan range. Fly closer, then press E.';
    soundDenied();
    return;
  }
  const before = discoveryCount(state);
  const result = scanSite(state, site);
  if (result === 'scanned') {
    soundScan();
    if (state.won) soundWin();
  } else if (result === 'refuelled') {
    soundRefuel();
  } else if (result === 'salvage') {
    soundScan();
  } else {
    state.message = result;
    soundDenied();
  }
  void before;
}

function update(dt) {
  const ship = state.ship;
  if (!state.won && !state.over) {
    // Manual thrust.
    const tv = thrustVector();
    let ax = tv.x * THRUST;
    let ay = tv.y * THRUST;
    let manual = tv.x !== 0 || tv.y !== 0;
    // Autopilot: steer toward the clicked target.
    if (!manual && state.nav) {
      const dx = state.nav.x - ship.x;
      const dy = state.nav.y - ship.y;
      const d = Math.hypot(dx, dy);
      if (d < 26) {
        state.nav = null;
      } else {
        ax = (dx / d) * THRUST * 0.8;
        ay = (dy / d) * THRUST * 0.8;
        manual = true;
      }
    }
    if (manual) {
      ship.vx += ax * dt;
      ship.vy += ay * dt;
      const sp = Math.hypot(ship.vx, ship.vy);
      if (sp > MAX_SPEED) {
        ship.vx = (ship.vx / sp) * MAX_SPEED;
        ship.vy = (ship.vy / sp) * MAX_SPEED;
      }
      ship.angle = Math.atan2(ship.vy, ship.vx);
      ship.thrusting = true;
      if (drainFuel(state, THRUST_FUEL_PER_S * dt)) soundLose();
    } else {
      ship.thrusting = false;
    }
    // Drag and movement.
    const drag = Math.max(0, 1 - DRAG * dt);
    ship.vx *= drag;
    ship.vy *= drag;
    ship.x += ship.vx * dt;
    ship.y += ship.vy * dt;
    ship.x = Math.max(30, Math.min(WORLD_W - 30, ship.x));
    ship.y = Math.max(30, Math.min(WORLD_H - 30, ship.y));
    // Salvage pickups.
    for (const p of world.salvage) {
      if (!p.taken && dist(ship.x, ship.y, p.x, p.y) < 30) {
        if (collectSalvage(state, p)) soundPickup();
      }
    }
    // Scan beam fades after a moment.
    if (state.beam) {
      state.beam.t += dt;
      if (state.beam.t > 1.6) state.beam = null;
    }
  }
  clampCamera();
}

function frame(now) {
  const t = shot ? shotTime : now / 1000;
  let dt = 0;
  if (!shot) {
    if (lastT) dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    update(dt);
  } else {
    clampCamera();
  }
  render(ctx, state, world, cam, canvas.width, canvas.height, t);
  requestAnimationFrame(frame);
}

function init() {
  resize();
  window.addEventListener('resize', resize);
  shot = shotFromUrl();
  if (shot) applyShot(state, world, shot);
  attachInput(canvas, {
    onScan: () => doScan(),
    onRestart: () => restart(),
    onMute: () => {
      const m = toggleMute();
      state.message = m ? 'Sound muted. Press M to unmute.' : 'Sound on.';
    },
    onClick: (sx, sy) => {
      ensureAudio();
      if (state.won || state.over) return;
      const w = screenToWorld(sx, sy);
      // Clicking near a site targets the site itself.
      let target = null;
      for (const s of SITES) {
        if (dist(w.x, w.y, s.x, s.y) <= s.r + 40) {
          target = { x: s.x, y: s.y };
          break;
        }
      }
      state.nav = target || w;
    },
  });
  canvas.addEventListener('mousedown', () => ensureAudio(), { once: true });
  requestAnimationFrame(frame);
}

init();
