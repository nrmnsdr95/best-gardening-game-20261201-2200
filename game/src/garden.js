/**
 * Conservatory architecture & interactive stations:
 * Rain Cistern (refill watering can), Oak Compost Bin (humus), Market Bench,
 * and Botanical Almanac Pedestal.
 */

export const CONSERVATORY_BOUNDS = {
  left: 64,
  right: 1136,
  top: 110,
  bottom: 604,
};

export const STATIONS = [
  {
    id: 'cistern',
    label: 'Rain Cistern',
    hint: 'Refill Can',
    x: 122,
    y: 262,
    w: 92,
    h: 96,
  },
  {
    id: 'compost',
    label: 'Compost Bin',
    hint: 'Gather Humus',
    x: 122,
    y: 446,
    w: 92,
    h: 88,
  },
  {
    id: 'market_bench',
    label: 'Market Bench',
    hint: 'Sell Harvest',
    x: 974,
    y: 262,
    w: 102,
    h: 96,
  },
  {
    id: 'almanac',
    label: 'Almanac Lectern',
    hint: 'Season Guide',
    x: 974,
    y: 446,
    w: 96,
    h: 88,
  },
];

export function createGarden(soil) {
  function getStationAt(x, y) {
    for (const s of STATIONS) {
      if (Math.abs(x - s.x) <= s.w * 0.56 && Math.abs(y - s.y) <= s.h * 0.56) {
        return s;
      }
    }
    return null;
  }

  function findNearestStation(x, y, maxDist = 92) {
    let best = null;
    let bestDist = maxDist;
    for (const s of STATIONS) {
      const d = Math.hypot(s.x - x, s.y - y);
      if (d < bestDist) {
        bestDist = d;
        best = s;
      }
    }
    return best;
  }

  function isBlocked(x, y) {
    for (const bed of soil.beds) {
      if (x >= bed.x - 10 && x <= bed.x + bed.w + 10 && y >= bed.y - 8 && y <= bed.y + bed.h + 12) {
        return true;
      }
    }
    for (const st of STATIONS) {
      if (Math.abs(x - st.x) < st.w * 0.36 && Math.abs(y - st.y) < st.h * 0.34) {
        return true;
      }
    }
    return false;
  }

  return {
    stations: STATIONS,
    bounds: CONSERVATORY_BOUNDS,
    getStationAt,
    findNearestStation,
    isBlocked,
  };
}
