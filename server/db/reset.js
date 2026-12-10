// Drops every table and re-creates/seeds them. Usage: npm run db:reset
require('dotenv').config();
const pool = require('./pool');
const initDb = require('./init');

(async () => {
  await pool.query('DROP TABLE IF EXISTS order_items, orders, menu_items, users CASCADE');
  await initDb();
  console.log('Database reset and seeded.');
  await pool.end();
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
