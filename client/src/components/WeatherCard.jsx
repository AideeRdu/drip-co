import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';

// Same location and rules as the server (server/controllers/weatherController.js)
const LAT = 36.0726;
const LON = -79.792;
const CITY = 'Greensboro, NC';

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

// Fallback: ask Open-Meteo straight from the browser (it allows cross-origin requests).
async function fetchFromBrowser() {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}`
    + '&current=temperature_2m,weather_code&temperature_unit=fahrenheit&timezone=auto';
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Open-Meteo responded ${res.status}`);
  const { current: c } = await res.json();
  return {
    city: CITY,
    temperatureF: c.temperature_2m,
    condition: WMO[c.weather_code] || 'Unknown',
    recommendation: recommend(c.temperature_2m, c.weather_code),
  };
}

// Shows live weather and a drink pick. Tries our /api/weather route first,
// then falls back to calling Open-Meteo from the browser.
export default function WeatherCard({ menu = [] }) {
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    api.get('/weather')
      .catch((err) => {
        console.warn('Server weather failed, trying browser fetch:', err.message);
        return fetchFromBrowser();
      })
      .then((data) => setState({ data }))
      .catch((err) => setState({ error: err.message }));
  }, []);

  if (state.loading) {
    return <aside className="weather-card" aria-busy="true"><p className="muted">Checking the weather…</p></aside>;
  }
  if (state.error) {
    return (
      <aside className="weather-card" aria-label="Drink of the day">
        <p className="eyebrow">Drink of the day</p>
        <p>Weather is taking a coffee break. Try our <Link to="/menu">full menu</Link> instead.</p>
      </aside>
    );
  }

  const { data } = state;
  const pick = menu.find((m) => m.name === data.recommendation.drink);

  return (
    <aside className="weather-card" aria-label="Weather and drink of the day">
      <p className="eyebrow">Right now in {data.city}</p>
      <p className="temp">
        <span aria-hidden="true">{data.recommendation.style === 'cold' ? '🧊' : '☕'}</span>{' '}
        {Math.round(data.temperatureF)}°F <span className="muted">· {data.condition}</span>
      </p>
      <p>{data.recommendation.reason}</p>
      <p className="pick">
        Our pick: <strong>{data.recommendation.drink}</strong>
      </p>
      {pick && <Link className="btn btn-gold btn-sm" to={`/menu/${pick.id}`}>See {pick.name}</Link>}
      <p className="source">Live weather from Open-Meteo</p>
    </aside>
  );
}