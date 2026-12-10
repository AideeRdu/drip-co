-- Drip Co. database schema
-- Safe to run on every start: every statement is idempotent.

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(80)  NOT NULL,
  email         VARCHAR(120) NOT NULL UNIQUE,
  password_hash TEXT         NOT NULL,
  role          VARCHAR(20)  NOT NULL DEFAULT 'customer'
                CHECK (role IN ('customer', 'admin')),
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS menu_items (
  id           SERIAL PRIMARY KEY,
  name         VARCHAR(80)   NOT NULL,
  description  TEXT          NOT NULL DEFAULT '',
  category     VARCHAR(20)   NOT NULL
               CHECK (category IN ('coffee', 'espresso', 'cold', 'tea', 'bakery', 'beans')),
  price        NUMERIC(6, 2) NOT NULL CHECK (price >= 0),
  image_url    TEXT          NOT NULL DEFAULT '/images/cup-hot.svg',
  is_available BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id          SERIAL PRIMARY KEY,
  user_id     INTEGER       NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status      VARCHAR(20)   NOT NULL DEFAULT 'pending'
              CHECK (status IN ('pending', 'preparing', 'ready', 'completed', 'cancelled')),
  notes       TEXT          NOT NULL DEFAULT '',
  total       NUMERIC(8, 2) NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- name and unit_price are copied at order time so an order's history
-- survives later price changes or deletion of the menu item.
CREATE TABLE IF NOT EXISTS order_items (
  id            SERIAL PRIMARY KEY,
  order_id      INTEGER       NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  menu_item_id  INTEGER       REFERENCES menu_items(id) ON DELETE SET NULL,
  name          VARCHAR(80)   NOT NULL,
  unit_price    NUMERIC(6, 2) NOT NULL,
  quantity      INTEGER       NOT NULL CHECK (quantity BETWEEN 1 AND 20)
);

CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
