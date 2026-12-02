/**
 * Florin economy, Seed Inventory, Harvest Basket, seasonal botanical commissions,
 * Market Day multipliers, and Conservatory Equipment upgrades.
 */

import { CROP_BY_ID, CROPS, UPGRADES } from './config.js';

export function createMarket() {
  const state = {
    florins: 115,
    totalEarned: 0,
    totalHarvested: 0,
    seeds: {
      tulip: 4,
      turnip: 3,
      tea: 2,
      squash: 2,
      saffron: 2,
      figberry: 1,
      frostmint: 2,
    },
    harvest: {
      tulip: { count: 2, bestStars: 3 },
      turnip: { count: 2, bestStars: 2 },
      tea: { count: 1, bestStars: 2 },
      squash: { count: 0, bestStars: 1 },
      saffron: { count: 0, bestStars: 1 },
      figberry: { count: 0, bestStars: 1 },
      frostmint: { count: 0, bestStars: 1 },
    },
    upgrades: {
      copper_spout: false,
      apiary_box: false,
      aged_loam: false,
    },
    commission: {
      cropId: 'tulip',
      required: 3,
      delivered: 1,
      reward: 45,
      completedCount: 0,
    },
  };

  function getSeedCount(cropId) {
    return state.seeds[cropId] || 0;
  }

  function buySeed(cropId, qty = 1) {
    const def = CROP_BY_ID[cropId];
    if (!def) return false;
    const cost = def.seedCost * qty;
    if (state.florins < cost) return false;
    state.florins -= cost;
    state.seeds[cropId] = (state.seeds[cropId] || 0) + qty;
    return true;
  }

  function consumeSeed(cropId) {
    if ((state.seeds[cropId] || 0) <= 0) return false;
    state.seeds[cropId] -= 1;
    return true;
  }

  function addHarvest(cropId, count, stars) {
    if (!state.harvest[cropId]) {
      state.harvest[cropId] = { count: 0, bestStars: stars };
    }
    state.harvest[cropId].count += count;
    state.harvest[cropId].bestStars = Math.max(state.harvest[cropId].bestStars, stars);
    state.totalHarvested += count;
  }

  function getSellUnitPrice(cropId, isMarketDay) {
    const def = CROP_BY_ID[cropId];
    const entry = state.harvest[cropId] || { bestStars: 1 };
    const starMult = entry.bestStars === 3 ? 1.35 : entry.bestStars === 2 ? 1.15 : 1.0;
    const marketMult = isMarketDay ? 1.35 : 1.0;
    return Math.round(def.sellPrice * starMult * marketMult);
  }

  function getHarvestTotalCount() {
    let total = 0;
    for (const crop of CROPS) {
      total += state.harvest[crop.id]?.count || 0;
    }
    return total;
  }

  function sellAllHarvest(isMarketDay, seasonId) {
    let earned = 0;
    let soldItems = 0;
    let commissionBonus = 0;

    for (const crop of CROPS) {
      const slot = state.harvest[crop.id];
      if (!slot || slot.count <= 0) continue;
      const unit = getSellUnitPrice(crop.id, isMarketDay);
      earned += unit * slot.count;
      soldItems += slot.count;

      if (crop.id === state.commission.cropId) {
        state.commission.delivered += slot.count;
        if (state.commission.delivered >= state.commission.required) {
          commissionBonus += state.commission.reward;
          state.commission.completedCount += 1;
          rotateCommission(seasonId);
        }
      }

      slot.count = 0;
      slot.bestStars = 1;
    }

    const total = earned + commissionBonus;
    state.florins += total;
    state.totalEarned += total;
    return { earned, commissionBonus, soldItems };
  }

  function rotateCommission(seasonId) {
    const seasonal = CROPS.filter((c) => c.seasons.includes(seasonId));
    const pool = seasonal.length > 0 ? seasonal : CROPS;
    const nextIdx = (pool.findIndex((c) => c.id === state.commission.cropId) + 1) % pool.length;
    const nextCrop = pool[nextIdx];
    state.commission = {
      cropId: nextCrop.id,
      required: 3,
      delivered: 0,
      reward: Math.round(nextCrop.sellPrice * 1.45),
      completedCount: state.commission.completedCount,
    };
  }

  function buyUpgrade(upgradeId, gardener) {
    const def = UPGRADES.find((u) => u.id === upgradeId);
    if (!def || state.upgrades[upgradeId] || state.florins < def.cost) return false;
    state.florins -= def.cost;
    state.upgrades[upgradeId] = true;
    if (upgradeId === 'copper_spout' && gardener) {
      gardener.state.maxWater = 28;
      gardener.state.water = 28;
    }
    return true;
  }

  return {
    state,
    getSeedCount,
    buySeed,
    consumeSeed,
    addHarvest,
    getSellUnitPrice,
    getHarvestTotalCount,
    sellAllHarvest,
    rotateCommission,
    buyUpgrade,
  };
}
