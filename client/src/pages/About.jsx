import { useEffect } from 'react';

const ROUTES = [
  ['POST', '/api/auth/register', 'Create a customer account'],
  ['POST', '/api/auth/login', 'Log in (sets an httpOnly cookie)'],
  ['POST', '/api/auth/logout', 'Log out (clears the cookie)'],
  ['GET', '/api/auth/me', 'Who is logged in'],
  ['GET', '/api/menu', 'List menu items (filter with ?category=)'],
  ['GET', '/api/menu/:id', 'One menu item'],
  ['POST', '/api/menu', 'Create a menu item (admin)'],
  ['PUT', '/api/menu/:id', 'Update a menu item (admin)'],
  ['DELETE', '/api/menu/:id', 'Delete a menu item (admin)'],
  ['GET', '/api/orders', 'Your orders (admins see all)'],
  ['POST', '/api/orders', 'Place an order from the cart'],
  ['PUT', '/api/orders/:id', 'Edit notes, or change status (admin)'],
  ['DELETE', '/api/orders/:id', 'Cancel a pending order'],
  ['GET', '/api/weather', 'Live weather + drink pick (Open-Meteo)'],
];

export default function About() {
  useEffect(() => { document.title = 'About this project · Drip Co.'; }, []);

  return (
    <div className="container narrow-wide">
      <h1>About this project</h1>
      <p className="lead">
        Drip Co. is my final project: a full-stack ordering site for a neighborhood coffee shop.
        Customers browse the menu, build a cart and place pickup orders; staff manage the menu and move orders
        through the bar.
      </p>

      <section aria-labelledby="stack-h">
        <h2 id="stack-h">How it's built</h2>
        <ul className="stack-list">
          <li><strong>Frontend:</strong> React 18 + React Router (client-side rendering), built with Vite</li>
          <li><strong>Backend:</strong> Node.js + Express, organized into routes, controllers and models</li>
          <li><strong>Database:</strong> PostgreSQL — users, menu_items, orders and order_items tables</li>
          <li><strong>Auth:</strong> bcrypt-hashed passwords, JWT stored in an httpOnly cookie, customer and admin roles</li>
          <li><strong>External API:</strong> Open-Meteo live weather drives the "drink of the day"</li>
          <li><strong>Hosting:</strong> Render web service + Render PostgreSQL</li>
        </ul>
      </section>

      <section aria-labelledby="api-h">
        <h2 id="api-h">API routes</h2>
        <div className="table-wrap" role="region" aria-label="API routes" tabIndex={0}>
          <table className="api-table">
            <thead><tr><th scope="col">Method</th><th scope="col">Path</th><th scope="col">Purpose</th></tr></thead>
            <tbody>
              {ROUTES.map(([m, p, d]) => (
                <tr key={m + p}>
                  <td><span className={`method method-${m.toLowerCase()}`}>{m}</span></td>
                  <td><code>{p}</code></td>
                  <td>{d}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="muted">Designed and built by Adrian Macarayan.</p>
    </div>
  );
}
