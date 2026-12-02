/**
 * Deterministic ?shot= staging built directly on top of the live simulation.
 * Also supports normal Day-1 playable initialization when no ?shot= is present.
 */

import { setCropStageDirect } from './crops.js';

export function setupStarterGarden(world) {
  const { soil, market, calendar } = world;
  calendar.setExactDate('spring', 1, 'sunlit', 'dew');

  // Give the player a welcoming lived-in conservatory on Day 1
  setCropStageDirect(soil.getPlot(0), 'tulip', 3, 76);
  setCropStageDirect(soil.getPlot(1), 'turnip', 2, 74);
  setCropStageDirect(soil.getPlot(2), 'tulip', 1, 72);
  setCropStageDirect(soil.getPlot(3), 'tea', 2, 78);
  setCropStageDirect(soil.getPlot(4), 'turnip', 0, 30);

  setCropStageDirect(soil.getPlot(6), 'tulip', 2, 72);
  setCropStageDirect(soil.getPlot(7), 'turnip', 3, 78);

  soil.recomputeCompanions();
  market.state.florins = 115;
}

export function applyShotIfRequested(world, shotName) {
  if (!shotName) {
    setupStarterGarden(world);
    return false;
  }

  const { calendar, soil, gardener, market, pollinators } = world;

  // Clear all plots before staging
  for (const p of soil.plots) {
    p.crop = null;
    p.moisture = 24;
    p.humus = 0;
    p.weeds = 0;
    p.waterSplash = 0;
  }

  if (shotName === 'cover-spring') {
    calendar.setExactDate('spring', 4, 'sunlit', 'dew');
    world.almanacOpen = false;

    // North-West Bed: unmistakable progression 0 -> 1 -> 2 -> 3
    setCropStageDirect(soil.getPlot(0), 'tulip', 0, 26);
    setCropStageDirect(soil.getPlot(1), 'tulip', 1, 74);
    setCropStageDirect(soil.getPlot(2), 'tulip', 2, 78);
    setCropStageDirect(soil.getPlot(3), 'turnip', 2, 78);
    setCropStageDirect(soil.getPlot(4), 'tulip', 3, 82);
    setCropStageDirect(soil.getPlot(5), 'tulip', 3, 84);
    soil.getPlot(5).waterSplash = 0.55;

    // North-East Bed: companion pairings & rich bloom
    setCropStageDirect(soil.getPlot(6), 'turnip', 3, 80);
    setCropStageDirect(soil.getPlot(7), 'tulip', 3, 82);
    setCropStageDirect(soil.getPlot(8), 'tea', 2, 74);
    setCropStageDirect(soil.getPlot(9), 'tea', 3, 76);
    setCropStageDirect(soil.getPlot(10), 'turnip', 1, 68);
    setCropStageDirect(soil.getPlot(11), 'frostmint', 2, 72);

    // South-West Bed: sprouts, budding & newly sown
    setCropStageDirect(soil.getPlot(12), 'turnip', 3, 78);
    setCropStageDirect(soil.getPlot(13), 'tulip', 2, 74);
    setCropStageDirect(soil.getPlot(14), 'tea', 1, 68);
    setCropStageDirect(soil.getPlot(15), 'frostmint', 3, 78);
    setCropStageDirect(soil.getPlot(16), 'turnip', 0, 24);

    // South-East Bed: mixed stages
    setCropStageDirect(soil.getPlot(18), 'tulip', 3, 82);
    setCropStageDirect(soil.getPlot(19), 'turnip', 2, 72);
    setCropStageDirect(soil.getPlot(20), 'tea', 3, 76);
    setCropStageDirect(soil.getPlot(21), 'tulip', 1, 65);

    for (const p of soil.plots) {
      if (p.crop && p.crop.stage >= 2) p.humus = 2;
    }

    market.state.florins = 145;
    market.state.seeds = { tulip: 5, turnip: 4, tea: 3, squash: 2, saffron: 2, figberry: 1, frostmint: 3 };
    market.state.harvest = {
      tulip: { count: 3, bestStars: 3 },
      turnip: { count: 2, bestStars: 2 },
      tea: { count: 1, bestStars: 2 },
      squash: { count: 0, bestStars: 1 },
      saffron: { count: 0, bestStars: 1 },
      figberry: { count: 0, bestStars: 1 },
      frostmint: { count: 1, bestStars: 2 },
    };

    gardener.setPosition(536, 286, -1);
    gardener.state.activeTool = 'watering_can';
    gardener.state.water = 15;
    gardener.startPour(466, 282, 0.8);
    pollinators.spawnWaterArc(498, 284, 466, 282, 24);
    pollinators.addPopup(406, 134, '+45 Moist • Companion!', '#d8f9ff');
  } else if (shotName === 'watering-summer') {
    calendar.setExactDate('summer', 3, 'sunlit', 'breeze');
    world.almanacOpen = false;
    world.inspectedPlotId = 6;
    market.state.upgrades.copper_spout = true;
    gardener.state.maxWater = 28;
    gardener.state.water = 22;

    // Summer beds: clear growth progression from Spring sprouts/buds -> Summer blooming crops
    setCropStageDirect(soil.getPlot(0), 'squash', 2, 82);
    setCropStageDirect(soil.getPlot(1), 'saffron', 3, 80);
    setCropStageDirect(soil.getPlot(2), 'squash', 3, 84);
    setCropStageDirect(soil.getPlot(3), 'tea', 3, 78);
    setCropStageDirect(soil.getPlot(4), 'tulip', 3, 76);
    setCropStageDirect(soil.getPlot(5), 'saffron', 2, 74);

    setCropStageDirect(soil.getPlot(6), 'squash', 3, 86);
    setCropStageDirect(soil.getPlot(7), 'saffron', 3, 84);
    setCropStageDirect(soil.getPlot(8), 'tea', 2, 74);
    setCropStageDirect(soil.getPlot(9), 'saffron', 2, 80);
    setCropStageDirect(soil.getPlot(10), 'squash', 1, 78);
    setCropStageDirect(soil.getPlot(11), 'tulip', 2, 72);
    soil.getPlot(9).waterSplash = 0.65;

    setCropStageDirect(soil.getPlot(12), 'tea', 3, 76);
    setCropStageDirect(soil.getPlot(13), 'squash', 2, 78);
    setCropStageDirect(soil.getPlot(14), 'saffron', 1, 66);
    setCropStageDirect(soil.getPlot(15), 'squash', 0, 26);

    setCropStageDirect(soil.getPlot(18), 'saffron', 3, 80);
    setCropStageDirect(soil.getPlot(19), 'squash', 3, 82);
    setCropStageDirect(soil.getPlot(20), 'tea', 3, 78);

    market.state.florins = 230;
    market.state.commission = { cropId: 'squash', required: 3, delivered: 2, reward: 84, completedCount: 1 };
    market.state.seeds = { tulip: 3, turnip: 2, tea: 3, squash: 5, saffron: 4, figberry: 2, frostmint: 1 };
    market.state.harvest = {
      tulip: { count: 2, bestStars: 3 },
      turnip: { count: 1, bestStars: 2 },
      tea: { count: 3, bestStars: 3 },
      squash: { count: 2, bestStars: 3 },
      saffron: { count: 2, bestStars: 2 },
      figberry: { count: 0, bestStars: 1 },
      frostmint: { count: 0, bestStars: 1 },
    };

    gardener.setPosition(538, 286, 1);
    gardener.state.activeTool = 'watering_can';
    gardener.startPour(622, 282, 0.8);
    pollinators.spawnWaterArc(574, 284, 622, 282, 24);
    pollinators.addPopup(692, 134, '+65 Moist • 2× Companion!', '#fff3b0');
  } else if (shotName === 'autumn-harvest') {
    calendar.setExactDate('autumn', 9, 'breeze', 'rain');
    world.almanacOpen = false;
    market.state.upgrades.copper_spout = true;
    market.state.upgrades.apiary_box = true;
    gardener.state.maxWater = 28;
    gardener.state.water = 19;

    // Lush ripe Autumn harvest beds (visibly evolved from Summer buds into abundant produce)
    setCropStageDirect(soil.getPlot(0), 'squash', 3, 80);
    setCropStageDirect(soil.getPlot(1), 'figberry', 3, 82);
    setCropStageDirect(soil.getPlot(2), 'squash', 3, 84);
    setCropStageDirect(soil.getPlot(3), 'turnip', 3, 78);
    setCropStageDirect(soil.getPlot(4), 'saffron', 3, 80);
    setCropStageDirect(soil.getPlot(5), 'figberry', 3, 84);

    setCropStageDirect(soil.getPlot(6), 'figberry', 3, 80);
    setCropStageDirect(soil.getPlot(7), 'squash', 3, 84);
    setCropStageDirect(soil.getPlot(8), 'tea', 3, 78);
    setCropStageDirect(soil.getPlot(9), 'saffron', 3, 78);
    setCropStageDirect(soil.getPlot(10), 'turnip', 2, 74);
    setCropStageDirect(soil.getPlot(11), 'figberry', 2, 76);

    setCropStageDirect(soil.getPlot(12), 'squash', 3, 82);
    setCropStageDirect(soil.getPlot(13), 'saffron', 3, 80);
    setCropStageDirect(soil.getPlot(14), 'squash', 3, 84);
    setCropStageDirect(soil.getPlot(15), 'turnip', 3, 78);
    setCropStageDirect(soil.getPlot(16), 'tea', 2, 74);

    setCropStageDirect(soil.getPlot(18), 'figberry', 3, 82);
    setCropStageDirect(soil.getPlot(19), 'squash', 3, 84);
    setCropStageDirect(soil.getPlot(20), 'saffron', 2, 76);
    setCropStageDirect(soil.getPlot(21), 'turnip', 1, 70);

    market.state.florins = 418;
    market.state.commission = { cropId: 'figberry', required: 3, delivered: 2, reward: 64, completedCount: 2 };
    market.state.seeds = { tulip: 2, turnip: 4, tea: 3, squash: 4, saffron: 3, figberry: 4, frostmint: 3 };
    market.state.harvest = {
      tulip: { count: 1, bestStars: 3 },
      turnip: { count: 3, bestStars: 3 },
      tea: { count: 2, bestStars: 3 },
      squash: { count: 4, bestStars: 3 },
      saffron: { count: 3, bestStars: 3 },
      figberry: { count: 3, bestStars: 3 },
      frostmint: { count: 0, bestStars: 1 },
    };

    gardener.setPosition(536, 424, -1);
    gardener.state.activeTool = 'shears';
    gardener.state.snipAnim = 0.65;
    pollinators.spawnSparkles(474, 428, '#ffd166', 18);
    pollinators.addPopup(388, 354, '+2 Amber Squash • +35% Market!', '#ffe082');
  } else if (shotName === 'almanac-rain') {
    calendar.setExactDate('autumn', 11, 'rain', 'sunlit');
    world.almanacOpen = true;
    market.state.upgrades.copper_spout = true;
    market.state.upgrades.apiary_box = true;
    gardener.state.maxWater = 28;
    gardener.state.water = 28;

    // Rainstorm: all beds deeply moist & vibrant, Almanac cleanly docked right
    for (let i = 0; i < soil.plots.length; i++) {
      const cycle = [
        ['figberry', 3],
        ['squash', 3],
        ['saffron', 2],
        ['tea', 3],
        ['frostmint', 2],
        ['turnip', 3],
      ];
      const [cid, st] = cycle[i % cycle.length];
      if (i !== 17 && i !== 23) {
        setCropStageDirect(soil.getPlot(i), cid, st, 92);
      } else {
        setCropStageDirect(soil.getPlot(i), 'frostmint', 1, 88);
      }
    }

    market.state.florins = 512;
    market.state.commission = { cropId: 'frostmint', required: 3, delivered: 1, reward: 52, completedCount: 3 };
    market.state.seeds = { tulip: 3, turnip: 3, tea: 4, squash: 3, saffron: 4, figberry: 4, frostmint: 5 };
    market.state.harvest = {
      tulip: { count: 2, bestStars: 3 },
      turnip: { count: 2, bestStars: 3 },
      tea: { count: 3, bestStars: 3 },
      squash: { count: 2, bestStars: 3 },
      saffron: { count: 2, bestStars: 2 },
      figberry: { count: 3, bestStars: 3 },
      frostmint: { count: 2, bestStars: 2 },
    };

    gardener.setPosition(200, 286, 1);
    gardener.state.activeTool = 'watering_can';
    pollinators.addPopup(176, 134, 'Rainstorm • Beds Watered!', '#d8f4ff');
  } else {
    setupStarterGarden(world);
    return false;
  }

  soil.recomputeCompanions();
  // Step pollinators slightly so butterflies/bees/rain look natural
  for (let i = 0; i < 18; i++) {
    pollinators.update(0.05, soil, calendar.getWeather().id, market.state.upgrades.apiary_box);
  }
  world.time = 2.4;
  return true;
}
