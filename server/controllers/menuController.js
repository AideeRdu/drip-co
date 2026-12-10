const Menu = require('../models/menuModel');
const { HttpError, parseId } = require('../utils/HttpError');

// Validates and normalises a menu item body. Throws 400 with per-field errors.
function validateItem(body) {
  const errors = {};
  const name = String(body.name ?? '').trim();
  const description = String(body.description ?? '').trim();
  const category = String(body.category ?? '').trim().toLowerCase();
  const price = Number(body.price);
  const imageUrl = body.imageUrl ? String(body.imageUrl).trim() : null;
  const isAvailable = body.isAvailable === undefined ? undefined : Boolean(body.isAvailable);

  if (name.length < 2 || name.length > 80) errors.name = 'Name must be 2–80 characters';
  if (!Menu.CATEGORIES.includes(category)) errors.category = `Category must be one of: ${Menu.CATEGORIES.join(', ')}`;
  if (!Number.isFinite(price) || price < 0 || price > 9999) errors.price = 'Price must be a number between 0 and 9999';
  if (imageUrl && !/^(https?:\/\/|\/)/.test(imageUrl)) errors.imageUrl = 'Image URL must start with http(s):// or /';

  if (Object.keys(errors).length) throw new HttpError(400, 'Please fix the highlighted fields', errors);
  return { name, description, category, price: Math.round(price * 100) / 100, imageUrl, isAvailable };
}

// GET /api/menu?category=espresso&all=true
async function list(req, res) {
  const { category, all } = req.query;
  if (category && !Menu.CATEGORIES.includes(category)) {
    throw new HttpError(400, `Unknown category "${category}"`);
  }
  // Only admins may see items that are switched off.
  const includeUnavailable = all === 'true' && req.user?.role === 'admin';
  res.json(await Menu.findAll({ category, includeUnavailable }));
}

// GET /api/menu/:id
async function getOne(req, res) {
  const item = await Menu.findById(parseId(req.params.id));
  if (!item) throw new HttpError(404, 'Menu item not found');
  res.json(item);
}

// POST /api/menu  (admin)
async function create(req, res) {
  const item = await Menu.create(validateItem(req.body));
  res.status(201).json(item);
}

// PUT /api/menu/:id  (admin)
async function update(req, res) {
  const id = parseId(req.params.id);
  const item = await Menu.update(id, validateItem(req.body));
  if (!item) throw new HttpError(404, 'Menu item not found');
  res.json(item);
}

// DELETE /api/menu/:id  (admin)
async function remove(req, res) {
  const deleted = await Menu.remove(parseId(req.params.id));
  if (!deleted) throw new HttpError(404, 'Menu item not found');
  res.status(204).end();
}

module.exports = { list, getOne, create, update, remove };
