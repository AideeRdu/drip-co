const Order = require('../models/orderModel');
const Menu = require('../models/menuModel');
const { HttpError, parseId } = require('../utils/HttpError');

const isAdmin = (req) => req.user.role === 'admin';

// Loads an order and checks the user may access it (owner or admin).
async function loadOwnedOrder(req) {
  const order = await Order.findById(parseId(req.params.id));
  // 404 rather than 403 so customers cannot probe other people's order ids.
  if (!order || (!isAdmin(req) && order.user_id !== req.user.id)) {
    throw new HttpError(404, 'Order not found');
  }
  return order;
}

// GET /api/orders  — customers see their own; admins see everyone's.
async function list(req, res) {
  res.json(await Order.findAll(isAdmin(req) ? {} : { userId: req.user.id }));
}

// GET /api/orders/:id
async function getOne(req, res) {
  res.json(await loadOwnedOrder(req));
}

// POST /api/orders   body: { items: [{ menuItemId, quantity }], notes }
// Prices always come from the database, never from the client.
async function create(req, res) {
  const { items, notes = '' } = req.body;
  if (!Array.isArray(items) || items.length === 0) throw new HttpError(400, 'Your order needs at least one item');
  if (String(notes).length > 300) throw new HttpError(400, 'Notes must be 300 characters or fewer');

  const quantities = new Map();
  for (const line of items) {
    const id = Number(line.menuItemId);
    const qty = Number(line.quantity);
    if (!Number.isInteger(id) || !Number.isInteger(qty) || qty < 1 || qty > 20) {
      throw new HttpError(400, 'Each item needs a valid menuItemId and a quantity from 1 to 20');
    }
    quantities.set(id, Math.min(20, (quantities.get(id) || 0) + qty));
  }

  const menuItems = await Menu.findManyByIds([...quantities.keys()]);
  const unavailable = [...quantities.keys()].filter(
    (id) => !menuItems.find((m) => m.id === id && m.is_available)
  );
  if (unavailable.length) {
    throw new HttpError(400, 'Some items in your cart are no longer available', { unavailable });
  }

  const lines = menuItems.map((m) => ({
    menuItemId: m.id, name: m.name, unitPrice: m.price, quantity: quantities.get(m.id),
  }));
  const order = await Order.create({ userId: req.user.id, notes: String(notes).trim(), lines });
  res.status(201).json(order);
}

// PUT /api/orders/:id   body: { notes } (owner, while pending) or { status } (admin)
async function update(req, res) {
  const order = await loadOwnedOrder(req);
  const { status, notes } = req.body;

  if (status === undefined && notes === undefined) throw new HttpError(400, 'Nothing to update');
  if (status !== undefined) {
    if (!isAdmin(req)) throw new HttpError(403, 'Only staff can change an order status');
    if (!Order.STATUSES.includes(status)) throw new HttpError(400, `Status must be one of: ${Order.STATUSES.join(', ')}`);
  }
  if (notes !== undefined) {
    if (String(notes).length > 300) throw new HttpError(400, 'Notes must be 300 characters or fewer');
    if (!isAdmin(req) && order.status !== 'pending') {
      throw new HttpError(409, 'This order is already being prepared and can no longer be edited');
    }
  }

  const updated = await Order.update(order.id, {
    status,
    notes: notes === undefined ? undefined : String(notes).trim(),
  });
  res.json(updated);
}

// DELETE /api/orders/:id  — customers can cancel only while pending.
async function remove(req, res) {
  const order = await loadOwnedOrder(req);
  if (!isAdmin(req) && order.status !== 'pending') {
    throw new HttpError(409, 'This order is already being prepared and cannot be cancelled');
  }
  await Order.remove(order.id);
  res.status(204).end();
}

module.exports = { list, getOne, create, update, remove };
