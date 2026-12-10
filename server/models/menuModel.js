const pool = require('../db/pool');

const CATEGORIES = ['coffee', 'espresso', 'cold', 'tea', 'bakery', 'beans'];

// pg returns NUMERIC as a string; convert price to a number for the client.
const toItem = (row) => row && { ...row, price: Number(row.price) };

async function findAll({ category, includeUnavailable = false } = {}) {
  const where = [];
  const params = [];
  if (category) {
    params.push(category);
    where.push(`category = $${params.length}`);
  }
  if (!includeUnavailable) where.push('is_available = TRUE');
  const sql = `SELECT * FROM menu_items
               ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
               ORDER BY array_position($${params.length + 1}::text[], category), name`;
  const { rows } = await pool.query(sql, [...params, CATEGORIES]);
  return rows.map(toItem);
}

async function findById(id) {
  const { rows } = await pool.query('SELECT * FROM menu_items WHERE id = $1', [id]);
  return toItem(rows[0]) || null;
}

async function findManyByIds(ids) {
  const { rows } = await pool.query('SELECT * FROM menu_items WHERE id = ANY($1::int[])', [ids]);
  return rows.map(toItem);
}

async function create({ name, description, category, price, imageUrl, isAvailable }) {
  const { rows } = await pool.query(
    `INSERT INTO menu_items (name, description, category, price, image_url, is_available)
     VALUES ($1, $2, $3, $4, COALESCE($5, '/images/cup-hot.svg'), COALESCE($6, TRUE))
     RETURNING *`,
    [name, description ?? '', category, price, imageUrl || null, isAvailable]
  );
  return toItem(rows[0]);
}

// Full replacement of the editable fields (PUT semantics).
async function update(id, { name, description, category, price, imageUrl, isAvailable }) {
  const { rows } = await pool.query(
    `UPDATE menu_items
        SET name = $1, description = $2, category = $3, price = $4,
            image_url = COALESCE($5, image_url), is_available = COALESCE($6, is_available),
            updated_at = NOW()
      WHERE id = $7
      RETURNING *`,
    [name, description ?? '', category, price, imageUrl || null, isAvailable, id]
  );
  return toItem(rows[0]) || null;
}

async function remove(id) {
  const { rowCount } = await pool.query('DELETE FROM menu_items WHERE id = $1', [id]);
  return rowCount > 0;
}

module.exports = { CATEGORIES, findAll, findById, findManyByIds, create, update, remove };
