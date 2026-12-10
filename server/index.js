require('dotenv').config();
const app = require('./app');
const initDb = require('./db/init');

const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  console.warn('WARNING: JWT_SECRET is not set. Set it in your hosting dashboard.');
}

initDb()
  .then(() => {
    app.listen(PORT, () => console.log(`Drip Co. server listening on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Failed to initialise the database:', err);
    process.exit(1);
  });
