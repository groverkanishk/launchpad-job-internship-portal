import User from '../model/User.js';
import Job from '../model/Job.js';
import Company from '../model/Company.js';
import Application from '../model/Application.js';
import JobReport from '../model/JobReport.js';
import Notification from '../model/Notification.js';
import { asyncHandler, createHttpError, pagination } from '../utils.js';

export const overview = asyncHandler(async (_req, res) => {
  const [users, candidates, recruiters, jobs, openJobs, applications, companies, pendingReports] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'candidate' }),
    User.countDocuments({ role: 'recruiter' }),
    Job.countDocuments(),
    Job.countDocuments({ status: 'Open' }),
    Application.countDocuments(),
    Company.countDocuments(),
    JobReport.countDocuments({ status: 'Pending' })
  ]);
  res.json({ success: true, stats: { users, candidates, recruiters, jobs, openJobs, applications, companies, pendingReports } });
});

export const listUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = pagination(req.query);
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.q) filter.$or = [{ name: { $regex: req.query.q, $options: 'i' } }, { email: { $regex: req.query.q, $options: 'i' } }];
  const [users, total] = await Promise.all([User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit), User.countDocuments(filter)]);
  res.json({ success: true, users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

export const toggleUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw createHttpError(404, 'User not found.');
  if (String(user._id) === String(req.user._id)) throw createHttpError(400, 'You cannot disable your own account.');
  if (user.role === 'admin') throw createHttpError(400, 'Admin accounts cannot be disabled here.');
  user.isActive = !user.isActive;
  await user.save();
  res.json({ success: true, user });
});

export const listAllJobs = asyncHandler(async (req, res) => {
  const { page, limit, skip } = pagination(req.query);
  const [jobs, total] = await Promise.all([
    Job.find().populate('company', 'name isActive').populate('recruiter', 'name email').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Job.countDocuments()
  ]);
  res.json({ success: true, jobs, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

export const listCompanies = asyncHandler(async (req, res) => {
  const { page, limit, skip } = pagination(req.query);
  const query = req.query.q?.trim();
  const filter = query ? { $or: [
    { name: { $regex: query, $options: 'i' } },
    { location: { $regex: query, $options: 'i' } }
  ] } : {};

  const [companies, total] = await Promise.all([
    Company.find(filter).populate('owner', 'name email isActive').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Company.countDocuments(filter)
  ]);
  const jobCounts = await Job.aggregate([
    { $match: { company: { $in: companies.map(company => company._id) } } },
    { $group: { _id: '$company', count: { $sum: 1 } } }
  ]);
  const countMap = new Map(jobCounts.map(item => [String(item._id), item.count]));
  const results = companies.map(company => ({
    ...company.toObject(),
    jobCount: countMap.get(String(company._id)) || 0
  }));

  res.json({ success: true, companies: results, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

export const toggleCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) throw createHttpError(404, 'Company not found.');

  company.isActive = !company.isActive;
  await company.save();

  if (!company.isActive) {
    await Job.updateMany({ company: company._id, status: 'Open' }, { $set: { status: 'Closed' } });
  }

  await Notification.create({
    user: company.owner,
    title: company.isActive ? 'Company profile re-enabled' : 'Company profile disabled',
    message: company.isActive
      ? 'An administrator has re-enabled your company profile. You can publish new opportunities.'
      : 'An administrator has disabled your company profile. Existing open job listings have been closed.'
  });

  const updated = await Company.findById(company._id).populate('owner', 'name email isActive');
  res.json({ success: true, company: updated, message: company.isActive ? 'Company enabled.' : 'Company disabled; its open listings were closed.' });
});

export const listJobReports = asyncHandler(async (req, res) => {
  const { page, limit, skip } = pagination(req.query);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const [reports, total] = await Promise.all([
    JobReport.find(filter)
      .populate('reporter', 'name email')
      .populate('reviewedBy', 'name email')
      .populate({ path: 'job', select: 'title location status company', populate: { path: 'company', select: 'name' } })
      .sort({ createdAt: -1 }).skip(skip).limit(limit),
    JobReport.countDocuments(filter)
  ]);
  res.json({ success: true, reports, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

export const reviewJobReport = asyncHandler(async (req, res) => {
  const { status, closeJob = false } = req.body;
  if (!['Reviewed', 'Dismissed'].includes(status)) throw createHttpError(400, 'Choose Reviewed or Dismissed.');

  const report = await JobReport.findById(req.params.id).populate('job', 'title status');
  if (!report) throw createHttpError(404, 'Job report not found.');

  if (closeJob && status !== 'Reviewed') throw createHttpError(400, 'A listing can only be closed when the report is marked Reviewed.');
  if (closeJob && report.job) {
    await Job.findByIdAndUpdate(report.job._id, { status: 'Closed' });
  }

  report.status = status;
  report.reviewedBy = req.user._id;
  report.reviewedAt = new Date();
  await report.save();

  await Notification.create({
    user: report.reporter,
    title: 'Your job listing report was reviewed',
    message: closeJob
      ? `The admin team reviewed your report about “${report.job?.title || 'a job listing'}” and closed the listing.`
      : `The admin team reviewed your report about “${report.job?.title || 'a job listing'}”.`
  });

  const updated = await JobReport.findById(report._id)
    .populate('reporter', 'name email')
    .populate('reviewedBy', 'name email')
    .populate({ path: 'job', select: 'title location status company', populate: { path: 'company', select: 'name' } });
  res.json({ success: true, report: updated, message: closeJob ? 'Report reviewed and job listing closed.' : 'Report review saved.' });
});
