/**
 * Painterly 2.5D Victorian glasshouse renderer:
 * Conservatory stone & terracotta paths, raised cedar beds, wet vs dry soil,
 * 4 distinct growth stages per crop species, interactive stations, expressive
 * gardener holding the Brass Watering Can, pollinators & weather VFX.
 */

import { CROP_BY_ID, LOGICAL_HEIGHT, LOGICAL_WIDTH, PALETTE } from './config.js';

export function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function drawBrassWateringCan(ctx, x, y, scale = 1, tiltRad = 0, pouring = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tiltRad);
  ctx.scale(scale, scale);

  // Curved brass handle
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-2, -6, 11, Math.PI * 0.9, Math.PI * 2.05);
  ctx.stroke();

  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.arc(-2, -6, 11, Math.PI * 0.95, Math.PI * 1.95);
  ctx.stroke();

  // Long angled spout
  ctx.fillStyle = PALETTE.brass;
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(7, 2);
  ctx.lineTo(25, -9);
  ctx.lineTo(27, -5);
  ctx.lineTo(9, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Flared watering rose
  ctx.fillStyle = PALETTE.brassBright;
  ctx.beginPath();
  ctx.ellipse(27, -7, 4.5, 6.2, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Can cylindrical body
  const bodyGrad = ctx.createLinearGradient(-11, -7, 11, 10);
  bodyGrad.addColorStop(0, PALETTE.brassBright);
  bodyGrad.addColorStop(0.45, PALETTE.brass);
  bodyGrad.addColorStop(1, PALETTE.brassDark);
  ctx.fillStyle = bodyGrad;
  roundRectPath(ctx, -11, -6, 21, 18, 5);
  ctx.fill();
  ctx.stroke();

  // Top rim
  ctx.fillStyle = '#5c4010';
  ctx.beginPath();
  ctx.ellipse(-0.5, -5.5, 9, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Specular brass gleam
  ctx.fillStyle = 'rgba(255, 251, 224, 0.55)';
  roundRectPath(ctx, -8, -1, 4, 10, 2);
  ctx.fill();

  if (pouring) {
    // Shimmering mist halo at watering rose
    ctx.fillStyle = 'rgba(180, 236, 255, 0.35)';
    ctx.beginPath();
    ctx.arc(32, -6, 7, 0, Math.PI * 2);
    ctx.fill();

    // Multi-stream sparkling water arcs
    for (let i = -2; i <= 2; i++) {
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(195, 244, 255, 0.95)' : 'rgba(92, 188, 238, 0.9)';
      ctx.lineWidth = i === 0 ? 2.2 : 1.6;
      ctx.beginPath();
      ctx.moveTo(29, -7 + i * 1.5);
      ctx.quadraticCurveTo(40 + i * 1.2, -1 + i * 2.5, 48 + i * 2.6, 15 + Math.abs(i) * 2);
      ctx.stroke();

      ctx.fillStyle = '#ebfbff';
      ctx.beginPath();
      ctx.arc(43 + i * 2, 7 + i * 2.4, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

export function drawCropIllustration(ctx, cropId, cx, cy, scale = 1, stage = 3, time = 0) {
  const def = CROP_BY_ID[cropId];
  if (!def) return;
  const sway = Math.sin(time * 2.1 + cx * 0.05) * (stage >= 2 ? 0.05 : 0.03);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Stage 0: Newly sown furrowed mounds, visible seeds & wooden plant stake
  if (stage === 0) {
    ctx.fillStyle = '#472c1a';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(i * 11, 6 + (i === 0 ? 2 : -1), 7, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#e7cf98';
    ctx.strokeStyle = '#6c4f24';
    ctx.lineWidth = 1;
    for (const [sx, sy] of [[-11, 5], [0, 8], [11, 5]]) {
      ctx.beginPath();
      ctx.ellipse(sx, sy, 3.2, 2.2, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Wooden botanical marker
    ctx.fillStyle = '#d8b989';
    ctx.strokeStyle = '#734d28';
    ctx.beginPath();
    ctx.moveTo(15, 7);
    ctx.lineTo(18, -10);
    ctx.lineTo(24, -8);
    ctx.lineTo(20, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = def.colorPrimary;
    ctx.beginPath();
    ctx.arc(20, -4, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Stage 1: Perky twin cotyledon sprout
  if (stage === 1) {
    ctx.rotate(sway);
    ctx.strokeStyle = '#38763d';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.quadraticCurveTo(-2, 0, 0, -9);
    ctx.stroke();

    ctx.fillStyle = '#6ec468';
    ctx.strokeStyle = '#2d6133';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(-8, -9, 8.5, 4.4, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(8, -9, 8.5, 4.4, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Dew droplet
    ctx.fillStyle = '#dff6ff';
    ctx.beginPath();
    ctx.arc(-7, -11, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Stage 2: Leafy budding plant
  if (stage === 2) {
    ctx.rotate(sway);
    ctx.fillStyle = def.foliage;
    ctx.strokeStyle = '#22492a';
    ctx.lineWidth = 1.4;
    for (const [ang, lx, ly] of [[-0.6, -11, 1], [0.6, 11, 1], [-0.25, -6, -6], [0.25, 6, -6]]) {
      ctx.beginPath();
      ctx.ellipse(lx, ly, 10, 5.2, ang, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Central upright stem & swollen colored bud
    ctx.strokeStyle = '#2f6a3b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(0, -13);
    ctx.stroke();

    ctx.fillStyle = def.colorPrimary;
    ctx.strokeStyle = '#2b2420';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0, -15, 6.2, 8.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = def.colorSecondary;
    ctx.beginPath();
    ctx.arc(-1.8, -17, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Stage 3: Full species-distinctive ripe bloom / produce
  ctx.rotate(sway);

  // Subtle harvest-ready golden halo
  ctx.fillStyle = 'rgba(255, 224, 125, 0.22)';
  ctx.beginPath();
  ctx.arc(0, -6, 22, 0, Math.PI * 2);
  ctx.fill();

  if (cropId === 'tulip') {
    // Sweeping tulip leaves
    ctx.fillStyle = def.foliage;
    ctx.strokeStyle = '#214b2a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(-11, 2, 12, 4.8, -0.75, 0, Math.PI * 2);
    ctx.ellipse(11, 2, 12, 4.8, 0.75, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Two nodding bell-tulip stems
    for (const [bx, by, tilt] of [[-7, -14, -0.25], [8, -18, 0.2]]) {
      ctx.strokeStyle = '#337541';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.quadraticCurveTo(bx * 0.4, -4, bx, by);
      ctx.stroke();

      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(tilt);
      ctx.fillStyle = def.colorPrimary;
      ctx.strokeStyle = '#631d28';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-8, 2);
      ctx.quadraticCurveTo(-9, -11, 0, -13);
      ctx.quadraticCurveTo(9, -11, 8, 2);
      ctx.quadraticCurveTo(0, 6, -8, 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = def.colorSecondary;
      ctx.beginPath();
      ctx.ellipse(0, -1, 3.6, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (cropId === 'turnip') {
    // Plump violet-and-cream turnip bulb protruding from loam
    ctx.fillStyle = def.colorSecondary;
    ctx.strokeStyle = '#4a235a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 3, 12.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = def.colorPrimary;
    ctx.beginPath();
    ctx.arc(0, 1, 12.5, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Lush fanned leaf crown
    ctx.fillStyle = def.foliage;
    ctx.strokeStyle = '#204a25';
    for (const [ang, lx, ly] of [[-0.55, -10, -14], [0, 0, -17], [0.55, 10, -14]]) {
      ctx.beginPath();
      ctx.ellipse(lx, ly, 5.5, 11, ang, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (cropId === 'squash') {
    // Broad vine leaves
    ctx.fillStyle = def.foliage;
    ctx.strokeStyle = '#1e4424';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(-13, -1, 10, 7, -0.35, 0, Math.PI * 2);
    ctx.ellipse(13, -2, 10, 7, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ribbed golden Amber Squash
    ctx.fillStyle = def.colorPrimary;
    ctx.strokeStyle = '#73380c';
    ctx.lineWidth = 1.5;
    for (const ox of [-6, 6, 0]) {
      ctx.beginPath();
      ctx.ellipse(ox, 1, 9.5, 12.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = def.colorSecondary;
    ctx.beginPath();
    ctx.ellipse(-2, -3, 3.2, 6.5, -0.2, 0, Math.PI * 2);
    ctx.fill();
    // Stem
    ctx.fillStyle = '#4e6f2d';
    roundRectPath(ctx, -2.5, -16, 5, 7, 2);
    ctx.fill();
  } else if (cropId === 'tea') {
    // Layered tea shrub with bright silver-mint crown tips
    ctx.fillStyle = def.foliage;
    ctx.strokeStyle = '#193e2b';
    ctx.lineWidth = 1.4;
    for (const [ox, oy, r] of [[-8, 2, 10], [8, 2, 10], [0, -3, 12]]) {
      ctx.beginPath();
      ctx.arc(ox, oy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = def.colorPrimary;
    for (const [ox, oy] of [[-9, -7], [0, -13], [9, -7], [-4, -2], [5, -2]]) {
      ctx.beginPath();
      ctx.ellipse(ox, oy, 6, 4.2, ox * 0.04, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = def.colorSecondary;
    for (const [ox, oy] of [[0, -15], [-7, -9], [7, -9]]) {
      ctx.beginPath();
      ctx.arc(ox, oy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cropId === 'saffron') {
    // Grassy crocus blades
    ctx.strokeStyle = def.foliage;
    ctx.lineWidth = 2.4;
    for (const dx of [-11, -6, 6, 11]) {
      ctx.beginPath();
      ctx.moveTo(0, 11);
      ctx.quadraticCurveTo(dx * 0.7, -2, dx, -13);
      ctx.stroke();
    }
    // Violet crocus cup
    ctx.fillStyle = def.colorPrimary;
    ctx.strokeStyle = '#3c256d';
    ctx.lineWidth = 1.4;
    for (const [ang, px] of [[-0.4, -7], [0.4, 7], [0, 0]]) {
      ctx.beginPath();
      ctx.ellipse(px, -8, 6.2, 11.5, ang, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Blazing crimson-gold saffron threads
    ctx.strokeStyle = '#ff4d2e';
    ctx.lineWidth = 2.2;
    for (const tx of [-4, 0, 4]) {
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(tx, -20);
      ctx.stroke();
    }
    ctx.fillStyle = def.colorSecondary;
    ctx.beginPath();
    ctx.arc(0, -9, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (cropId === 'figberry') {
    // Trellis cane leaves
    ctx.fillStyle = def.foliage;
    ctx.strokeStyle = '#1f4528';
    ctx.lineWidth = 1.4;
    for (const [ox, oy] of [[-9, -6], [9, -6], [0, -13]]) {
      ctx.beginPath();
      ctx.arc(ox, oy, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Hanging ruby-gold figberries
    for (const [fx, fy] of [[-7, 2], [7, 1], [0, -5], [-1, 7]]) {
      ctx.fillStyle = def.colorPrimary;
      ctx.strokeStyle = '#531932';
      ctx.beginPath();
      ctx.arc(fx, fy, 5.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = def.colorSecondary;
      ctx.beginPath();
      ctx.arc(fx - 1.5, fy - 1.8, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Frostmint: crystalline teal rosette
    ctx.fillStyle = def.foliage;
    ctx.strokeStyle = '#1c4d49';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI * 2 * i) / 6;
      ctx.beginPath();
      ctx.ellipse(Math.cos(ang) * 9, Math.sin(ang) * 7, 9, 4.8, ang, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = def.colorPrimary;
    for (let i = 0; i < 4; i++) {
      const ang = (Math.PI * 2 * i) / 4 + 0.4;
      ctx.beginPath();
      ctx.ellipse(Math.cos(ang) * 5, -4 + Math.sin(ang) * 4, 6.5, 3.6, ang, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = def.colorSecondary;
    ctx.beginPath();
    ctx.arc(0, -4, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function createRenderer() {
  function drawPottedFern(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Ambient drop shadow
    ctx.fillStyle = 'rgba(34, 26, 18, 0.22)';
    ctx.beginPath();
    ctx.ellipse(2, 16, 18, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Terracotta pot
    ctx.fillStyle = '#c57751';
    ctx.strokeStyle = '#753f24';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(12, 0);
    ctx.lineTo(9, 15);
    ctx.lineTo(-9, 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#d88b63';
    roundRectPath(ctx, -14, -4, 28, 6, 2);
    ctx.fill();
    ctx.stroke();

    // Lush fern fronds
    const fronds = [
      [-1.1, -12, -8, '#3d7f4b'],
      [-0.5, -6, -15, '#4c995c'],
      [0, 0, -17, '#58ad68'],
      [0.5, 6, -15, '#4c995c'],
      [1.1, 12, -8, '#3d7f4b'],
    ];
    for (const [ang, fx, fy, col] of fronds) {
      ctx.fillStyle = col;
      ctx.strokeStyle = '#244d2d';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(fx, fy, 4.5, 11, ang, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHangingLantern(ctx, x, y, warmGlow, time) {
    ctx.save();
    ctx.translate(x, y);

    // Iron bracket rod
    ctx.strokeStyle = PALETTE.ironFrame;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(0, 0);
    ctx.stroke();

    if (warmGlow > 0) {
      const flicker = 0.92 + 0.08 * Math.sin(time * 4.5 + x);
      const grad = ctx.createRadialGradient(0, 8, 2, 0, 8, 52 * warmGlow);
      grad.addColorStop(0, `rgba(255, 212, 110, ${0.52 * warmGlow * flicker})`);
      grad.addColorStop(0.5, `rgba(255, 178, 72, ${0.22 * warmGlow * flicker})`);
      grad.addColorStop(1, 'rgba(255, 178, 72, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 8, 52 * warmGlow, 0, Math.PI * 2);
      ctx.fill();
    }

    // Brass lantern cap & glass cage
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.moveTo(-7, 2);
    ctx.lineTo(0, -3);
    ctx.lineTo(7, 2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = warmGlow > 0 ? '#ffe082' : '#f4ecd4';
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 1.4;
    roundRectPath(ctx, -5, 2, 10, 11, 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawBackgroundFloor(ctx, season, weather, time) {
    // Warm ivory glasshouse stone base
    ctx.fillStyle = PALETTE.ivoryStone;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Textured mosaic limestone & mossy flagstone tiles
    const tile = 48;
    const stoneShades = ['#f6eedb', '#efe4ca', '#f3ead3', '#e7dac0'];
    for (let row = 1; row < 14; row++) {
      const y = row * tile;
      for (let col = 0; col < 25; col++) {
        const x = col * tile;
        const hash = (row * 31 + col * 17) & 7;
        ctx.fillStyle = stoneShades[hash & 3];
        ctx.fillRect(x, y, tile - 1.5, tile - 1.5);

        // Subtle stone bevel highlight & grain
        ctx.fillStyle = 'rgba(255, 253, 245, 0.35)';
        ctx.fillRect(x + 1, y + 1, tile - 4, 2);

        if (hash === 2 || hash === 6) {
          ctx.fillStyle = 'rgba(130, 118, 92, 0.12)';
          ctx.beginPath();
          ctx.arc(x + 14 + (hash * 3), y + 22, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        // Tiny moss tufts along outer tile joints
        if ((row <= 2 || row >= 11 || col <= 1 || col >= 22) && hash % 3 === 0) {
          ctx.fillStyle = 'rgba(98, 138, 76, 0.45)';
          ctx.beginPath();
          ctx.ellipse(x + 2, y + 2, 5, 3, 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Textured terracotta flagstones forming the atrium cross with beveled stone edging
    ctx.fillStyle = '#b49f7a';
    roundRectPath(ctx, 74, 320, 952, 68, 10);
    ctx.fill();
    roundRectPath(ctx, 496, 122, 78, 476, 10);
    ctx.fill();

    ctx.fillStyle = '#c88660';
    roundRectPath(ctx, 80, 326, 940, 56, 8);
    ctx.fill();
    roundRectPath(ctx, 502, 128, 66, 464, 8);
    ctx.fill();

    // Individual flagstone pavers & moss tufts along borders
    for (let bx = 86; bx < 1005; bx += 34) {
      const alt = (Math.floor(bx / 34) & 1) === 0;
      ctx.fillStyle = alt ? '#d3936c' : '#be7c57';
      roundRectPath(ctx, bx, 329, 30, 23, 3);
      ctx.fill();
      ctx.fillStyle = alt ? '#c2815c' : '#cf8d67';
      roundRectPath(ctx, bx, 355, 30, 23, 3);
      ctx.fill();
      if (bx % 68 === 0) {
        ctx.fillStyle = 'rgba(94, 136, 72, 0.65)';
        ctx.beginPath();
        ctx.arc(bx + 2, 325, 3.2, 0, Math.PI * 2);
        ctx.arc(bx + 18, 383, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    for (let by = 134; by < 580; by += 32) {
      const alt = (Math.floor(by / 32) & 1) === 0;
      ctx.fillStyle = alt ? '#d3936c' : '#be7c57';
      roundRectPath(ctx, 506, by, 28, 28, 3);
      ctx.fill();
      ctx.fillStyle = alt ? '#c2815c' : '#cf8d67';
      roundRectPath(ctx, 537, by, 28, 28, 3);
      ctx.fill();
    }

    // Central brass & mossy stone sundial medallion
    const cx = 535;
    const cy = 354;
    ctx.fillStyle = 'rgba(34, 28, 20, 0.22)';
    ctx.beginPath();
    ctx.arc(cx + 2, cy + 4, 35, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ddd0b3';
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 10, cy + Math.sin(a) * 10);
      ctx.lineTo(cx + Math.cos(a) * 23, cy + Math.sin(a) * 23);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();

    // Wrought-iron glasshouse border & mossy trim
    ctx.strokeStyle = PALETTE.ironFrame;
    ctx.lineWidth = 8;
    ctx.strokeRect(20, 86, LOGICAL_WIDTH - 40, LOGICAL_HEIGHT - 208);

    ctx.strokeStyle = PALETTE.mossEdge;
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 94, LOGICAL_WIDTH - 56, LOGICAL_HEIGHT - 224);

    // Corner potted conservatory ferns
    drawPottedFern(ctx, 56, 126, 0.95);
    drawPottedFern(ctx, 56, 586, 0.95);
    drawPottedFern(ctx, 1144, 126, 0.95);
    drawPottedFern(ctx, 1144, 586, 0.95);

    // Distinct 4-season & weather atmosphere wash
    if (weather.id === 'rain') {
      // Cozy slate-blue misty perimeter framing warm interior
      const vig = ctx.createRadialGradient(540, 355, 220, 560, 355, 680);
      vig.addColorStop(0, 'rgba(210, 232, 246, 0.08)');
      vig.addColorStop(1, 'rgba(62, 92, 122, 0.34)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 86, LOGICAL_WIDTH, LOGICAL_HEIGHT - 208);
    } else if (season.id === 'autumn') {
      ctx.fillStyle = 'rgba(246, 168, 92, 0.16)';
      ctx.fillRect(0, 86, LOGICAL_WIDTH, LOGICAL_HEIGHT - 208);
    } else if (season.id === 'summer') {
      ctx.fillStyle = 'rgba(255, 222, 130, 0.14)';
      ctx.fillRect(0, 86, LOGICAL_WIDTH, LOGICAL_HEIGHT - 208);
    } else {
      ctx.fillStyle = season.sunTint;
      ctx.fillRect(0, 86, LOGICAL_WIDTH, LOGICAL_HEIGHT - 208);
    }

    // Hanging brass conservatory lanterns (glowing amber in Autumn & Rainstorm)
    const lanternGlow = weather.id === 'rain' ? 1.0 : season.id === 'autumn' ? 0.85 : 0.2;
    for (const lx of [190, 445, 630, 865]) {
      drawHangingLantern(ctx, lx, 102, lanternGlow, time);
    }
  }

  function drawSunbeamsAndGlass(ctx, time, seasonId, weatherId) {
    ctx.save();
    // Diagonal golden sunbeams sweeping across the beds
    let beamColor = '255, 248, 210';
    let beamAlpha = 0.14;
    if (weatherId === 'rain') {
      beamColor = '205, 232, 250';
      beamAlpha = 0.06;
    } else if (seasonId === 'summer') {
      beamColor = '255, 236, 165';
      beamAlpha = 0.21;
    } else if (seasonId === 'autumn') {
      beamColor = '255, 206, 145';
      beamAlpha = 0.16;
    }

    ctx.fillStyle = `rgba(${beamColor}, ${beamAlpha})`;
    for (const bx of [175, 455, 735]) {
      const drift = Math.sin(time * 0.4 + bx) * 8;
      ctx.beginPath();
      ctx.moveTo(bx + drift, 86);
      ctx.lineTo(bx + 126 + drift, 86);
      ctx.lineTo(bx + 252 + drift, 620);
      ctx.lineTo(bx + 96 + drift, 620);
      ctx.closePath();
      ctx.fill();
    }

    // Victorian wrought-iron glasshouse arches & corner mullions
    ctx.strokeStyle = 'rgba(41, 64, 53, 0.24)';
    ctx.lineWidth = 2.4;
    for (const rx of [160, 380, 600, 820, 1040]) {
      ctx.beginPath();
      ctx.moveTo(rx, 86);
      ctx.quadraticCurveTo(rx - 20, 118, rx - 46, 142);
      ctx.stroke();
    }
    // Curved corner glasshouse brackets
    for (const [cx, cy, sx, sy] of [
      [24, 90, 1, 1],
      [LOGICAL_WIDTH - 24, 90, -1, 1],
      [24, LOGICAL_HEIGHT - 126, 1, -1],
      [LOGICAL_WIDTH - 24, LOGICAL_HEIGHT - 126, -1, -1],
    ]) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + sy * 44);
      ctx.quadraticCurveTo(cx + sx * 12, cy + sy * 12, cx + sx * 44, cy);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawStations(ctx, stations, hoveredStationId, gardenerState, time) {
    for (const st of stations) {
      const hovered = st.id === hoveredStationId;
      ctx.save();
      ctx.translate(st.x, st.y);

      // Soft stone plinth shadow
      ctx.fillStyle = 'rgba(42, 34, 24, 0.22)';
      roundRectPath(ctx, -st.w * 0.52, -st.h * 0.42 + 8, st.w * 1.04, st.h * 0.9, 12);
      ctx.fill();

      // Stone pad
      ctx.fillStyle = hovered ? '#fff6de' : '#e6dac0';
      ctx.strokeStyle = hovered ? PALETTE.gold : '#9d8a67';
      ctx.lineWidth = hovered ? 2.5 : 1.5;
      roundRectPath(ctx, -st.w * 0.5, -st.h * 0.44, st.w, st.h * 0.88, 10);
      ctx.fill();
      ctx.stroke();

      if (st.id === 'cistern') {
        // Brass & Stone Rain Cistern
        ctx.fillStyle = '#73827d';
        ctx.strokeStyle = '#384642';
        ctx.lineWidth = 2;
        roundRectPath(ctx, -28, -26, 56, 50, 10);
        ctx.fill();
        ctx.stroke();

        // Shimmering water pool inside cistern
        const waterGrad = ctx.createRadialGradient(-4, -10, 2, 0, -6, 22);
        waterGrad.addColorStop(0, '#9be4ff');
        waterGrad.addColorStop(1, '#2b7ba8');
        ctx.fillStyle = waterGrad;
        ctx.beginPath();
        ctx.ellipse(0, -10, 21, 11, 0, 0, Math.PI * 2);
        ctx.fill();

        // Brass bands & tap spout
        ctx.strokeStyle = PALETTE.brassBright;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-28, 4);
        ctx.lineTo(28, 4);
        ctx.stroke();

        ctx.fillStyle = PALETTE.brass;
        roundRectPath(ctx, 24, -2, 11, 6, 2);
        ctx.fill();

        // Water ripple shimmer
        const rip = (Math.sin(time * 3) + 1) * 0.5;
        ctx.strokeStyle = `rgba(255,255,255,${0.35 + rip * 0.3})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(0, -10, 8 + rip * 6, 4 + rip * 2.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (st.id === 'compost') {
        // Oak Compost Bin
        ctx.fillStyle = '#7a4d29';
        ctx.strokeStyle = '#472a13';
        ctx.lineWidth = 2;
        roundRectPath(ctx, -28, -24, 56, 46, 6);
        ctx.fill();
        ctx.stroke();
        // Planks
        ctx.strokeStyle = '#533218';
        ctx.lineWidth = 1.5;
        for (const py of [-10, 2, 12]) {
          ctx.beginPath();
          ctx.moveTo(-27, py);
          ctx.lineTo(27, py);
          ctx.stroke();
        }
        // Rich dark humus mound + green shoots
        ctx.fillStyle = '#3b2414';
        ctx.beginPath();
        ctx.ellipse(0, -14, 22, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#62a858';
        ctx.beginPath();
        ctx.ellipse(-6, -18, 6, 3, -0.3, 0, Math.PI * 2);
        ctx.ellipse(7, -17, 5, 2.8, 0.3, 0, Math.PI * 2);
        ctx.fill();
      } else if (st.id === 'market_bench') {
        // Striped Awning Market Bench
        ctx.fillStyle = '#8b5732';
        ctx.strokeStyle = '#4e2e17';
        ctx.lineWidth = 1.8;
        roundRectPath(ctx, -34, -4, 68, 28, 5);
        ctx.fill();
        ctx.stroke();

        // Striped botanical awning
        for (let i = 0; i < 6; i++) {
          ctx.fillStyle = i % 2 === 0 ? '#c85a48' : '#f7edd5';
          ctx.fillRect(-36 + i * 12, -28, 12, 18);
        }
        ctx.strokeStyle = '#6e2e24';
        ctx.strokeRect(-36, -28, 72, 18);

        // Produce crate + brass scale
        ctx.fillStyle = '#f28c28';
        ctx.beginPath();
        ctx.arc(-14, 4, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f15b6c';
        ctx.beginPath();
        ctx.arc(-2, 4, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = PALETTE.brassBright;
        ctx.fillRect(14, -4, 3, 14);
        ctx.fillRect(8, -4, 15, 2.5);
      } else {
        // Almanac Pedestal
        ctx.fillStyle = '#6e4526';
        ctx.strokeStyle = '#3d220e';
        ctx.lineWidth = 1.8;
        roundRectPath(ctx, -10, -4, 20, 28, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#f8f0dc';
        ctx.strokeStyle = '#8a6933';
        roundRectPath(ctx, -26, -24, 52, 26, 4);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#4f6e50';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -22);
        ctx.lineTo(0, 0);
        ctx.moveTo(-20, -16);
        ctx.lineTo(-6, -16);
        ctx.moveTo(-20, -10);
        ctx.lineTo(-6, -10);
        ctx.moveTo(6, -16);
        ctx.lineTo(20, -16);
        ctx.stroke();
      }

      // Diegetic brass plaque label below station (dynamically sized to prevent clipping)
      const label =
        st.id === 'cistern' && gardenerState.water < gardenerState.maxWater
          ? 'Cistern • Refill'
          : st.label;
      ctx.font = 'bold 11px Georgia, serif';
      const plaqueW = Math.max(94, ctx.measureText(label).width + 18);
      ctx.fillStyle = 'rgba(31, 49, 38, 0.9)';
      roundRectPath(ctx, -plaqueW * 0.5, 26, plaqueW, 20, 6);
      ctx.fill();
      ctx.fillStyle = '#f7eed7';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, 36);

      ctx.restore();
    }
  }

  function drawRaisedBeds(ctx, soil, hoveredPlotId, time) {
    for (const bed of soil.beds) {
      // Drop shadow under raised cedar bed
      ctx.fillStyle = 'rgba(34, 26, 18, 0.28)';
      roundRectPath(ctx, bed.x + 4, bed.y + 10, bed.w, bed.h + 8, 10);
      ctx.fill();

      // 2.5D Cedar front wall skirt
      ctx.fillStyle = PALETTE.cedarFront;
      ctx.strokeStyle = '#472811';
      ctx.lineWidth = 2;
      roundRectPath(ctx, bed.x, bed.y + 8, bed.w, bed.h + 4, 8);
      ctx.fill();
      ctx.stroke();

      // Raised cedar top rim
      const rimGrad = ctx.createLinearGradient(bed.x, bed.y, bed.x, bed.y + bed.h);
      rimGrad.addColorStop(0, PALETTE.cedarHighlight);
      rimGrad.addColorStop(1, PALETTE.cedarTop);
      ctx.fillStyle = rimGrad;
      roundRectPath(ctx, bed.x, bed.y, bed.w, bed.h, 8);
      ctx.fill();
      ctx.stroke();

      // Brass corner brackets
      ctx.fillStyle = PALETTE.brassBright;
      ctx.strokeStyle = PALETTE.brassDark;
      ctx.lineWidth = 1;
      for (const [bx, by] of [
        [bed.x + 2, bed.y + 2],
        [bed.x + bed.w - 11, bed.y + 2],
        [bed.x + 2, bed.y + bed.h - 11],
        [bed.x + bed.w - 11, bed.y + bed.h - 11],
      ]) {
        ctx.fillRect(bx, by, 9, 9);
        ctx.strokeRect(bx, by, 9, 9);
      }

      // Draw individual soil plots
      for (const plot of bed.plots) {
        const isWet = plot.moisture >= 40;
        const hovered = plot.id === hoveredPlotId;

        // Soil box recess
        ctx.fillStyle = isWet ? PALETTE.wetSoil : PALETTE.drySoil;
        ctx.strokeStyle = hovered ? '#ffe082' : '#4a2c16';
        ctx.lineWidth = hovered ? 2.6 : 1.4;
        roundRectPath(ctx, plot.x, plot.y, plot.w, plot.h, 5);
        ctx.fill();
        ctx.stroke();

        // Soil texture (wet gloss vs dry cracks)
        if (isWet) {
          ctx.fillStyle = PALETTE.wetSoilGloss;
          roundRectPath(ctx, plot.x + 6, plot.y + 6, plot.w - 12, plot.h * 0.45, 4);
          ctx.fill();
        } else {
          ctx.strokeStyle = PALETTE.drySoilCrack;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(plot.x + 14, plot.y + 18);
          ctx.lineTo(plot.x + 28, plot.y + 25);
          ctx.lineTo(plot.x + 22, plot.y + 38);
          ctx.moveTo(plot.x + 56, plot.y + 44);
          ctx.lineTo(plot.x + 68, plot.y + 54);
          ctx.stroke();
        }

        // Humus fertility speckles
        if (plot.humus > 0) {
          ctx.fillStyle = PALETTE.humusDot;
          for (let h = 0; h < plot.humus * 3; h++) {
            const hx = plot.x + 12 + ((h * 19 + plot.id * 7) % (plot.w - 24));
            const hy = plot.y + 14 + ((h * 23 + plot.id * 11) % (plot.h - 24));
            ctx.beginPath();
            ctx.arc(hx, hy, 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Companion synergy aura
        if (plot.companionMatches > 0) {
          const pulse = 0.25 + 0.15 * Math.sin(time * 3.5 + plot.id);
          ctx.strokeStyle = `rgba(148, 232, 134, ${pulse + 0.35})`;
          ctx.lineWidth = 2;
          roundRectPath(ctx, plot.x + 2, plot.y + 2, plot.w - 4, plot.h - 4, 4);
          ctx.stroke();
        }

        // Weeds if uncultivated
        if (plot.weeds > 0 && !plot.crop) {
          ctx.strokeStyle = '#6c8d45';
          ctx.lineWidth = 2;
          for (const dx of [-8, 0, 8]) {
            ctx.beginPath();
            ctx.moveTo(plot.cx + dx, plot.cy + 8);
            ctx.lineTo(plot.cx + dx * 1.4, plot.cy - 6);
            ctx.stroke();
          }
        }

        // Crop visual with organic soil mound & leaf contact shadow
        if (plot.crop) {
          if (plot.crop.stage >= 1) {
            ctx.fillStyle = isWet ? 'rgba(38, 22, 12, 0.42)' : 'rgba(92, 66, 40, 0.32)';
            ctx.beginPath();
            ctx.ellipse(plot.cx, plot.cy + 14, 18 + plot.crop.stage * 3, 7 + plot.crop.stage * 1.2, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = isWet ? '#472c1a' : '#8d6c49';
            ctx.beginPath();
            ctx.ellipse(plot.cx, plot.cy + 13, 14 + plot.crop.stage * 2, 5.2, 0, 0, Math.PI * 2);
            ctx.fill();
          }

          drawCropIllustration(
            ctx,
            plot.crop.cropId,
            plot.cx,
            plot.cy + 4,
            1.15,
            plot.crop.stage,
            time,
          );

          // Tiny moisture / ripe indicator dot & golden ripening sparkles
          if (plot.crop.stage === 3) {
            const glint = 0.7 + 0.3 * Math.sin(time * 5 + plot.id);
            ctx.fillStyle = `rgba(255, 225, 105, ${glint})`;
            ctx.beginPath();
            ctx.arc(plot.x + plot.w - 9, plot.y + 9, 4.2, 0, Math.PI * 2);
            ctx.fill();

            // Subtle warm ripening sparkles around foliage
            ctx.fillStyle = `rgba(255, 240, 155, ${0.5 + 0.4 * Math.sin(time * 4 + plot.id)})`;
            for (const [sx, sy] of [[-18, -14], [17, -10]]) {
              ctx.beginPath();
              ctx.arc(plot.cx + sx, plot.cy + sy, 2.0, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (plot.moisture < 35) {
            ctx.fillStyle = '#ffd166';
            ctx.font = 'bold 11px Georgia, serif';
            ctx.textAlign = 'center';
            ctx.fillText('💧', plot.x + plot.w - 11, plot.y + 14);
          }
        }

        // Concentric splash ripples when freshly watered
        if (plot.waterSplash > 0) {
          const r1 = (1 - plot.waterSplash) * 28 + 8;
          const r2 = (1 - plot.waterSplash) * 18 + 4;
          ctx.strokeStyle = `rgba(155, 232, 255, ${plot.waterSplash * 0.92})`;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.ellipse(plot.cx, plot.cy + 2, r1, r1 * 0.62, 0, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = `rgba(225, 248, 255, ${plot.waterSplash * 0.75})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(plot.cx, plot.cy + 2, r2, r2 * 0.62, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }
  }

  function drawGardener(ctx, gardenerState, time) {
    const g = gardenerState;
    const bob = g.moving ? Math.abs(Math.sin(g.walkCycle)) * 4 : Math.sin(time * 2.2) * 1.2;
    const pouring = g.pourAnim > 0;

    ctx.save();
    ctx.translate(g.x, g.y);

    // Ground shadow
    ctx.fillStyle = 'rgba(28, 32, 24, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 20, 18, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, -bob);

    // Leather boots
    const stride = g.moving ? Math.sin(g.walkCycle) * 5 : 0;
    ctx.fillStyle = '#5a3821';
    roundRectPath(ctx, -10 + stride * 0.4, 10, 8, 10, 3);
    ctx.fill();
    roundRectPath(ctx, 2 - stride * 0.4, 10, 8, 10, 3);
    ctx.fill();

    // Cream tunic & sage gardener apron
    ctx.fillStyle = '#f3ebd8';
    ctx.strokeStyle = '#334839';
    ctx.lineWidth = 1.6;
    roundRectPath(ctx, -12, -12, 24, 24, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#4a835a';
    roundRectPath(ctx, -9, -8, 18, 21, 5);
    ctx.fill();
    ctx.stroke();

    // Apron pocket
    ctx.fillStyle = '#386a47';
    roundRectPath(ctx, -6, 1, 12, 7, 2);
    ctx.fill();

    // Head & rosy cheeks
    ctx.fillStyle = '#f5cfb3';
    ctx.strokeStyle = '#543b2a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -21, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eyes
    const eyeOffset = g.facing * 2.5;
    ctx.fillStyle = '#253128';
    ctx.beginPath();
    ctx.arc(-3.5 + eyeOffset, -21, 1.5, 0, Math.PI * 2);
    ctx.arc(3.5 + eyeOffset, -21, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Straw sunhat with sage ribbon
    ctx.fillStyle = '#e7c572';
    ctx.strokeStyle = '#8b6521';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, -29, 20, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#edd186';
    roundRectPath(ctx, -10, -40, 20, 12, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#4c865b';
    ctx.fillRect(-10, -32, 20, 3.5);

    // Active tool in hand — Brass Watering Can prominently displayed!
    const handX = g.facing >= 0 ? 18 : -18;
    const handY = pouring ? 2 : 0;

    // Extended forearm holding handle
    ctx.strokeStyle = '#f5cfb3';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(g.facing * 9, -4);
    ctx.lineTo(handX, handY - 4);
    ctx.stroke();

    if (g.activeTool === 'shears') {
      ctx.save();
      ctx.translate(handX, handY);
      ctx.scale(g.facing, 1);
      const snipOpen = g.snipAnim > 0 ? 0.32 : 0.14;
      ctx.strokeStyle = '#eceff1';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(17, -7 - snipOpen * 12);
      ctx.moveTo(-4, 0);
      ctx.lineTo(17, 6 + snipOpen * 10);
      ctx.stroke();
      ctx.fillStyle = PALETTE.brassBright;
      ctx.strokeStyle = PALETTE.brassDark;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(-5, -3, 4, 0, Math.PI * 2);
      ctx.arc(-5, 3.5, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (g.snipAnim > 0) {
        ctx.fillStyle = '#fff59d';
        ctx.beginPath();
        ctx.arc(17, -1, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else {
      // Brass Watering Can in hand (always visible with Watering Can or Seed mode)
      ctx.save();
      ctx.translate(handX, handY + 2);
      ctx.scale(g.facing, 1);
      const tilt = pouring ? 0.44 : 0.08;
      drawBrassWateringCan(ctx, 0, 0, 1.24, tilt, pouring);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawPollinatorsAndVfx(ctx, pollinatorsState, seasonId, weatherId) {
    // Wet walkway puddle ripples during Rainstorm
    if (weatherId === 'rain') {
      for (const rp of pollinatorsState.puddleRipples) {
        const r = 4 + rp.phase * 14;
        ctx.strokeStyle = `rgba(190, 232, 255, ${(1 - rp.phase) * 0.55})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, r, r * 0.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Bees
    for (const b of pollinatorsState.bees) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      const flap = Math.sin(b.phase * 6) * 2;
      ctx.beginPath();
      ctx.ellipse(-2, -4 + flap * 0.4, 3.5, 2.2, -0.4, 0, Math.PI * 2);
      ctx.ellipse(2, -4 - flap * 0.4, 3.5, 2.2, 0.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f6c343';
      ctx.strokeStyle = '#2d2418';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 5, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2d2418';
      ctx.fillRect(-1.2, -3, 2.4, 6);
      ctx.restore();
    }

    // Butterflies
    for (const bf of pollinatorsState.butterflies) {
      ctx.save();
      ctx.translate(bf.x, bf.y);
      const spread = 0.45 + Math.abs(Math.sin(bf.wingPhase)) * 0.55;
      ctx.fillStyle = bf.color;
      ctx.strokeStyle = '#332920';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(-5 * spread, -2, 6 * spread, 4.5, -0.3, 0, Math.PI * 2);
      ctx.ellipse(5 * spread, -2, 6 * spread, 4.5, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2d2418';
      ctx.fillRect(-1, -4, 2, 8);
      ctx.restore();
    }

    // Seasonal motes: Spring cherry petals, Summer golden pollen, Autumn amber/crimson leaves, Rain mist
    for (const m of pollinatorsState.ambientMotes) {
      if (weatherId === 'rain') {
        ctx.fillStyle = 'rgba(180, 224, 250, 0.45)';
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (seasonId === 'spring') {
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(m.rot);
        ctx.fillStyle = m.variant === 0 ? 'rgba(255, 206, 218, 0.85)' : 'rgba(255, 240, 244, 0.85)';
        ctx.beginPath();
        ctx.ellipse(0, 0, m.size * 0.95, m.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (seasonId === 'autumn') {
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(m.rot);
        const leafColors = ['rgba(232, 122, 36, 0.86)', 'rgba(201, 65, 43, 0.86)', 'rgba(234, 178, 52, 0.86)'];
        ctx.fillStyle = leafColors[m.variant];
        ctx.beginPath();
        ctx.ellipse(0, 0, m.size * 1.15, m.size * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = 'rgba(255, 226, 118, 0.72)';
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Glasshouse rain streaks during Rainstorm
    if (weatherId === 'rain') {
      ctx.strokeStyle = 'rgba(155, 212, 248, 0.58)';
      ctx.lineWidth = 1.8;
      for (const r of pollinatorsState.raindrops) {
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - r.len * 0.18, r.y + r.len);
        ctx.stroke();
      }
    }

    // Water arc droplets & harvest sparkles
    for (const d of pollinatorsState.droplets) {
      const alpha = Math.max(0, d.life / d.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Tactile floating popups
    for (const p of pollinatorsState.popups) {
      const alpha = Math.min(1, p.life * 1.4);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = 'bold 13px Georgia, serif';
      const tw = ctx.measureText(p.text).width + 18;
      ctx.fillStyle = p.bg;
      ctx.strokeStyle = PALETTE.brassBright;
      ctx.lineWidth = 1.4;
      roundRectPath(ctx, p.x - tw * 0.5, p.y - 13, tw, 24, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = p.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.text, p.x, p.y - 1);
      ctx.restore();
    }
  }

  function renderWorld(ctx, world) {
    const season = world.calendar.getSeason();
    const weather = world.calendar.getWeather();

    drawBackgroundFloor(ctx, season, weather, world.time);
    drawSunbeamsAndGlass(ctx, world.time, season.id, weather.id);
    drawStations(
      ctx,
      world.garden.stations,
      world.gardener.state.hoveredStationId,
      world.gardener.state,
      world.time,
    );
    drawRaisedBeds(ctx, world.soil, world.gardener.state.hoveredPlotId, world.time);
    drawGardener(ctx, world.gardener.state, world.time);
    drawPollinatorsAndVfx(ctx, world.pollinators.state, season.id, weather.id);

    // Brief morning dawn chime fade
    if (world.calendar.state.dawnFlash > 0) {
      ctx.fillStyle = `rgba(255, 244, 200, ${world.calendar.state.dawnFlash * 0.35})`;
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    }
  }

  return { renderWorld };
}
