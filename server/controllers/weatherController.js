// External API: Open-Meteo (https://open-meteo.com) — free, no API key.
// The server calls it (not the browser) so we can cache results and
// add our own "drink of the day" recommendation on top.
const { HttpError } = require('../utils/HttpError');

const LAT = process.env.SHOP_LAT || '36.0726';   // Greensboro, NC
const LON = process.env.SHOP_LON || '-79.7920';
const CITY = process.env.SHOP_CITY || 'Greensboro, NC';
const CACHE_MS = 10 * 60 * 1000;

// WMO weather codes → plain words. https://open-meteo.com/en/docs
const WMO = {
  0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Freezing fog', 51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle',
  56: 'Freezing drizzle', 57: 'Freezing drizzle', 61: 'Light rain', 63: 'Rain', 65: 'Heavy rain',
  66: 'Freezing rain', 67: 'Freezing rain', 71: 'Light snow', 73: 'Snow', 75: 'Heavy snow',
  77: 'Snow grains', 80: 'Rain showers', 81: 'Rain showers', 82: 'Violent rain showers',
  85: 'Snow showers', 86: 'Snow showers', 95: 'Thunderstorm', 96: 'Thunderstorm with hail', 99: 'Thunderstorm with hail',
};

function recommend(tempF, code) {
  const wet = code >= 51;
  if (tempF >= 75) return { style: 'cold', drink: 'Cold Brew', reason: `It's ${Math.round(tempF)}°F — time for something iced.` };
  if (tempF >= 60 && !wet) return { style: 'cold', drink: 'Iced Brown Sugar Oat Latte', reason: 'Mild and dry out — an iced latte hits the spot.' };
  if (tempF < 40) return { style: 'hot', drink: 'Honey Lavender Cappuccino', reason: `Only ${Math.round(tempF)}°F — warm up with something cozy.` };
  if (wet) return { style: 'hot', drink: 'Chai Latte', reason: 'Gray and wet outside — a spiced chai is the move.' };
  return { style: 'hot', drink: 'Caffè Latte', reason: 'Sweater weather calls for a classic latte.' };
}

let cache = { at: 0, data: null };

// GET /api/weather
async function current(req, res) {
  if (cache.data && Date.now() - cache.at < CACHE_MS) return res.json({ ...cache.data, cached: true });

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}`
    + '&current=temperature_2m,apparent_temperature,weather_code,is_day'
    + '&temperature_unit=fahrenheit&timezone=auto';

  let body;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error(`Open-Meteo responded ${response.status}`);
    body = await response.json();
  } catch (err) {
    console.error('Weather API failed:', err.message);
    // Serve stale data if we have it; otherwise tell the client the upstream failed.
    if (cache.data) return res.json({ ...cache.data, cached: true, stale: true });
    throw new HttpError(502, 'Weather service is unavailable right now');
  }

  const c = body.current;
  const data = {
    city: CITY,
    temperatureF: c.temperature_2m,
    feelsLikeF: c.apparent_temperature,
    condition: WMO[c.weather_code] || 'Unknown',
    isDay: c.is_day === 1,
    observedAt: c.time,
    recommendation: recommend(c.temperature_2m, c.weather_code),
    source: 'Open-Meteo',
  };
  cache = { at: Date.now(), data };
  res.json({ ...data, cached: false });
}

module.exports = { current, recommend };
