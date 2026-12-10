import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, CATEGORY_LABELS } from '../api/client';
import MenuCard from '../components/MenuCard';

export default function Menu() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || '';
  const [state, setState] = useState({ loading: true, items: [] });

  useEffect(() => {
    document.title = 'Menu · Drip Co.';
    setState((s) => ({ ...s, loading: true }));
    api.get(`/menu${category ? `?category=${category}` : ''}`)
      .then((items) => setState({ loading: false, items }))
      .catch((err) => setState({ loading: false, items: [], error: err.message }));
  }, [category]);

  // Group items by category for display.
  const groups = state.items.reduce((acc, item) => {
    (acc[item.category] ||= []).push(item);
    return acc;
  }, {});

  return (
    <div className="container">
      <h1>Menu</h1>

      <div className="filters" role="group" aria-label="Filter by category">
        <button className={`chip ${!category ? 'active' : ''}`} aria-pressed={!category} onClick={() => setParams({})}>
          All
        </button>
        {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
          <button
            key={key}
            className={`chip ${category === key ? 'active' : ''}`}
            aria-pressed={category === key}
            onClick={() => setParams({ category: key })}
          >
            {label}
          </button>
        ))}
      </div>

      {state.loading && <p className="muted" role="status">Loading menu…</p>}
      {state.error && <p className="alert" role="alert">{state.error}</p>}
      {!state.loading && !state.error && state.items.length === 0 && <p>Nothing here yet.</p>}

      {Object.entries(groups).map(([cat, items]) => (
        <section key={cat} aria-labelledby={`cat-${cat}`} className="menu-section">
          <h2 id={`cat-${cat}`}>{CATEGORY_LABELS[cat] || cat}</h2>
          <div className="menu-grid">
            {items.map((item) => <MenuCard key={item.id} item={item} />)}
          </div>
        </section>
      ))}
    </div>
  );
}
