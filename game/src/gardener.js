/**
 * Gardener movement, plot/station targeting, tool selection, and animated
 * Brass Watering Can pouring mechanics.
 */

import { CONSERVATORY_BOUNDS } from './garden.js';

export function createGardener() {
  const state = {
    x: 535,
    y: 266,
    facing: 1, // 1 = right, -1 = left
    speed: 220,
    walkCycle: 0,
    moving: false,
    activeTool: 'watering_can', // 'watering_can' | 'seed' | 'shears' | 'compost'
    selectedSeedId: 'tulip',
    water: 16,
    maxWater: 20,
    humusCharges: 4,
    pourAnim: 0, // >0 while pouring water onto target plot
    pourTargetX: 500,
    pourTargetY: 250,
    snipAnim: 0,
    sowAnim: 0,
    targetPoint: null,
    pendingAction: null,
    hoveredPlotId: -1,
    hoveredStationId: null,
  };

  function setPosition(x, y, facing = 1) {
    state.x = x;
    state.y = y;
    state.facing = facing;
    state.targetPoint = null;
    state.pendingAction = null;
  }

  function startPour(targetX, targetY, duration = 0.85) {
    state.pourAnim = duration;
    state.pourTargetX = targetX;
    state.pourTargetY = targetY;
    if (Math.abs(targetX - state.x) > 4) {
      state.facing = targetX >= state.x ? 1 : -1;
    }
  }

  function update(dt, keys, garden) {
    if (state.pourAnim > 0) state.pourAnim = Math.max(0, state.pourAnim - dt);
    if (state.snipAnim > 0) state.snipAnim = Math.max(0, state.snipAnim - dt);
    if (state.sowAnim > 0) state.sowAnim = Math.max(0, state.sowAnim - dt);

    let dx = 0;
    let dy = 0;
    if (keys.has('ArrowLeft') || keys.has('KeyA')) dx -= 1;
    if (keys.has('ArrowRight') || keys.has('KeyD')) dx += 1;
    if (keys.has('ArrowUp') || keys.has('KeyW')) dy -= 1;
    if (keys.has('ArrowDown') || keys.has('KeyS')) dy += 1;

    if (dx !== 0 || dy !== 0) {
      state.targetPoint = null;
      state.pendingAction = null;
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
    } else if (state.targetPoint) {
      const tx = state.targetPoint.x - state.x;
      const ty = state.targetPoint.y - state.y;
      const dist = Math.hypot(tx, ty);
      if (dist <= 8) {
        state.targetPoint = null;
        if (state.pendingAction) {
          const fn = state.pendingAction;
          state.pendingAction = null;
          fn();
        }
      } else {
        dx = tx / dist;
        dy = ty / dist;
      }
    }

    if (dx !== 0 || dy !== 0) {
      state.moving = true;
      state.walkCycle += dt * 9;
      if (Math.abs(dx) > 0.08) state.facing = dx > 0 ? 1 : -1;

      const nx = Math.max(CONSERVATORY_BOUNDS.left, Math.min(CONSERVATORY_BOUNDS.right, state.x + dx * state.speed * dt));
      const ny = Math.max(CONSERVATORY_BOUNDS.top, Math.min(CONSERVATORY_BOUNDS.bottom, state.y + dy * state.speed * dt));

      if (!garden.isBlocked(nx, state.y)) state.x = nx;
      if (!garden.isBlocked(state.x, ny)) state.y = ny;
    } else {
      state.moving = false;
    }
  }

  function refillCan() {
    state.water = state.maxWater;
  }

  return {
    state,
    setPosition,
    startPour,
    update,
    refillCan,
  };
}
