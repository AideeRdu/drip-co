import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';

// Shows live weather (Open-Meteo via our /api/weather route) and a drink pick.
export default function WeatherCard({ menu = [] }) {
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    api.get('/weather')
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
