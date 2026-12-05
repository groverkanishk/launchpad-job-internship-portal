import Company from '../model/Company.js';
import { asyncHandler, createHttpError } from '../utils.js';

export const getMyCompany = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ owner: req.user._id });
  res.json({ success: true, company });
});

export const saveCompany = asyncHandler(async (req, res) => {
  const { name, description = '', website = '', location = '' } = req.body;
  if (!name?.trim()) throw createHttpError(400, 'Company name is required.');
  const company = await Company.findOneAndUpdate(
    { owner: req.user._id },
    { name: name.trim(), description, website, location },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  res.json({ success: true, company });
});
