// render.js — every pixel of Signalwake is drawn in code: the starfield,
// nebulae, planets, wrecks, the golden Gate, the ship, and the HUD.
// No images, no fonts from the network; system fonts only.

function drawBackground(ctx, world, cam, w, h, t) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#04061a');
  g.addColorStop(0.55, '#0a0d2b');
  g.addColorStop(1, '#12081f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  for (const n of world.nebulae) {
    const sx = n.x - cam.x;
    const sy = n.y - cam.y;
    if (sx < -n.r || sx > w + n.r || sy < -n.r || sy > h + n.r) continue;
    const rg = ctx.createRadialGradient(sx, sy, 0, sx, sy, n.r);
    rg.addColorStop(0, n.color + '55');
    rg.addColorStop(1, n.color + '00');
    ctx.fillStyle = rg;
    ctx.fillRect(sx - n.r, sy - n.r, n.r * 2, n.r * 2);
  }
  for (const s of world.stars) {
    const sx = s.x - cam.x;
    const sy = s.y - cam.y;
    if (sx < 0 || sx > w || sy < 0 || sy > h) continue;
    const a = 0.35 + 0.65 * Math.abs(Math.sin(t * s.tw + s.ph));
    ctx.fillStyle = s.warm ? `rgba(255,220,170,${a})` : `rgba(220,235,255,${a})`;
    ctx.beginPath();
    ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function glowCircle(ctx, x, y, r, color, alpha) {
  const rg = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 1.6);
  rg.addColorStop(0, color + '44');
  rg.addColorStop(1, color + '00');
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.6, 0, Math.PI * 2);
  ctx.fill();
  void alpha;
}

function drawSite(ctx, site, world, t) {
  const x = site.x;
  const y = site.y;
  glowCircle(ctx, x, y, site.r, site.color, 1);
  ctx.save();
  ctx.translate(x, y);
  if (site.kind === 'moon') {
    const g = ctx.createRadialGradient(-site.r * 0.3, -site.r * 0.3, 6, 0, 0, site.r);
    g.addColorStop(0, '#8ff5e6');
    g.addColorStop(0.6, '#2fbfae');
    g.addColorStop(1, '#0d5a52');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, site.r, 0, Math.PI * 2);
    ctx.fill();
    // Glowing crystal canyons splitting the surface.
    ctx.strokeStyle = 'rgba(190,255,240,0.95)';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#7dfce8';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(-site.r * 0.8, -site.r * 0.1);
    ctx.lineTo(-site.r * 0.2, site.r * 0.25);
    ctx.lineTo(site.r * 0.35, -site.r * 0.15);
    ctx.lineTo(site.r * 0.8, site.r * 0.3);
    ctx.moveTo(-site.r * 0.4, -site.r * 0.6);
    ctx.lineTo(site.r * 0.1, -site.r * 0.35);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(6,40,38,0.5)';
    ctx.beginPath();
    ctx.arc(-site.r * 0.35, site.r * 0.4, site.r * 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (site.kind === 'wreck') {
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, site.r);
    g.addColorStop(0, '#ffd9a0');
    g.addColorStop(0.5, '#c96a1e');
    g.addColorStop(1, '#3a1402');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, site.r * 0.55, 0, Math.PI * 2);
    ctx.fill();
    // Dead ships in slow orbit.
    for (let i = 0; i < 6; i++) {
      const a = t * 0.12 + (i * Math.PI) / 3;
      const ox = Math.cos(a) * site.r * 0.95;
      const oy = Math.sin(a) * site.r * 0.7;
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(a + 1.2);
      ctx.fillStyle = i % 2 ? '#8a8f9e' : '#5d6474';
      ctx.fillRect(-14, -3, 28, 6);
      ctx.fillStyle = '#ffb347';
      ctx.fillRect(10, -2, 5, 4);
      ctx.restore();
    }
  } else if (site.kind === 'storm') {
    const g = ctx.createRadialGradient(-site.r * 0.25, -site.r * 0.25, 8, 0, 0, site.r);
    g.addColorStop(0, '#d9a7ff');
    g.addColorStop(0.55, '#7a3fd1');
    g.addColorStop(1, '#2c1150');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, site.r, 0, Math.PI * 2);
    ctx.fill();
    // Gas bands.
    ctx.strokeStyle = 'rgba(230,190,255,0.5)';
    ctx.lineWidth = 7;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.ellipse(0, i * site.r * 0.32, site.r * 0.96, site.r * 0.16, 0.12, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Luminous creatures in the atmosphere.
    for (const c of world.creatures) {
      const cx = c.x - site.x;
      const cy = c.y - site.y;
      const pulse = 0.6 + 0.4 * Math.sin(t * 2 + c.ph);
      ctx.fillStyle = `rgba(140,255,220,${0.5 + 0.5 * pulse})`;
      ctx.shadowColor = '#8cffd8';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(cx, cy, c.r * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  } else if (site.kind === 'gate') {
    // Far galaxy inside the ring.
    const gg = ctx.createRadialGradient(0, 0, 2, 0, 0, site.r * 0.85);
    gg.addColorStop(0, '#fff6d8');
    gg.addColorStop(0.4, '#c9a4ff');
    gg.addColorStop(1, '#1c0f3d');
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.arc(0, 0, site.r * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, site.r * (0.55 - i * 0.12), site.r * 0.2, 0.5 + i * 0.3, 0, Math.PI * 2);
      ctx.stroke();
    }
    // The golden ring.
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 10;
    ctx.shadowColor = '#ffcf4d';
    ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.arc(0, 0, site.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,240,190,0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, site.r, 0, Math.PI * 2);
    ctx.stroke();
    // Gate pylons.
    ctx.fillStyle = '#e8b64a';
    for (const a of [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2]) {
      ctx.save();
      ctx.rotate(a);
      ctx.fillRect(-6, -site.r - 14, 12, 28);
      ctx.restore();
    }
  } else if (site.kind === 'depot') {
    ctx.fillStyle = '#1d3a2a';
    ctx.strokeStyle = '#7dff8a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, site.r * 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2f6b46';
    ctx.beginPath();
    ctx.moveTo(0, -site.r * 0.95);
    ctx.lineTo(site.r * 0.8, 0);
    ctx.lineTo(0, site.r * 0.95);
    ctx.lineTo(-site.r * 0.8, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7dff8a';
    ctx.stroke();
    const blink = 0.5 + 0.5 * Math.sin(t * 3);
    ctx.fillStyle = `rgba(125,255,138,${blink})`;
    ctx.shadowColor = '#7dff8a';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  } else if (site.kind === 'field') {
    for (const a of world.asteroids) {
      const ax = a.x - site.x;
      const ay = a.y - site.y;
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(a.rot);
      ctx.fillStyle = '#6e5138';
      ctx.strokeStyle = '#ff8a5c';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i < a.points; i++) {
        const ang = (i / a.points) * Math.PI * 2;
        const rr = a.r * (0.75 + 0.25 * Math.sin(i * 2.7 + a.rot));
        if (i === 0) ctx.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
        else ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
  // Site label, always readable.
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  const labelY = y + site.r + 22;
  const tw = ctx.measureText(site.name).width;
  ctx.fillRect(x - tw / 2 - 6, labelY - 15, tw + 12, 20);
  ctx.fillStyle = site.color;
  ctx.fillText(site.name, x, labelY);
}

function drawShip(ctx, ship, t) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle + Math.PI / 2);
  ctx.shadowColor = '#7fd8ff';
  ctx.shadowBlur = 16;
  if (ship.thrusting) {
    const fl = 12 + 6 * Math.sin(t * 30);
    const fg = ctx.createLinearGradient(0, 10, 0, 10 + fl + 10);
    fg.addColorStop(0, '#fff2a8');
    fg.addColorStop(0.5, '#ff9a3d');
    fg.addColorStop(1, 'rgba(255,80,40,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(-6, 10);
    ctx.lineTo(0, 10 + fl + 8);
    ctx.lineTo(6, 10);
    ctx.closePath();
    ctx.fill();
  }
  const bg = ctx.createLinearGradient(0, -18, 0, 12);
  bg.addColorStop(0, '#dfe9ff');
  bg.addColorStop(0.6, '#7d9bd6');
  bg.addColorStop(1, '#3a5a9e');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(12, 10);
  ctx.lineTo(5, 6);
  ctx.lineTo(0, 9);
  ctx.lineTo(-5, 6);
  ctx.lineTo(-12, 10);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#8ff5e6';
  ctx.beginPath();
  ctx.arc(0, -6, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSalvage(ctx, world, cam, t) {
  for (const p of world.salvage) {
    if (p.taken) continue;
    const bob = Math.sin(t * 1.5 + p.bob) * 4;
    const x = p.x - cam.x;
    const y = p.y + bob - cam.y;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t * 0.8 + p.bob);
    ctx.fillStyle = '#ffd76a';
    ctx.shadowColor = '#ffd76a';
    ctx.shadowBlur = 10;
    ctx.fillRect(-6, -6, 12, 12);
    ctx.fillStyle = '#7a4d00';
    ctx.fillRect(-2, -2, 4, 4);
    ctx.restore();
  }
}

function drawNavLine(ctx, state, cam) {
  if (!state.nav) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 8]);
  ctx.beginPath();
  ctx.moveTo(state.ship.x - cam.x, state.ship.y - cam.y);
  ctx.lineTo(state.nav.x - cam.x, state.nav.y - cam.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath();
  ctx.arc(state.nav.x - cam.x, state.nav.y - cam.y, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawHud(ctx, state, world, w, h) {
  const near = nearestSite(state.ship.x, state.ship.y);
  // Top bar.
  ctx.fillStyle = 'rgba(2,6,20,0.78)';
  ctx.fillRect(0, 0, w, 44);
  ctx.fillStyle = '#7fd8ff';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SIGNALWAKE', 14, 29);
  const fuelW = 170;
  const fx = 190;
  ctx.fillStyle = '#12263f';
  ctx.fillRect(fx, 12, fuelW, 20);
  ctx.fillStyle = state.fuel > 25 ? '#37d67a' : '#ff5a4d';
  ctx.fillRect(fx, 12, fuelW * (state.fuel / FUEL_MAX), 20);
  ctx.strokeStyle = '#7fd8ff';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(fx, 12, fuelW, 20);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(`FUEL ${Math.round(state.fuel)}`, fx + fuelW + 10, 29);
  ctx.fillStyle = '#ffd76a';
  ctx.fillText(`SALVAGE ${state.salvage}`, 560, 29);
  ctx.fillStyle = '#c78bff';
  ctx.fillText(`DISCOVERIES ${discoveryCount(state)}/4`, 730, 29);
  // Nearest site + distance, top right.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(`${near.site.name} — ${near.gap} km`, w - 14, 29);
  // Mission message under the top bar.
  ctx.textAlign = 'center';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillStyle = state.won ? '#7dff8a' : '#ffe9a8';
  ctx.fillText(missionText(state), w / 2, 66);
  // Discovery log, bottom left.
  const lines = state.log.slice(-4);
  const lh = 21;
  const logH = lines.length * lh + 30;
  ctx.fillStyle = 'rgba(2,6,20,0.72)';
  ctx.fillRect(12, h - logH - 12, 520, logH);
  ctx.strokeStyle = 'rgba(127,216,255,0.5)';
  ctx.strokeRect(12, h - logH - 12, 520, logH);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#7fd8ff';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText('DISCOVERY LOG', 24, h - logH + 8);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#e8f2ff';
  lines.forEach((line, i) => {
    ctx.fillText('> ' + line, 24, h - logH + 8 + 22 + i * lh);
  });
  // Controls hint, bottom right.
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(232,242,255,0.85)';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('WASD / arrows: fly   Click: autopilot   E / Space: scan   R: restart', w - 14, h - 16);
  // Win / lose overlay (skipped in staged screenshots so the ship stays visible).
  if ((state.won || state.over) && !state.noOverlay) {
    ctx.fillStyle = 'rgba(2,6,20,0.62)';
    ctx.fillRect(0, 0, w, h);
    ctx.textAlign = 'center';
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.fillStyle = state.won ? '#7dff8a' : '#ff5a4d';
    ctx.fillText(state.won ? 'SIGNAL FOUND' : 'OUT OF FUEL', w / 2, h / 2 - 20);
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(
      state.won
        ? 'The Listening Gate is open. You found the lost transmission.'
        : 'Your ship drifts dark. Press R to fly again.',
      w / 2,
      h / 2 + 18,
    );
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillStyle = '#ffd76a';
    ctx.fillText(
      `Discoveries ${discoveryCount(state)}/4   Salvage ${state.salvage}   Fuel ${Math.round(state.fuel)}`,
      w / 2,
      h / 2 + 50,
    );
  }
}

function render(ctx, state, world, cam, w, h, t) {
  ctx.save();
  drawBackground(ctx, world, cam, w, h, t);
  ctx.translate(-cam.x, -cam.y);
  for (const site of SITES) drawSite(ctx, site, world, t);
  drawSalvage(ctx, world, { x: 0, y: 0 }, t);
  ctx.restore();
  drawRouteWorld(ctx, state, cam);
  drawBeamWorld(ctx, state, cam, t);
  drawNavLine(ctx, state, cam);
  // Ship in world space.
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  drawShip(ctx, state.ship, t);
  ctx.restore();
  drawHud(ctx, state, world, w, h);
}

// Route and beam are drawn in screen space from world coordinates.
function drawRouteWorld(ctx, state, cam) {
  const ids = state.route;
  if (ids.length < 1) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,215,106,0.85)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  const start = siteById(ids[0]);
  ctx.moveTo(start.x - cam.x, start.y - cam.y);
  for (let i = 1; i < ids.length; i++) {
    const s = siteById(ids[i]);
    ctx.lineTo(s.x - cam.x, s.y - cam.y);
  }
  ctx.lineTo(state.ship.x - cam.x, state.ship.y - cam.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function drawBeamWorld(ctx, state, cam, t) {
  const beam = state.beam;
  if (!beam) return;
  const sx = state.ship.x - cam.x;
  const sy = state.ship.y - cam.y;
  const tx = beam.x - cam.x;
  const ty = beam.y - cam.y;
  const pulse = 0.5 + 0.5 * Math.sin(t * 10);
  ctx.save();
  ctx.strokeStyle = `rgba(127,216,255,${0.5 + 0.5 * pulse})`;
  ctx.lineWidth = 4;
  ctx.shadowColor = '#7fd8ff';
  ctx.shadowBlur = 14;
  ctx.setLineDash([14, 10]);
  ctx.lineDashOffset = -t * 60;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(tx, ty);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = `rgba(190,240,255,${0.7 * pulse})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(tx, ty, 26 + 10 * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
