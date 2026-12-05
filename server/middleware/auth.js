import jwt from 'jsonwebtoken';
import User from '../model/User.js';
import { asyncHandler, createHttpError } from '../utils.js';

export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw createHttpError(401, 'Please sign in to continue.');
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw createHttpError(401, 'Your session is invalid or has expired. Please sign in again.');
  }
  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) throw createHttpError(401, 'This account is unavailable.');
  req.user = user;
  next();
});

export function allowRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) return next(createHttpError(403, 'You do not have permission to perform this action.'));
    next();
  };
}

export async function optionalAuth(req, _res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next();
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (user?.isActive) req.user = user;
    return next();
  } catch {
    return next();
  }
}
