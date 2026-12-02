/**
 * Raised cedar soil beds: 4 beds × 6 plots (24 fertile plots), moisture retention,
 * humus fertility, weed pressure, and orthogonal companion-planting synergy.
 */

import { BED_LAYOUT, CROP_BY_ID } from './config.js';

export function createSoilGrid() {
  const plots = [];
  const beds = BED_LAYOUT.beds.map((bedDef) => {
    const bedWidth =
      bedDef.cols * BED_LAYOUT.plotW +
      (bedDef.cols - 1) * BED_LAYOUT.gapX +
      BED_LAYOUT.padX * 2;
    const bedHeight =
      bedDef.rows * BED_LAYOUT.plotH +
      (bedDef.rows - 1) * BED_LAYOUT.gapY +
      BED_LAYOUT.padY * 2;

    const bedPlots = [];
    for (let row = 0; row < bedDef.rows; row++) {
      for (let col = 0; col < bedDef.cols; col++) {
        const px = bedDef.x + BED_LAYOUT.padX + col * (BED_LAYOUT.plotW + BED_LAYOUT.gapX);
        const py = bedDef.y + BED_LAYOUT.padY + row * (BED_LAYOUT.plotH + BED_LAYOUT.gapY);
        const plot = {
          id: plots.length,
          bedId: bedDef.id,
          row,
          col,
          x: px,
          y: py,
          w: BED_LAYOUT.plotW,
          h: BED_LAYOUT.plotH,
          cx: px + BED_LAYOUT.plotW * 0.5,
          cy: py + BED_LAYOUT.plotH * 0.5,
          moisture: 25,
          humus: 0,
          weeds: 0,
          crop: null,
          companionMatches: 0,
          waterSplash: 0,
          justChanged: 0,
        };
        plots.push(plot);
        bedPlots.push(plot);
      }
    }
    return {
      ...bedDef,
      w: bedWidth,
      h: bedHeight,
      plots: bedPlots,
    };
  });

  function getPlot(plotId) {
    return plots[plotId] || null;
  }

  function getPlotAt(x, y) {
    for (const p of plots) {
      if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) {
        return p;
      }
    }
    return null;
  }

  function findNearestPlot(x, y, maxDist = 78) {
    let best = null;
    let bestDist = maxDist;
    for (const p of plots) {
      const dist = Math.hypot(p.cx - x, p.cy - y);
      if (dist < bestDist) {
        bestDist = dist;
        best = p;
      }
    }
    return best;
  }

  function getNeighbors(plot) {
    const bed = beds[plot.bedId];
    const neighbors = [];
    for (const candidate of bed.plots) {
      const dr = Math.abs(candidate.row - plot.row);
      const dc = Math.abs(candidate.col - plot.col);
      if (dr + dc === 1) neighbors.push(candidate);
    }
    return neighbors;
  }

  function recomputeCompanions() {
    for (const plot of plots) {
      if (!plot.crop) {
        plot.companionMatches = 0;
        continue;
      }
      const def = CROP_BY_ID[plot.crop.cropId];
      let matches = 0;
      for (const n of getNeighbors(plot)) {
        if (n.crop && def.companionWith.includes(n.crop.cropId)) {
          matches += 1;
        }
      }
      plot.companionMatches = matches;
    }
  }

  function waterPlot(plot, amount) {
    const prev = plot.moisture;
    plot.moisture = Math.min(100, plot.moisture + amount);
    plot.waterSplash = 1;
    plot.justChanged = 1;
    return Math.round(plot.moisture - prev);
  }

  function applyHumus(plot) {
    if (plot.humus >= 3 && plot.weeds === 0) return false;
    plot.weeds = 0;
    plot.humus = Math.min(3, plot.humus + 1);
    plot.justChanged = 1;
    return true;
  }

  function updateEndOfDayMoisture(weather, hasAgedLoam, rng) {
    const retentionMult = hasAgedLoam ? 0.65 : 1.0;
    for (const plot of plots) {
      if (weather.rainMoisture > 0) {
        plot.moisture = Math.min(100, plot.moisture + weather.rainMoisture);
      }
      const evap = Math.round(weather.evaporation * retentionMult);
      plot.moisture = Math.max(0, plot.moisture - evap);

      if (!plot.crop && plot.moisture > 35 && rng.next() < 0.14) {
        plot.weeds = Math.min(1, plot.weeds + 1);
      }
    }
  }

  return {
    beds,
    plots,
    getPlot,
    getPlotAt,
    findNearestPlot,
    getNeighbors,
    recomputeCompanions,
    waterPlot,
    applyHumus,
    updateEndOfDayMoisture,
  };
}
