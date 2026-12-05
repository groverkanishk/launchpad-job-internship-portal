import User from '../model/User.js';
import { asyncHandler, createHttpError } from '../utils.js';

export const updateProfile = asyncHandler(async (req, res) => {
  const allowed = ['name', 'phone', 'location', 'bio', 'skills', 'education'];
  const updates = {};
  for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
  if (updates.name !== undefined && !String(updates.name).trim()) throw createHttpError(400, 'Name cannot be empty.');
  if (updates.skills !== undefined) {
    updates.skills = Array.isArray(updates.skills) ? updates.skills : String(updates.skills).split(',');
    updates.skills = [...new Set(updates.skills.map(s => String(s).trim()).filter(Boolean))].slice(0, 30);
  }
  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  res.json({ success: true, user });
});

export const uploadResume = asyncHandler(async (req, res) => {
  if (req.user.role !== 'candidate') throw createHttpError(403, 'Only candidates can upload a resume.');
  if (!req.file) throw createHttpError(400, 'Choose a PDF file to upload.');
  const resumeUrl = `/uploads/${req.file.filename}`;
  const user = await User.findByIdAndUpdate(req.user._id, { resumeUrl }, { new: true });
  res.json({ success: true, resumeUrl, user });
});
