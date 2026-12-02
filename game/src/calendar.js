/**
 * Four-season 12-day calendar state, deterministic multi-day weather forecast,
 * Market Days, Solstice Bloom events, and clean End-of-Day transitions.
 */

import { DAYS_PER_SEASON, SEASONS, WEATHER_TYPES } from './config.js';

function rollWeather(seasonId, rng) {
  if (seasonId === 'spring') {
    return rng.weightedPick([
      { value: 'sunlit', weight: 38 },
      { value: 'dew', weight: 32 },
      { value: 'rain', weight: 20 },
      { value: 'breeze', weight: 10 },
    ]);
  }
  if (seasonId === 'summer') {
    return rng.weightedPick([
      { value: 'sunlit', weight: 50 },
      { value: 'breeze', weight: 22 },
      { value: 'dew', weight: 18 },
      { value: 'rain', weight: 10 },
    ]);
  }
  if (seasonId === 'autumn') {
    return rng.weightedPick([
      { value: 'breeze', weight: 32 },
      { value: 'sunlit', weight: 26 },
      { value: 'rain', weight: 24 },
      { value: 'dew', weight: 18 },
    ]);
  }
  return rng.weightedPick([
    { value: 'dew', weight: 34 },
    { value: 'rain', weight: 28 },
    { value: 'sunlit', weight: 24 },
    { value: 'breeze', weight: 14 },
  ]);
}

export function createCalendar(rng) {
  const calendar = {
    seasonIndex: 0,
    day: 1,
    year: 1,
    totalDays: 1,
    weatherId: 'sunlit',
    forecastIds: ['dew', 'sunlit', 'rain'],
    dawnFlash: 0,
  };

  function seedForecast() {
    const curSeason = SEASONS[calendar.seasonIndex];
    calendar.weatherId = rollWeather(curSeason.id, rng);
    calendar.forecastIds = [
      rollWeather(curSeason.id, rng),
      rollWeather(curSeason.id, rng),
      rollWeather(curSeason.id, rng),
    ];
  }

  seedForecast();

  function getSeason() {
    return SEASONS[calendar.seasonIndex];
  }

  function getWeather() {
    return WEATHER_TYPES[calendar.weatherId];
  }

  function getTomorrowWeather() {
    return WEATHER_TYPES[calendar.forecastIds[0]];
  }

  function isMarketDay(day = calendar.day) {
    return getSeason().marketDays.includes(day);
  }

  function isSolsticeDay(day = calendar.day) {
    return getSeason().solsticeDay === day;
  }

  function getEventLabel(day = calendar.day) {
    if (isMarketDay(day)) return 'Market Day (+35% Value)';
    if (isSolsticeDay(day)) return 'Solstice Bloom (+Pollinators)';
    return getWeather().label;
  }

  function advanceDay() {
    calendar.day += 1;
    calendar.totalDays += 1;
    if (calendar.day > DAYS_PER_SEASON) {
      calendar.day = 1;
      calendar.seasonIndex = (calendar.seasonIndex + 1) % SEASONS.length;
      if (calendar.seasonIndex === 0) calendar.year += 1;
    }
    const nextWeather = calendar.forecastIds.shift();
    calendar.weatherId = nextWeather || rollWeather(getSeason().id, rng);
    calendar.forecastIds.push(rollWeather(getSeason().id, rng));
    calendar.dawnFlash = 1;
    return {
      season: getSeason(),
      day: calendar.day,
      weather: getWeather(),
      isMarketDay: isMarketDay(),
      isSolsticeDay: isSolsticeDay(),
    };
  }

  function setExactDate(seasonId, day, weatherId, tomorrowId) {
    const idx = SEASONS.findIndex((s) => s.id === seasonId);
    calendar.seasonIndex = idx >= 0 ? idx : 0;
    calendar.day = Math.max(1, Math.min(DAYS_PER_SEASON, day));
    calendar.totalDays = calendar.seasonIndex * DAYS_PER_SEASON + calendar.day;
    if (weatherId && WEATHER_TYPES[weatherId]) calendar.weatherId = weatherId;
    if (tomorrowId && WEATHER_TYPES[tomorrowId]) {
      calendar.forecastIds[0] = tomorrowId;
    }
  }

  return {
    state: calendar,
    getSeason,
    getWeather,
    getTomorrowWeather,
    isMarketDay,
    isSolsticeDay,
    getEventLabel,
    advanceDay,
    setExactDate,
  };
}
