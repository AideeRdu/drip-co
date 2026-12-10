import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import MenuCard from '../components/MenuCard';
import WeatherCard from '../components/WeatherCard';

const FEATURED = ['Honey Lavender Cappuccino', 'Cold Brew', 'Butter Croissant', 'Signature Coffee Beans (12 oz)'];

export default function Home() {
  const [menu, setMenu] = useState([]);

  useEffect(() => {
    document.title = 'Drip Co. Coffee';
    api.get('/menu').then(setMenu).catch(() => setMenu([]));
  }, []);

  const featured = FEATURED.map((n) => menu.find((m) => m.name === n)).filter(Boolean);
  const showcase = featured.length ? featured : menu.slice(0, 4);

  return (
    <>
      <section className="hero" aria-labelledby="hero-h">
        <div className="hero-text">
          <p className="eyebrow">Small-batch coffee · Greensboro, NC</p>
          <h1 id="hero-h">Good coffee,<br />poured slowly.</h1>
          <p className="lead">
            Drip Co. roasts in small batches and pulls every shot to order.
            Skip the line: build your order online and pick it up on your way.
          </p>
          <div className="hero-actions">
            <Link to="/menu" className="btn btn-gold">Order ahead</Link>
            <Link to="/about" className="btn btn-ghost">About the project</Link>
          </div>
        </div>
        <WeatherCard menu={menu} />
      </section>

      <section className="intro" aria-labelledby="why-h">
        <h2 id="why-h">Why Us?</h2>
        <p>
          Drip Co. started as a supplier of high-quality beans for coffee shops and home brewers.
          Now we pour them ourselves while still supporting the local and international roasters we buy from.
        </p>
      </section>

      <section className="container" aria-labelledby="fav-h">
        <div className="section-head">
          <h2 id="fav-h">House favorites</h2>
          <Link to="/menu">View full menu →</Link>
        </div>
        {showcase.length === 0 ? (
          <p className="muted" role="status">Loading the menu…</p>
        ) : (
          <div className="menu-grid">
            {showcase.map((item) => <MenuCard key={item.id} item={item} />)}
          </div>
        )}
      </section>
    </>
  );
}
