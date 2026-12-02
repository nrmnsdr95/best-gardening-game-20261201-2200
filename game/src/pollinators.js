/**
 * Conservatory pollinators, sunbeams, floating soil/water particles,
 * seasonal blossoms, autumn leaves, and glasshouse rain streaks.
 */

export function createPollinators(rng) {
  const bees = [];
  const butterflies = [];
  const ambientMotes = [];
  const droplets = [];
  const popups = [];

  for (let i = 0; i < 6; i++) {
    bees.push({
      x: rng.range(240, 880),
      y: rng.range(160, 560),
      phase: rng.range(0, Math.PI * 2),
      orbitR: rng.range(16, 36),
      speed: rng.range(1.6, 2.7),
      anchorX: rng.range(280, 840),
      anchorY: rng.range(180, 520),
    });
  }

  const wingColors = ['#f6b45a', '#f28482', '#70c1b3', '#e9c46a'];
  for (let i = 0; i < 4; i++) {
    butterflies.push({
      x: rng.range(220, 920),
      y: rng.range(150, 560),
      vx: rng.range(-18, 18),
      vy: rng.range(-10, 10),
      wingPhase: rng.range(0, Math.PI * 2),
      color: wingColors[i % wingColors.length],
    });
  }

  for (let i = 0; i < 32; i++) {
    ambientMotes.push({
      x: rng.range(70, 1130),
      y: rng.range(96, 604),
      size: rng.range(2.6, 5.8),
      phase: rng.range(0, Math.PI * 2),
      speed: rng.range(14, 34),
      drift: rng.range(-16, 20),
      variant: i % 3,
      rot: rng.range(0, Math.PI * 2),
    });
  }

  const raindrops = [];
  for (let i = 0; i < 95; i++) {
    raindrops.push({
      x: rng.range(20, 1180),
      y: rng.range(80, 620),
      len: rng.range(16, 30),
      speed: rng.range(440, 640),
    });
  }

  const puddleRipples = [];
  for (let i = 0; i < 10; i++) {
    puddleRipples.push({
      x: rng.range(110, 860),
      y: rng.range(120, 590),
      phase: rng.range(0, 1),
    });
  }

  function spawnWaterArc(fromX, fromY, toX, toY, count = 22) {
    for (let i = 0; i < count; i++) {
      const t = i / count;
      droplets.push({
        x: fromX + (toX - fromX) * t * 0.35 + rng.range(-5, 5),
        y: fromY + (toY - fromY) * t * 0.35 + rng.range(-5, 5),
        vx: (toX - fromX) * (1.15 + t * 0.55) + rng.range(-18, 18),
        vy: (toY - fromY) * (1.05 + t * 0.35) - rng.range(22, 62),
        life: rng.range(0.35, 0.68),
        maxLife: 0.68,
        color: i % 3 === 0 ? '#effaff' : i % 2 === 0 ? '#7fd6ff' : '#43a8dc',
        size: rng.range(2.6, 4.8),
      });
    }
  }

  function spawnSparkles(cx, cy, color = '#ffd166', count = 10) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + rng.range(-0.2, 0.2);
      const spd = rng.range(26, 72);
      droplets.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 18,
        life: rng.range(0.4, 0.75),
        maxLife: 0.75,
        color,
        size: rng.range(2.5, 4.6),
      });
    }
  }

  function addPopup(x, y, text, color = '#ffffff', bg = 'rgba(35, 49, 39, 0.88)') {
    popups.push({
      x,
      y,
      text,
      color,
      bg,
      life: 1.5,
      maxLife: 1.5,
    });
  }

  function update(dt, soil, weatherId, hasApiary) {
    const activeBees = hasApiary ? bees.length : 4;
    const bloomingPlots = soil.plots.filter((p) => p.crop && p.crop.stage >= 2);

    for (let i = 0; i < activeBees; i++) {
      const b = bees[i];
      b.phase += dt * b.speed;
      if (bloomingPlots.length > 0) {
        const target = bloomingPlots[i % bloomingPlots.length];
        b.anchorX += (target.cx - b.anchorX) * dt * 0.9;
        b.anchorY += (target.cy - 14 - b.anchorY) * dt * 0.9;
      }
      b.x = b.anchorX + Math.cos(b.phase) * b.orbitR;
      b.y = b.anchorY + Math.sin(b.phase * 1.4) * (b.orbitR * 0.55);
    }

    for (const bf of butterflies) {
      bf.wingPhase += dt * 11;
      bf.x += bf.vx * dt;
      bf.y += bf.vy * dt + Math.sin(bf.wingPhase * 0.25) * 8 * dt;
      if (bf.x < 160 || bf.x > 960) bf.vx *= -1;
      if (bf.y < 140 || bf.y > 570) bf.vy *= -1;
    }

    for (const m of ambientMotes) {
      m.phase += dt * 1.8;
      m.rot += dt * 1.4;
      m.y += m.speed * dt;
      m.x += (m.drift + Math.sin(m.phase) * 14) * dt;
      if (m.y > 605) {
        m.y = 105;
        m.x = rng.range(100, 1080);
      }
      if (m.x < 60) m.x = 1120;
      if (m.x > 1140) m.x = 80;
    }

    if (weatherId === 'rain') {
      for (const r of raindrops) {
        r.x -= r.speed * 0.22 * dt;
        r.y += r.speed * dt;
        if (r.y > 620 || r.x < 10) {
          r.y = rng.range(70, 140);
          r.x = rng.range(40, 1190);
        }
      }
      for (const rp of puddleRipples) {
        rp.phase = (rp.phase + dt * 0.9) % 1;
      }
    }

    for (let i = droplets.length - 1; i >= 0; i--) {
      const d = droplets[i];
      d.life -= dt;
      if (d.life <= 0) {
        droplets.splice(i, 1);
        continue;
      }
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vy += 170 * dt;
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i];
      p.life -= dt;
      p.y -= 18 * dt;
      if (p.life <= 0) popups.splice(i, 1);
    }
  }

  return {
    state: { bees, butterflies, ambientMotes, raindrops, puddleRipples, droplets, popups },
    spawnWaterArc,
    spawnSparkles,
    addPopup,
    update,
  };
}
