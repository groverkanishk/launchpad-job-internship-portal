import Job from '../model/Job.js';
import Company from '../model/Company.js';
import Application from '../model/Application.js';
import { asyncHandler, createHttpError, pagination } from '../utils.js';

export const listJobs = asyncHandler(async (req, res) => {
  const { page, limit, skip } = pagination(req.query);
  // Include older company records created before the isActive field was introduced.
  const activeCompanies = await Company.find({ $or: [{ isActive: true }, { isActive: { $exists: false } }] }).distinct('_id');
  const filter = { status: 'Open', company: { $in: activeCompanies } };
  if (req.query.q?.trim()) filter.$or = [
    { title: { $regex: req.query.q.trim(), $options: 'i' } },
    { description: { $regex: req.query.q.trim(), $options: 'i' } },
    { skills: { $regex: req.query.q.trim(), $options: 'i' } },
    { location: { $regex: req.query.q.trim(), $options: 'i' } }
  ];
  if (req.query.location?.trim()) filter.location = { $regex: req.query.location.trim(), $options: 'i' };
  if (req.query.skill?.trim()) filter.skills = { $regex: req.query.skill.trim(), $options: 'i' };
  if (req.query.type) filter.type = req.query.type;
  if (req.query.experienceLevel) filter.experienceLevel = req.query.experienceLevel;
  if (req.query.workplace) filter.workplace = req.query.workplace;
  const [jobs, total] = await Promise.all([
    Job.find(filter).populate('company', 'name location website').populate('recruiter', 'name').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Job.countDocuments(filter)
  ]);
  res.json({ success: true, jobs, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

export const getJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id).populate('company', 'name description website location isActive').populate('recruiter', 'name email');
  if (!job || !job.company?.isActive) throw createHttpError(404, 'Job not found.');
  const hasApplied = req.user?.role === 'candidate'
    ? Boolean(await Application.exists({ job: job._id, candidate: req.user._id }))
    : false;
  res.json({ success: true, job, hasApplied });
});

export const createJob = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ owner: req.user._id });
  if (!company) throw createHttpError(400, 'Create your company profile before posting a job.');
  if (!company.isActive) throw createHttpError(403, 'Your company profile is currently disabled by an administrator. Contact the admin team for help.');
  const { title, description, location, type, workplace, experienceLevel, salaryMin, salaryMax, skills, eligibility, deadline } = req.body;
  if (!title?.trim() || !description?.trim() || !location?.trim() || !type) throw createHttpError(400, 'Title, description, location and job type are required.');
  if (salaryMin && salaryMax && Number(salaryMin) > Number(salaryMax)) throw createHttpError(400, 'Minimum salary cannot exceed maximum salary.');
  const job = await Job.create({
    recruiter: req.user._id, company: company._id, title, description, location, type,
    workplace: workplace || 'On-site', experienceLevel: experienceLevel || 'Fresher',
    salaryMin: salaryMin === '' || salaryMin == null ? null : Number(salaryMin),
    salaryMax: salaryMax === '' || salaryMax == null ? null : Number(salaryMax),
    skills: Array.isArray(skills) ? skills : String(skills || '').split(','),
    eligibility: eligibility || '', deadline: deadline || null
  });
  res.status(201).json({ success: true, job });
});

export const myJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ recruiter: req.user._id }).populate('company', 'name').sort({ createdAt: -1 });
  const counts = await Application.aggregate([{ $match: { job: { $in: jobs.map(j => j._id) } } }, { $group: { _id: '$job', count: { $sum: 1 } } }]);
  const countMap = new Map(counts.map(c => [String(c._id), c.count]));
  res.json({ success: true, jobs: jobs.map(j => ({ ...j.toObject(), applicationCount: countMap.get(String(j._id)) || 0 })) });
});

export const updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw createHttpError(404, 'Job not found.');
  if (String(job.recruiter) !== String(req.user._id) && req.user.role !== 'admin') throw createHttpError(403, 'You cannot edit this job.');
  if (req.user.role !== 'admin' && req.body.status === 'Open') {
    const company = await Company.findById(job.company);
    if (!company?.isActive) throw createHttpError(403, 'Your company profile is disabled. An administrator must re-enable it before you can reopen listings.');
  }
  const allowed = ['title', 'description', 'location', 'type', 'workplace', 'experienceLevel', 'salaryMin', 'salaryMax', 'skills', 'eligibility', 'deadline', 'status'];
  for (const key of allowed) if (req.body[key] !== undefined) job[key] = req.body[key];
  await job.save();
  res.json({ success: true, job });
});

export const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw createHttpError(404, 'Job not found.');
  if (String(job.recruiter) !== String(req.user._id) && req.user.role !== 'admin') throw createHttpError(403, 'You cannot delete this job.');
  await Promise.all([Application.deleteMany({ job: job._id }), job.deleteOne()]);
  res.json({ success: true, message: 'Job and its applications have been deleted.' });
});
