# Reflection — Drip Co.

> Draft — rewrite these in your own words and swap in your real experiences before submitting.

## Design choices

**Starting from my earlier template.** I rebuilt my previous Drip Co. static site in React instead of starting over.
I kept its identity: the black background, the gold logo, the gold-to-brown gradient bands, and the same header
icons. The repeated header and footer markup from every HTML page became `Header` and `Footer` components. The
hard-coded "Signature Coffee" product page became one `ItemDetail` page that loads any item from the database.

**One deployable app.** Express serves both the API and the built React files. That means one Render service, one
URL, and no CORS setup. It also lets the login cookie be `httpOnly` and `sameSite`, so page scripts can't read the
token.

**Routes → controllers → models.** Routes only wire URLs to handlers and attach auth guards. Controllers validate
input and apply business rules, such as "customers can only cancel pending orders." Models are the only files that
contain SQL. Every error is thrown as an `HttpError`, and one error handler turns it into a JSON response with the
right status code.

**Trust the server, not the browser.** The cart lives in `localStorage`. At checkout, the server ignores any prices
the browser sends and looks them up in the database. Order lines store a copy of the item's name and price, so old
orders stay correct after a menu item changes or is deleted.

**An external API that fits the shop.** The Open-Meteo weather API needs no key. I used it to recommend a drink based on
today's weather instead of only displaying the temperature. The server caches the result for 10 minutes and
returns a clear 502 if the service is down.

**Accessibility.** Semantic landmarks, a skip link, labels on every input, error messages linked with
`aria-describedby`, toast messages announced with `aria-live`, keyboard focus moved to the new page on navigation,
gold-on-black colors with strong contrast, and a mobile menu.

## Challenges

- *Connecting React and Express during development.* Vite runs on port 5173 and Express on 5000. I used Vite's proxy so
  `/api` calls work the same way in development and production.
- *Postgres numbers.* `pg` returns `NUMERIC` columns as strings, so prices came back as `"4.75"`. I convert them in the
  model layer.
- *Keeping orders consistent.* An order and its line items have to be saved together, so `orderModel.create` uses a
  transaction (`BEGIN` / `COMMIT` / `ROLLBACK`).
- *Choosing status codes.* For example, a customer requesting someone else's order gets 404, not 403, so they can't
  learn which order ids exist.
- *(Add your own: deploying to Render, environment variables, a bug that took a while…)*

## What I learned

- How a REST API is organized in layers, and why that makes it easier to change.
- How cookie-based JWT authentication works and why passwords are hashed with bcrypt.
- How to model relationships in SQL with foreign keys (`ON DELETE CASCADE` vs `SET NULL`).
- How to use React context for shared state such as the logged-in user, the cart, and notifications.

## Future improvements

- Online payments (Stripe) instead of paying at pickup
- Real-time order status updates (WebSockets) so customers see "ready" without refreshing
- Image uploads for menu items instead of image URLs
- Drink customizations (size, milk, extra shot) and a loyalty-points system
- Automated tests for the API routes
