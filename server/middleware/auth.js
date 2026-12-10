const jwt = require('jsonwebtoken');
const { HttpError } = require('../utils/HttpError');

const COOKIE_NAME = 'dripco_token';
const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-secret-change-me';
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '1d' });
}

// The JWT lives in an httpOnly cookie so page scripts can never read it.
function setAuthCookie(res, user) {
  res.cookie(COOKIE_NAME, signToken(user), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: ONE_DAY_MS,
  });
}

function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
}

// 401 unless the request carries a valid token. Sets req.user.
function requireAuth(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return next(new HttpError(401, 'Please log in to continue'));
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    clearAuthCookie(res);
    next(new HttpError(401, 'Your session has expired. Please log in again'));
  }
}

// Sets req.user when a valid token is present, but never blocks the request.
function optionalAuth(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (token) {
    try { req.user = jwt.verify(token, JWT_SECRET); } catch { /* treat as logged out */ }
  }
  next();
}

// 403 unless the logged-in user is an admin. Use after requireAuth.
function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return next(new HttpError(403, 'Admin access required'));
  next();
}

module.exports = { requireAuth, requireAdmin, optionalAuth, setAuthCookie, clearAuthCookie };
