const bcrypt = require('bcryptjs');
const User = require('../models/userModel');
const { HttpError } = require('../utils/HttpError');
const { setAuthCookie, clearAuthCookie } = require('../middleware/auth');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/auth/register
async function register(req, res) {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  const errors = {};
  if (name.length < 2) errors.name = 'Name must be at least 2 characters';
  if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address';
  if (password.length < 6) errors.password = 'Password must be at least 6 characters';
  if (Object.keys(errors).length) throw new HttpError(400, 'Please fix the highlighted fields', errors);

  if (await User.findByEmail(email)) throw new HttpError(409, 'An account with that email already exists');

  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 10) });
  setAuthCookie(res, user);
  res.status(201).json({ user });
}

// POST /api/auth/login
async function login(req, res) {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!email || !password) throw new HttpError(400, 'Email and password are required');

  const user = await User.findByEmail(email);
  // Same message either way so the response does not reveal which emails exist.
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw new HttpError(401, 'Incorrect email or password');
  }

  const { password_hash, ...publicUser } = user;
  setAuthCookie(res, publicUser);
  res.json({ user: publicUser });
}

// POST /api/auth/logout
function logout(req, res) {
  clearAuthCookie(res);
  res.json({ message: 'Logged out' });
}

// GET /api/auth/me
async function me(req, res) {
  if (!req.user) return res.json({ user: null });
  const user = await User.findById(req.user.id);
  if (!user) clearAuthCookie(res);
  res.json({ user: user || null });
}

module.exports = { register, login, logout, me };
