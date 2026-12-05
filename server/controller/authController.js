import jwt from 'jsonwebtoken';
import User from '../model/User.js';
import { asyncHandler, createHttpError } from '../utils.js';

function makeToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
}

function authResponse(user, res, status = 200) {
  return res.status(status).json({ success: true, token: makeToken(user), user });
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name?.trim() || !email?.trim() || !password) throw createHttpError(400, 'Name, email and password are required.');
  if (password.length < 8) throw createHttpError(400, 'Password must contain at least 8 characters.');
  if (!['candidate', 'recruiter'].includes(role || 'candidate')) throw createHttpError(400, 'Choose either Candidate or Recruiter.');
  const normalizedEmail = email.trim().toLowerCase();
  if (await User.findOne({ email: normalizedEmail })) throw createHttpError(409, 'An account with this email already exists.');
  const user = await User.create({ name: name.trim(), email: normalizedEmail, password, role: role || 'candidate' });
  return authResponse(user, res, 201);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw createHttpError(400, 'Email and password are required.');
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) throw createHttpError(401, 'Email or password is incorrect.');
  if (!user.isActive) throw createHttpError(403, 'This account has been disabled.');
  return authResponse(user, res);
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});
