const pool = require('../db/pool');

const STATUSES = ['pending', 'preparing', 'ready', 'completed', 'cancelled'];

// Orders are returned with their line items and the customer's name.
const ORDER_SELECT = `
  SELECT o.id, o.user_id, u.name AS customer_name, o.status, o.notes,
         o.total::float AS total, o.created_at, o.updated_at,
         COALESCE(
           json_agg(json_build_object(
             'id', oi.id, 'menuItemId', oi.menu_item_id, 'name', oi.name,
             'unitPrice', oi.unit_price::float, 'quantity', oi.quantity
           ) ORDER BY oi.id) FILTER (WHERE oi.id IS NOT NULL),
           '[]'
         ) AS items
    FROM orders o
    JOIN users u ON u.id = o.user_id
    LEFT JOIN order_items oi ON oi.order_id = o.id`;

async function findAll({ userId } = {}) {
  const params = [];
  let where = '';
  if (userId) {
    params.push(userId);
    where = 'WHERE o.user_id = $1';
  }
  const { rows } = await pool.query(
    `${ORDER_SELECT} ${where} GROUP BY o.id, u.name ORDER BY o.created_at DESC`,
    params
  );
  return rows;
}

async function findById(id) {
  const { rows } = await pool.query(`${ORDER_SELECT} WHERE o.id = $1 GROUP BY o.id, u.name`, [id]);
  return rows[0] || null;
}

// Creates the order and its line items in a single transaction.
async function create({ userId, notes, lines }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const total = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
    const { rows } = await client.query(
      'INSERT INTO orders (user_id, notes, total) VALUES ($1, $2, $3) RETURNING id',
      [userId, notes ?? '', total.toFixed(2)]
    );
    const orderId = rows[0].id;
    for (const l of lines) {
      await client.query(
        `INSERT INTO order_items (order_id, menu_item_id, name, unit_price, quantity)
         VALUES ($1, $2, $3, $4, $5)`,
        [orderId, l.menuItemId, l.name, l.unitPrice, l.quantity]
      );
    }
    await client.query('COMMIT');
    return findById(orderId);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function update(id, { status, notes }) {
  const { rowCount } = await pool.query(
    `UPDATE orders
        SET status = COALESCE($1, status), notes = COALESCE($2, notes), updated_at = NOW()
      WHERE id = $3`,
    [status ?? null, notes ?? null, id]
  );
  return rowCount ? findById(id) : null;
}

async function remove(id) {
  const { rowCount } = await pool.query('DELETE FROM orders WHERE id = $1', [id]);
  return rowCount > 0;
}

module.exports = { STATUSES, findAll, findById, create, update, remove };
