// input.js — keyboard and mouse for Signalwake.
// WASD / arrows thrust, E or Space scans, R restarts, M mutes.
// Clicking a site (or anywhere) sets an autopilot target.

const keys = {};

function isDown(code) {
  return !!keys[code];
}

function thrustVector() {
  let x = 0;
  let y = 0;
  if (isDown('KeyA') || isDown('ArrowLeft')) x -= 1;
  if (isDown('KeyD') || isDown('ArrowRight')) x += 1;
  if (isDown('KeyW') || isDown('ArrowUp')) y -= 1;
  if (isDown('KeyS') || isDown('ArrowDown')) y += 1;
  if (x !== 0 && y !== 0) {
    const inv = 1 / Math.hypot(x, y);
    x *= inv;
    y *= inv;
  }
  return { x, y };
}

function attachInput(canvas, hooks) {
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (e.repeat) return;
    keys[e.code] = true;
    if (e.code === 'KeyE' || e.code === 'Space') hooks.onScan();
    if (e.code === 'KeyR') hooks.onRestart();
    if (e.code === 'KeyM') hooks.onMute();
  });
  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });
  window.addEventListener('blur', () => {
    for (const k of Object.keys(keys)) keys[k] = false;
  });
  canvas.addEventListener('mousedown', (e) => {
    hooks.onClick(e.offsetX, e.offsetY);
  });
}
