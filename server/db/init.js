const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const pool = require('./pool');

const SEED_MENU = [
  ['Drip Co. House Blend', 'Our everyday medium roast with notes of cocoa, toasted almond and brown sugar.', 'coffee', 2.95, '/images/cup-hot.svg'],
  ['Pour-Over of the Day', 'A single-origin coffee brewed by hand, one cup at a time. Ask the barista what is on today.', 'coffee', 4.50, '/images/cup-hot.svg'],
  ['Caffè Latte', 'Double shot of espresso with steamed milk and a thin layer of microfoam.', 'espresso', 4.75, '/images/cup-hot.svg'],
  ['Honey Lavender Cappuccino', 'Espresso, local honey and a hint of lavender under a thick cap of foam.', 'espresso', 5.25, '/images/cup-hot.svg'],
  ['Cortado', 'Equal parts espresso and warm milk. Small, strong and smooth.', 'espresso', 3.75, '/images/cup-hot.svg'],
  ['Cold Brew', 'Steeped for 18 hours for a naturally sweet, low-acid iced coffee.', 'cold', 4.25, '/images/cup-iced.svg'],
  ['Iced Brown Sugar Oat Latte', 'Espresso shaken with brown sugar syrup and topped with oat milk.', 'cold', 5.50, '/images/cup-iced.svg'],
  ['Chai Latte', 'Spiced black tea concentrate with steamed milk and cinnamon.', 'tea', 4.50, '/images/cup-hot.svg'],
  ['Butter Croissant', 'Flaky, all-butter croissant baked fresh every morning.', 'bakery', 3.25, '/images/pastry.svg'],
  ['Blueberry Muffin', 'Moist muffin packed with blueberries and a crumb topping.', 'bakery', 3.00, '/images/pastry.svg'],
  ['Signature Coffee Beans (12 oz)', 'Take the house blend home. Whole bean, roasted locally this week.', 'beans', 10.99, '/images/coffee_1.png'],
];

async function initDb() {
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await pool.query(schema);

  // Seed the menu only when the table is empty.
  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM menu_items');
  if (rows[0].count === 0) {
    for (const [name, description, category, price, imageUrl] of SEED_MENU) {
      await pool.query(
        `INSERT INTO menu_items (name, description, category, price, image_url)
         VALUES ($1, $2, $3, $4, $5)`,
        [name, description, category, price, imageUrl]
      );
    }
    console.log(`Seeded ${SEED_MENU.length} menu items`);
  }

  // Make sure the admin and demo accounts exist (never overwrites a changed password).
  const accounts = [
    {
      name: 'Drip Co. Admin',
      email: (process.env.ADMIN_EMAIL || 'admin@dripco.com').toLowerCase(),
      password: process.env.ADMIN_PASSWORD || 'dripco-admin',
      role: 'admin',
    },
    { name: 'Demo Customer', email: 'demo@dripco.com', password: 'coffee123', role: 'customer' },
  ];
  for (const acct of accounts) {
    const hash = await bcrypt.hash(acct.password, 10);
    await pool.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO NOTHING`,
      [acct.name, acct.email, hash, acct.role]
    );
  }
}

module.exports = initDb;
