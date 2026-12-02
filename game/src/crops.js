/**
 * Multi-stage crop growth (Stages 0..3), seasonal suitability, companion boosts,
 * pollinator quality stars, harvesting, and perennial regrowth.
 */

import { CROP_BY_ID } from './config.js';

export function computeCropStage(crop) {
  const def = CROP_BY_ID[crop.cropId];
  const ratio = crop.progress / def.growthDays;
  if (ratio >= 1) return 3;
  if (ratio >= 0.62) return 2;
  if (ratio >= 0.25) return 1;
  return 0;
}

export function sowCrop(plot, cropId, seasonId) {
  if (plot.crop || plot.weeds > 0) return false;
  const def = CROP_BY_ID[cropId];
  if (!def) return false;
  plot.crop = {
    cropId,
    progress: 0,
    stage: 0,
    qualityPoints: plot.humus * 2,
    plantedSeason: seasonId,
    wateredToday: plot.moisture >= 45,
    pollinated: false,
    swayOffset: (plot.id * 1.37) % (Math.PI * 2),
  };
  plot.justChanged = 1;
  return true;
}

export function setCropStageDirect(plot, cropId, stage, moisture = 76) {
  const def = CROP_BY_ID[cropId];
  if (!def) return;
  const targetRatio = stage === 3 ? 1.0 : stage === 2 ? 0.68 : stage === 1 ? 0.34 : 0.0;
  plot.moisture = moisture;
  plot.weeds = 0;
  plot.crop = {
    cropId,
    progress: +(def.growthDays * targetRatio).toFixed(2),
    stage,
    qualityPoints: stage >= 2 ? 3 : 1,
    plantedSeason: def.seasons[0],
    wateredToday: moisture >= 45,
    pollinated: stage >= 2,
    swayOffset: (plot.id * 1.13) % (Math.PI * 2),
  };
}

export function advanceCropsForDawn(soil, seasonId, isSolstice, hasApiary) {
  let grownCount = 0;
  let ripeCount = 0;

  for (const plot of soil.plots) {
    const crop = plot.crop;
    if (!crop) continue;
    const def = CROP_BY_ID[crop.cropId];
    const inSeason = def.seasons.includes(seasonId);
    const hasWater = plot.moisture >= 35 || crop.wateredToday;

    if (hasWater && crop.stage < 3) {
      let step = inSeason ? 1.0 : 0.5;
      if (plot.companionMatches > 0) step += 0.22;
      if (plot.humus > 0) {
        step += 0.12 * plot.humus;
        crop.qualityPoints += plot.humus;
      }
      if (isSolstice) {
        step += 0.25;
        crop.qualityPoints += 1;
      }
      if (hasApiary && crop.stage >= 1) {
        crop.qualityPoints += 1;
        crop.pollinated = true;
      }
      crop.progress = Math.min(def.growthDays, crop.progress + step);
      const nextStage = computeCropStage(crop);
      if (nextStage > crop.stage) grownCount += 1;
      crop.stage = nextStage;
    }

    if (crop.stage === 3) ripeCount += 1;
    crop.wateredToday = false;
  }

  return { grownCount, ripeCount };
}

export function harvestPlot(plot, hasApiary, isSolstice) {
  const crop = plot.crop;
  if (!crop || crop.stage < 3) return null;
  const def = CROP_BY_ID[crop.cropId];

  let score = crop.qualityPoints + plot.companionMatches * 2;
  if (hasApiary) score += 2;
  if (isSolstice) score += 1;
  const stars = score >= 7 ? 3 : score >= 4 ? 2 : 1;
  const bonusYield = plot.companionMatches >= 2 || plot.humus >= 3 ? 2 : 1;

  if (def.regrowDays > 0) {
    crop.progress = Math.max(0, def.growthDays - def.regrowDays);
    crop.stage = computeCropStage(crop);
    crop.qualityPoints = plot.humus;
  } else {
    plot.crop = null;
    plot.humus = Math.max(0, plot.humus - 1);
  }
  plot.justChanged = 1;

  return {
    cropId: def.id,
    name: def.name,
    count: bonusYield,
    stars,
    perennialRegrow: def.regrowDays > 0,
  };
}
