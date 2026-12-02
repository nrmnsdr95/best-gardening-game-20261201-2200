/**
 * Diegetic Botanical Almanac HUD:
 * Top-Left: Solbloom crest, Brass Watering Can gauge, Florins & Commission.
 * Top-Right: Prominent Season Calendar card + 12-day strip + End Day button.
 * Bottom Bar: Clear Seed Inventory (packets & counts) + Harvest Basket (produce & counts).
 * Docked Right Drawer: Botanical Almanac & Conservatory Upgrades (Tab / B).
 */

import { CROP_BY_ID, CROPS, DAYS_PER_SEASON, LOGICAL_WIDTH, PALETTE, SEASONS, UPGRADES } from './config.js';
import { drawBrassWateringCan, drawCropIllustration, roundRectPath } from './renderer.js';

export function createHud() {
  const clickRegions = [];

  function registerRegion(id, x, y, w, h, payload = null) {
    clickRegions.push({ id, x, y, w, h, payload });
  }

  function hitTest(x, y) {
    for (let i = clickRegions.length - 1; i >= 0; i--) {
      const r = clickRegions[i];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        return r;
      }
    }
    return null;
  }

  function drawPanelCard(ctx, x, y, w, h, radius = 12, opaque = false) {
    ctx.fillStyle = opaque ? 'rgba(20, 28, 22, 0.28)' : 'rgba(28, 36, 28, 0.2)';
    roundRectPath(ctx, x + 2, y + 4, w, h, radius);
    ctx.fill();

    ctx.fillStyle = opaque ? '#fbf5e6' : PALETTE.hudCream;
    ctx.strokeStyle = PALETTE.hudBorder;
    ctx.lineWidth = 2;
    roundRectPath(ctx, x, y, w, h, radius);
    ctx.fill();
    ctx.stroke();
  }

  function drawTopLeftStatus(ctx, world) {
    const x = 16;
    const y = 12;
    const w = 478;
    const h = 76;
    drawPanelCard(ctx, x, y, w, h, 12);

    // Solbloom emblem & Florins
    ctx.fillStyle = PALETTE.emerald;
    ctx.font = 'bold 19px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('SOLBLOOM', x + 14, y + 23);

    // Florins pill (generous clearance from SOLBLOOM & generous internal padding)
    ctx.fillStyle = '#fdf1cb';
    ctx.strokeStyle = '#c8922c';
    ctx.lineWidth = 1.5;
    roundRectPath(ctx, x + 142, y + 10, 118, 26, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#734a08';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${world.market.state.florins}g Florins`, x + 201, y + 23.5);

    // Commission tracker pill
    const comm = world.market.state.commission;
    const commCrop = CROP_BY_ID[comm.cropId];
    ctx.fillStyle = '#eaf3e4';
    ctx.strokeStyle = '#65915b';
    roundRectPath(ctx, x + 266, y + 10, 198, 26, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#254a29';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      `Order: ${comm.delivered}/${comm.required} ${commCrop.shortName} (+${comm.reward}g)`,
      x + 276,
      y + 23.5,
    );

    // Watering Can Gauge + Active Tool
    const g = world.gardener.state;
    drawBrassWateringCan(ctx, x + 32, y + 56, 0.72, 0.08, false);

    ctx.fillStyle = PALETTE.inkDark;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Water ${g.water}/${g.maxWater}`, x + 58, y + 55);

    const barX = x + 148;
    const barY = y + 48;
    const barW = 148;
    const barH = 14;
    ctx.fillStyle = '#d7cdb5';
    roundRectPath(ctx, barX, barY, barW, barH, 7);
    ctx.fill();
    const fillW = Math.max(0, (g.water / g.maxWater) * barW);
    if (fillW > 0) {
      ctx.fillStyle = g.water > 4 ? PALETTE.skyWater : '#d96b43';
      roundRectPath(ctx, barX, barY, fillW, barH, 7);
      ctx.fill();
    }
    ctx.strokeStyle = '#7b6a48';
    ctx.lineWidth = 1.2;
    roundRectPath(ctx, barX, barY, barW, barH, 7);
    ctx.stroke();

    // Tool switcher quick pills ([1] Can, [E] Shears)
    const canActive = g.activeTool === 'watering_can';
    const shearsActive = g.activeTool === 'shears';
    ctx.fillStyle = canActive ? PALETTE.emerald : '#e9dfc7';
    ctx.strokeStyle = canActive ? '#1b472c' : '#a79573';
    roundRectPath(ctx, x + 308, y + 42, 70, 25, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = canActive ? '#ffffff' : PALETTE.inkDark;
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('[1] Can', x + 343, y + 54.5);
    registerRegion('tool_can', x + 308, y + 42, 70, 25);

    ctx.fillStyle = shearsActive ? PALETTE.emerald : '#e9dfc7';
    ctx.strokeStyle = shearsActive ? '#1b472c' : '#a79573';
    roundRectPath(ctx, x + 384, y + 42, 74, 25, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = shearsActive ? '#ffffff' : PALETTE.inkDark;
    ctx.fillText('[E] Snip', x + 421, y + 54.5);
    registerRegion('tool_shears', x + 384, y + 42, 74, 25);
  }

  function drawTopRightCalendar(ctx, world) {
    const x = 656;
    const y = 12;
    const w = 528;
    const h = 76;
    drawPanelCard(ctx, x, y, w, h, 12);

    const cal = world.calendar;
    const season = cal.getSeason();
    const weather = cal.getWeather();
    const tomorrow = cal.getTomorrowWeather();

    // Season badge
    ctx.fillStyle = season.badgeBg;
    ctx.strokeStyle = season.badgeBorder;
    ctx.lineWidth = 1.6;
    roundRectPath(ctx, x + 12, y + 10, 178, 28, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.inkDark;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${season.name.toUpperCase()} • DAY ${cal.state.day}/${DAYS_PER_SEASON}`, x + 20, y + 24);

    // Weather & Forecast (clean concise label that never overflows)
    ctx.fillStyle = '#f2ead4';
    ctx.strokeStyle = '#b49e72';
    roundRectPath(ctx, x + 196, y + 10, 202, 28, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.inkDark;
    ctx.font = 'bold 12px Georgia, serif';
    const dayTag = cal.isMarketDay() ? 'Market Day' : weather.label;
    ctx.fillText(`${dayTag} • Next: ${tomorrow.shortLabel}`, x + 205, y + 24);

    // End Day button
    const btnX = x + 406;
    const btnY = y + 10;
    const btnW = 110;
    const btnH = 56;
    const btnGrad = ctx.createLinearGradient(btnX, btnY, btnX, btnY + btnH);
    btnGrad.addColorStop(0, '#469262');
    btnGrad.addColorStop(1, '#2b6641');
    ctx.fillStyle = btnGrad;
    ctx.strokeStyle = '#1b442b';
    ctx.lineWidth = 1.8;
    roundRectPath(ctx, btnX, btnY, btnW, btnH, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('End Day', btnX + btnW * 0.5, btnY + 21);
    ctx.font = '11px Georgia, serif';
    ctx.fillStyle = '#d8f3dc';
    ctx.fillText('[Space]', btnX + btnW * 0.5, btnY + 40);
    registerRegion('end_day', btnX, btnY, btnW, btnH);

    // 12-day Season Calendar strip
    const cellW = 30.2;
    const cellH = 22;
    const startX = x + 12;
    const cellY = y + 45;
    for (let d = 1; d <= DAYS_PER_SEASON; d++) {
      const cx = startX + (d - 1) * (cellW + 2.2);
      const isToday = d === cal.state.day;
      const isPast = d < cal.state.day;
      const isMarket = season.marketDays.includes(d);
      ctx.fillStyle = isToday
        ? '#f6c744'
        : isPast
          ? '#ded4bd'
          : isMarket
            ? '#fae2b8'
            : '#f8f2e2';
      ctx.strokeStyle = isToday ? '#8c5308' : isMarket ? '#c98827' : '#b8a888';
      ctx.lineWidth = isToday ? 2 : 1;
      roundRectPath(ctx, cx, cellY, cellW, cellH, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isPast ? '#7d7564' : PALETTE.inkDark;
      ctx.font = isToday ? 'bold 12px Georgia, serif' : '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${d}`, cx + cellW * 0.5, cellY + 11.5);
    }
  }

  function drawBottomInventory(ctx, world) {
    const y = 626;
    const h = 112;

    // Left: SEEDS INVENTORY (7 packets)
    const seedsX = 16;
    const seedsW = 682;
    drawPanelCard(ctx, seedsX, y, seedsW, h, 12);

    ctx.fillStyle = PALETTE.emerald;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('SEEDS  (Click to Sow / Buy)', seedsX + 14, y + 16);

    const g = world.gardener.state;
    const slotW = 88;
    const slotH = 74;
    const slotY = y + 29;
    CROPS.forEach((crop, idx) => {
      const sx = seedsX + 12 + idx * (slotW + 6);
      const selected = g.activeTool === 'seed' && g.selectedSeedId === crop.id;
      const count = world.market.getSeedCount(crop.id);
      const inSeason = crop.seasons.includes(world.calendar.getSeason().id);

      ctx.fillStyle = selected ? '#fff3cb' : inSeason ? '#f8f3e3' : '#e6decb';
      ctx.strokeStyle = selected ? '#c98218' : inSeason ? '#9c865b' : '#b2a690';
      ctx.lineWidth = selected ? 2.5 : 1.3;
      roundRectPath(ctx, sx, slotY, slotW, slotH, 8);
      ctx.fill();
      ctx.stroke();

      // Hotkey pill
      ctx.fillStyle = selected ? '#c98218' : '#70634e';
      ctx.font = 'bold 10px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(`[${crop.hotkey}]`, sx + 5, slotY + 11);

      // Cost badge
      ctx.textAlign = 'right';
      ctx.fillStyle = '#734a08';
      ctx.fillText(`${crop.seedCost}g`, sx + slotW - 5, slotY + 11);

      // Crop illustration
      drawCropIllustration(ctx, crop.id, sx + slotW * 0.5, slotY + 34, 0.72, 3, world.time);

      // Short name & Stock count
      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.inkDark;
      ctx.font = 'bold 11px Georgia, serif';
      ctx.fillText(crop.shortName, sx + 5, slotY + 62);

      ctx.fillStyle = count > 0 ? '#2b6a41' : '#a84737';
      ctx.textAlign = 'right';
      ctx.fillText(`×${count}`, sx + slotW - 5, slotY + 62);

      registerRegion('seed_slot', sx, slotY, slotW, slotH, crop.id);
    });

    // Right: HARVEST BASKET INVENTORY
    const harvX = 710;
    const harvW = 474;
    drawPanelCard(ctx, harvX, y, harvW, h, 12);

    ctx.fillStyle = '#8b451c';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('HARVEST BASKET', harvX + 14, y + 16);

    // Sell All + Almanac buttons inside header
    const isMarket = world.calendar.isMarketDay();
    let pendingValue = 0;
    for (const c of CROPS) {
      const cnt = world.market.state.harvest[c.id]?.count || 0;
      if (cnt > 0) pendingValue += cnt * world.market.getSellUnitPrice(c.id, isMarket);
    }

    const sellX = harvX + 206;
    const sellY = y + 6;
    const sellW = 136;
    const sellH = 22;
    ctx.fillStyle = pendingValue > 0 ? '#d88b26' : '#d8ceb7';
    ctx.strokeStyle = pendingValue > 0 ? '#874c08' : '#a6987c';
    ctx.lineWidth = 1.3;
    roundRectPath(ctx, sellX, sellY, sellW, sellH, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pendingValue > 0 ? '#ffffff' : '#6c6454';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(pendingValue > 0 ? `Sell All (+${pendingValue}g)` : 'Basket Empty', sellX + sellW * 0.5, sellY + 11.5);
    registerRegion('sell_harvest', sellX, sellY, sellW, sellH);

    const almX = harvX + 350;
    const almW = 112;
    ctx.fillStyle = world.almanacOpen ? PALETTE.emerald : '#ebe1c8';
    ctx.strokeStyle = world.almanacOpen ? '#1c442b' : '#96825c';
    roundRectPath(ctx, almX, sellY, almW, sellH, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = world.almanacOpen ? '#ffffff' : PALETTE.inkDark;
    ctx.fillText('Almanac [Tab]', almX + almW * 0.5, sellY + 11.5);
    registerRegion('toggle_almanac', almX, sellY, almW, sellH);

    // Harvest produce slots
    const hSlotW = 60;
    const hSlotH = 74;
    const hSlotY = y + 29;
    CROPS.forEach((crop, idx) => {
      const hx = harvX + 12 + idx * (hSlotW + 5);
      const slot = world.market.state.harvest[crop.id] || { count: 0, bestStars: 1 };
      const hasItems = slot.count > 0;

      ctx.fillStyle = hasItems ? '#fff6dd' : '#ece3ce';
      ctx.strokeStyle = hasItems ? '#c4832b' : '#bfb297';
      ctx.lineWidth = hasItems ? 1.8 : 1.1;
      roundRectPath(ctx, hx, hSlotY, hSlotW, hSlotH, 8);
      ctx.fill();
      ctx.stroke();

      ctx.globalAlpha = hasItems ? 1 : 0.35;
      drawCropIllustration(ctx, crop.id, hx + hSlotW * 0.5, hSlotY + 28, 0.68, 3, world.time);
      ctx.globalAlpha = 1;

      if (hasItems) {
        ctx.fillStyle = '#d4891c';
        ctx.font = 'bold 10px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('★'.repeat(slot.bestStars), hx + hSlotW * 0.5, hSlotY + 49);
      }

      ctx.fillStyle = hasItems ? PALETTE.inkDark : '#7c7464';
      ctx.font = 'bold 12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(`×${slot.count}`, hx + hSlotW * 0.5, hSlotY + 63);
    });
  }

  function drawAlmanacDrawer(ctx, world) {
    if (!world.almanacOpen) return;

    const x = 878;
    const y = 98;
    const w = 306;
    const h = 516;
    // Soft multi-layered shadow & completely opaque parchment card
    ctx.fillStyle = 'rgba(18, 26, 20, 0.24)';
    roundRectPath(ctx, x + 4, y + 6, w, h, 14);
    ctx.fill();
    drawPanelCard(ctx, x, y, w, h, 14, true);

    ctx.fillStyle = PALETTE.emerald;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Botanical Almanac & Upgrades', x + 16, y + 22);

    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = '11px Georgia, serif';
    ctx.fillText('Plant in-season & pair companions for +quality', x + 16, y + 40);

    // 7 Crops season guide
    let cy = y + 58;
    for (const crop of CROPS) {
      ctx.fillStyle = '#f9f3e2';
      ctx.strokeStyle = '#cab78f';
      ctx.lineWidth = 1;
      roundRectPath(ctx, x + 12, cy, w - 24, 42, 7);
      ctx.fill();
      ctx.stroke();

      drawCropIllustration(ctx, crop.id, x + 32, cy + 22, 0.52, 3, world.time);

      ctx.fillStyle = PALETTE.inkDark;
      ctx.font = 'bold 12px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${crop.name} (${crop.growthDays}d)`, x + 54, cy + 14);

      const partners = crop.companionWith.map((id) => CROP_BY_ID[id].shortName).join(', ');
      ctx.fillStyle = PALETTE.inkMuted;
      ctx.font = '10.5px Georgia, serif';
      ctx.fillText(`Pairs: ${partners} • Sells ${crop.sellPrice}g`, x + 54, cy + 30);

      // Season dots
      let sx = x + w - 70;
      for (const s of SEASONS) {
        const ok = crop.seasons.includes(s.id);
        ctx.fillStyle = ok ? s.accent : '#dfd6c2';
        ctx.beginPath();
        ctx.arc(sx, cy + 14, 5, 0, Math.PI * 2);
        ctx.fill();
        sx += 14;
      }

      cy += 46;
    }

    // Conservatory Upgrades
    ctx.fillStyle = '#734a08';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('Conservatory Upgrades', x + 16, cy + 12);
    cy += 24;

    for (const upg of UPGRADES) {
      const owned = world.market.state.upgrades[upg.id];
      const affordable = world.market.state.florins >= upg.cost;
      ctx.fillStyle = owned ? '#e3f1df' : '#f7efda';
      ctx.strokeStyle = owned ? '#5c945c' : affordable ? '#c98827' : '#c0b39a';
      roundRectPath(ctx, x + 12, cy, w - 24, 34, 7);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = PALETTE.inkDark;
      ctx.font = 'bold 11.5px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(upg.name, x + 20, cy + 12);

      ctx.fillStyle = PALETTE.inkMuted;
      ctx.font = '10px Georgia, serif';
      ctx.fillText(upg.desc, x + 20, cy + 25);

      ctx.textAlign = 'right';
      ctx.fillStyle = owned ? '#2b6a41' : '#8c5308';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.fillText(owned ? 'Owned' : `${upg.cost}g`, x + w - 20, cy + 16);

      if (!owned) {
        registerRegion('buy_upgrade', x + 12, cy, w - 24, 34, upg.id);
      }
      cy += 38;
    }
  }

  function drawPlotInspector(ctx, world) {
    const plotId =
      world.inspectedPlotId >= 0 ? world.inspectedPlotId : world.gardener.state.hoveredPlotId;
    if (plotId < 0) return;
    const plot = world.soil.getPlot(plotId);
    if (!plot || !plot.crop) return;

    const def = CROP_BY_ID[plot.crop.cropId];
    const stageNum = plot.crop.stage + 1;
    const stageLabel = def.stageLabels[plot.crop.stage] || 'Growing';
    const moist = Math.round(plot.moisture);
    const compText = plot.companionMatches > 0 ? 'Companion +25%' : 'Solo Plot';

    const x = 238;
    const y = 104;
    const w = 316;
    const h = 44;
    drawPanelCard(ctx, x, y, w, h, 10, true);

    drawCropIllustration(ctx, def.id, x + 22, y + 24, 0.56, plot.crop.stage, world.time);

    ctx.fillStyle = PALETTE.inkDark;
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${def.name} • Stage ${stageNum}/4 (${stageLabel})`, x + 44, y + 14.5);

    ctx.fillStyle = moist >= 40 ? '#2b6a41' : '#a84737';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.fillText(`Moist ${moist}%`, x + 44, y + 31);

    ctx.fillStyle = plot.companionMatches > 0 ? '#2b6a41' : PALETTE.inkMuted;
    ctx.fillText(`• ${compText}`, x + 114, y + 31);
  }

  function renderHud(ctx, world) {
    clickRegions.length = 0;
    drawTopLeftStatus(ctx, world);
    drawTopRightCalendar(ctx, world);
    drawPlotInspector(ctx, world);
    drawBottomInventory(ctx, world);
    drawAlmanacDrawer(ctx, world);
  }

  return {
    renderHud,
    hitTest,
  };
}
