/**
 * Solbloom main game loop, input controller, DPR-aware 1200x750 canvas setup,
 * action dispatch, and deterministic ?shot= capture hook.
 */

import { createAudio } from './audio.js';
import { createCalendar } from './calendar.js';
import { CROP_BY_ID, CROPS, LOGICAL_HEIGHT, LOGICAL_WIDTH } from './config.js';
import { advanceCropsForDawn, harvestPlot, sowCrop } from './crops.js';
import { createGarden } from './garden.js';
import { createGardener } from './gardener.js';
import { createHud } from './hud.js';
import { createMarket } from './market.js';
import { createPollinators } from './pollinators.js';
import { createRenderer } from './renderer.js';
import { createRng } from './rng.js';
import { applyShotIfRequested } from './shots.js';
import { createSoilGrid } from './soil.js';

function createWorld(seed = 1) {
  const rng = createRng(seed);
  const calendar = createCalendar(rng);
  const soil = createSoilGrid();
  const garden = createGarden(soil);
  const gardener = createGardener();
  const pollinators = createPollinators(rng);
  const market = createMarket();
  const audio = createAudio();

  return {
    rng,
    calendar,
    soil,
    garden,
    gardener,
    pollinators,
    market,
    audio,
    almanacOpen: false,
    inspectedPlotId: -1,
    time: 0,
  };
}

function handlePlotInteraction(world, plot) {
  const { gardener, soil, market, pollinators, calendar, audio } = world;
  const g = gardener.state;

  // Smart quick-harvest if ripe and shears or default click on ripe crop
  if (plot.crop && plot.crop.stage === 3 && (g.activeTool === 'shears' || g.activeTool === 'watering_can')) {
    const res = harvestPlot(
      plot,
      market.state.upgrades.apiary_box,
      calendar.isSolsticeDay(),
    );
    if (res) {
      market.addHarvest(res.cropId, res.count, res.stars);
      soil.recomputeCompanions();
      audio.playHarvest();
      pollinators.spawnSparkles(plot.cx, plot.cy, '#ffd166', 12);
      pollinators.addPopup(
        plot.cx,
        plot.cy - 20,
        `+${res.count} ${res.name} ${'★'.repeat(res.stars)}`,
        '#ffe082',
      );
      return;
    }
  }

  if (g.activeTool === 'compost') {
    if (g.humusCharges <= 0) {
      pollinators.addPopup(plot.cx, plot.cy - 18, 'Refill Humus at Compost Bin!', '#ffd166');
      return;
    }
    if (soil.applyHumus(plot)) {
      g.humusCharges -= 1;
      audio.playSow();
      pollinators.spawnSparkles(plot.cx, plot.cy, '#88d47e', 8);
      pollinators.addPopup(plot.cx, plot.cy - 18, '+1 Humus Fertility', '#c8f5be');
    }
    return;
  }

  if (g.activeTool === 'seed') {
    const seedId = g.selectedSeedId;
    if (market.getSeedCount(seedId) <= 0) {
      if (!market.buySeed(seedId, 1)) {
        pollinators.addPopup(plot.cx, plot.cy - 18, 'Not enough Florins!', '#ffb4a2');
        return;
      }
    }
    if (!plot.crop && market.consumeSeed(seedId)) {
      sowCrop(plot, seedId, calendar.getSeason().id);
      soil.recomputeCompanions();
      audio.playSow();
      pollinators.spawnSparkles(plot.cx, plot.cy, '#f6e29c', 8);
      const compMsg = plot.companionMatches > 0 ? ' • Companion!' : '';
      pollinators.addPopup(
        plot.cx,
        plot.cy - 18,
        `Planted ${CROP_BY_ID[seedId].shortName}${compMsg}`,
        '#f8f1d4',
      );
      return;
    }
  }

  // Watering can action
  if (g.water <= 0) {
    pollinators.addPopup(g.x, g.y - 46, 'Can empty! Visit Rain Cistern', '#ffd166');
    return;
  }
  const amount = market.state.upgrades.copper_spout ? 65 : 48;
  const gained = soil.waterPlot(plot, amount);
  g.water = Math.max(0, g.water - 1);
  if (plot.crop) plot.crop.wateredToday = true;
  gardener.startPour(plot.cx, plot.cy, 0.55);
  pollinators.spawnWaterArc(g.x + g.facing * 26, g.y - 2, plot.cx, plot.cy, 12);
  audio.playWater();
  pollinators.addPopup(
    plot.cx,
    plot.cy - 18,
    gained > 0 ? `+${gained} Moist` : 'Soil Saturated',
    '#d8f4ff',
  );
}

function handleStationInteraction(world, station) {
  const { gardener, market, calendar, pollinators, audio } = world;
  if (station.id === 'cistern') {
    gardener.refillCan();
    audio.playCistern();
    pollinators.spawnSparkles(station.x, station.y - 10, '#8fe2ff', 12);
    pollinators.addPopup(station.x, station.y - 44, 'Brass Can Refilled!', '#d8f4ff');
  } else if (station.id === 'compost') {
    gardener.state.humusCharges = Math.min(8, gardener.state.humusCharges + 4);
    gardener.state.activeTool = 'compost';
    audio.playSow();
    pollinators.addPopup(station.x, station.y - 44, '+4 Humus Charges', '#c8f5be');
  } else if (station.id === 'market_bench') {
    const res = market.sellAllHarvest(calendar.isMarketDay(), calendar.getSeason().id);
    if (res.soldItems > 0) {
      audio.playCoin();
      pollinators.spawnSparkles(station.x, station.y - 10, '#ffd166', 14);
      const bonus = res.commissionBonus > 0 ? ` (+${res.commissionBonus}g Order!)` : '';
      pollinators.addPopup(
        station.x,
        station.y - 44,
        `Sold ${res.soldItems} -> +${res.earned}g${bonus}`,
        '#ffe082',
      );
    } else {
      pollinators.addPopup(station.x, station.y - 44, 'Basket is empty', '#f8f1d4');
    }
  } else if (station.id === 'almanac') {
    world.almanacOpen = !world.almanacOpen;
    audio.playCistern();
  }
}

function triggerEndDay(world) {
  const { calendar, soil, market, pollinators, audio } = world;
  const info = calendar.advanceDay();
  soil.updateEndOfDayMoisture(info.weather, market.state.upgrades.aged_loam, world.rng);
  const growth = advanceCropsForDawn(
    soil,
    info.season.id,
    info.isSolsticeDay,
    market.state.upgrades.apiary_box,
  );
  audio.playDawnBell();

  const summary =
    growth.grownCount > 0
      ? `Dawn: ${info.season.name} Day ${info.day} • ${growth.grownCount} grew!`
      : `Dawn: ${info.season.name} Day ${info.day} • ${info.weather.label}`;
  pollinators.addPopup(LOGICAL_WIDTH * 0.5, 118, summary, '#fff8dc');
}

function boot() {
  const canvas = document.getElementById('solbloom-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const params = new URLSearchParams(window.location.search);
  const shotName = params.get('shot');
  const seedParam = Number(params.get('seed') || '1') || 1;

  const world = createWorld(seedParam);
  const renderer = createRenderer();
  const hud = createHud();
  const isShotMode = applyShotIfRequested(world, shotName);

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_WIDTH * dpr;
    canvas.height = LOGICAL_HEIGHT * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const keys = new Set();
  window.addEventListener('keydown', (e) => {
    keys.add(e.code);
    if (e.code === 'Space' || e.code === 'KeyN') {
      e.preventDefault();
      triggerEndDay(world);
    } else if (e.code === 'Tab' || e.code === 'KeyB') {
      e.preventDefault();
      world.almanacOpen = !world.almanacOpen;
    } else if (e.code === 'Digit1') {
      world.gardener.state.activeTool = 'watering_can';
    } else if (e.code === 'KeyE') {
      world.gardener.state.activeTool = 'shears';
    } else if (e.code === 'KeyF') {
      world.gardener.state.activeTool = 'compost';
    } else if (/^Digit[2-8]$/.test(e.code)) {
      const idx = Number(e.code.replace('Digit', '')) - 2;
      if (CROPS[idx]) {
        world.gardener.state.activeTool = 'seed';
        world.gardener.state.selectedSeedId = CROPS[idx].id;
      }
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));

  function toLogicalCoords(evt) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((evt.clientX - rect.left) / rect.width) * LOGICAL_WIDTH,
      y: ((evt.clientY - rect.top) / rect.height) * LOGICAL_HEIGHT,
    };
  }

  canvas.addEventListener('mousemove', (evt) => {
    const pt = toLogicalCoords(evt);
    const plot = world.soil.getPlotAt(pt.x, pt.y);
    world.gardener.state.hoveredPlotId = plot ? plot.id : -1;
    const station = world.garden.getStationAt(pt.x, pt.y);
    world.gardener.state.hoveredStationId = station ? station.id : null;
  });

  canvas.addEventListener('mousedown', (evt) => {
    const pt = toLogicalCoords(evt);
    const hudHit = hud.hitTest(pt.x, pt.y);
    if (hudHit) {
      if (hudHit.id === 'end_day') triggerEndDay(world);
      else if (hudHit.id === 'toggle_almanac') world.almanacOpen = !world.almanacOpen;
      else if (hudHit.id === 'tool_can') world.gardener.state.activeTool = 'watering_can';
      else if (hudHit.id === 'tool_shears') world.gardener.state.activeTool = 'shears';
      else if (hudHit.id === 'seed_slot') {
        const seedId = hudHit.payload;
        if (world.market.getSeedCount(seedId) <= 0) {
          if (world.market.buySeed(seedId, 1)) {
            world.audio.playCoin();
          }
        }
        world.gardener.state.activeTool = 'seed';
        world.gardener.state.selectedSeedId = seedId;
      } else if (hudHit.id === 'sell_harvest') {
        const res = world.market.sellAllHarvest(
          world.calendar.isMarketDay(),
          world.calendar.getSeason().id,
        );
        if (res.soldItems > 0) {
          world.audio.playCoin();
          world.pollinators.addPopup(880, 600, `+${res.earned + res.commissionBonus}g Sold!`, '#ffe082');
        }
      } else if (hudHit.id === 'buy_upgrade') {
        if (world.market.buyUpgrade(hudHit.payload, world.gardener)) {
          world.audio.playCoin();
          world.pollinators.addPopup(1030, 560, 'Upgrade Installed!', '#c8f5be');
        }
      }
      return;
    }

    const station = world.garden.getStationAt(pt.x, pt.y);
    if (station) {
      const dist = Math.hypot(station.x - world.gardener.state.x, station.y - world.gardener.state.y);
      if (dist <= 110) {
        handleStationInteraction(world, station);
      } else {
        world.gardener.state.targetPoint = {
          x: station.x + (station.x < 500 ? 64 : -64),
          y: station.y,
        };
        world.gardener.state.pendingAction = () => handleStationInteraction(world, station);
      }
      return;
    }

    const plot = world.soil.getPlotAt(pt.x, pt.y);
    if (plot) {
      const dist = Math.hypot(plot.cx - world.gardener.state.x, plot.cy - world.gardener.state.y);
      if (dist <= 118) {
        handlePlotInteraction(world, plot);
      } else {
        const approachX = plot.cx < world.gardener.state.x ? plot.x + plot.w + 26 : plot.x - 26;
        world.gardener.state.targetPoint = { x: approachX, y: plot.cy };
        world.gardener.state.pendingAction = () => handlePlotInteraction(world, plot);
      }
      return;
    }

    // Walk anywhere on conservatory floor
    if (pt.y > 95 && pt.y < 612) {
      world.gardener.state.targetPoint = pt;
      world.gardener.state.pendingAction = null;
    }
  });

  function renderFrame() {
    renderer.renderWorld(ctx, world);
    hud.renderHud(ctx, world);
  }

  // Render immediately for deterministic shot mode
  renderFrame();
  window.__SOLBLOOM_READY = true;
  window.__SOLBLOOM_WORLD = world;

  if (isShotMode) {
    // Freeze deterministic frame cleanly for screenshot capture
    return;
  }

  let lastTs = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    world.time += dt;

    if (world.calendar.state.dawnFlash > 0) {
      world.calendar.state.dawnFlash = Math.max(0, world.calendar.state.dawnFlash - dt * 1.6);
    }
    for (const p of world.soil.plots) {
      if (p.waterSplash > 0) p.waterSplash = Math.max(0, p.waterSplash - dt * 1.4);
      if (p.justChanged > 0) p.justChanged = Math.max(0, p.justChanged - dt * 2.0);
    }

    world.gardener.update(dt, keys, world.garden);
    world.pollinators.update(
      dt,
      world.soil,
      world.calendar.getWeather().id,
      world.market.state.upgrades.apiary_box,
    );

    renderFrame();
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

boot();
