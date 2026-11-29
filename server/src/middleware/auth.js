import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Verify JWT Bearer token and attach the authenticated user to req.user.
 */
export async function protect(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401);
    return next(new Error('Not authorized: missing token'));
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      res.status(401);
      return next(new Error('Not authorized: user no longer exists'));
    }
    req.user = user;
    next();
  } catch {
    res.status(401);
    next(new Error('Not authorized: invalid or expired token'));
  }
}

/**
 * Restrict route access to admin users.
 */
export function admin(req, res, next) {
  if (req.user?.role === 'admin') {
    return next();
  }
  res.status(403);
  next(new Error('Forbidden: admin access required'));
}
