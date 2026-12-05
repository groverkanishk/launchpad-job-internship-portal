import Application from '../model/Application.js';
import Job from '../model/Job.js';
import User from '../model/User.js';
import Notification from '../model/Notification.js';
import { asyncHandler, createHttpError } from '../utils.js';

export const applyToJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job || job.status !== 'Open') throw createHttpError(404, 'This job is no longer accepting applications.');
  if (job.deadline && new Date(job.deadline) < new Date()) throw createHttpError(400, 'The application deadline has passed.');
  const candidate = await User.findById(req.user._id);
  if (!candidate.resumeUrl) throw createHttpError(400, 'Upload your PDF resume in your profile before applying.');
  if (await Application.exists({ job: job._id, candidate: candidate._id })) throw createHttpError(409, 'You have already applied for this job.');
  const application = await Application.create({ job: job._id, candidate: candidate._id, resumeUrl: candidate.resumeUrl, coverLetter: req.body.coverLetter || '' });
  await Notification.create({ user: job.recruiter, title: 'New application received', message: `${candidate.name} applied for ${job.title}.` });
  res.status(201).json({ success: true, application });
});

export const myApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ candidate: req.user._id }).select('-recruiterNotes').populate({ path: 'job', populate: { path: 'company', select: 'name' } }).sort({ createdAt: -1 });
  res.json({ success: true, applications });
});

export const jobApplications = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job) throw createHttpError(404, 'Job not found.');
  if (String(job.recruiter) !== String(req.user._id) && req.user.role !== 'admin') throw createHttpError(403, 'You cannot view these applications.');
  const applications = await Application.find({ job: job._id }).populate('candidate', 'name email phone location skills education resumeUrl').sort({ createdAt: -1 });
  res.json({ success: true, job, applications });
});

export const updateApplicationStatus = asyncHandler(async (req, res) => {
  const allowed = ['Applied', 'Shortlisted', 'Interview', 'Rejected'];
  if (!allowed.includes(req.body.status)) throw createHttpError(400, 'Choose a valid application status.');
  const application = await Application.findById(req.params.id).populate('job', 'title recruiter');
  if (!application) throw createHttpError(404, 'Application not found.');
  if (String(application.job.recruiter) !== String(req.user._id) && req.user.role !== 'admin') throw createHttpError(403, 'You cannot update this application.');
  application.status = req.body.status;
  await application.save();
  await Notification.create({ user: application.candidate, title: 'Application status updated', message: `Your application for ${application.job.title} is now ${application.status}.` });
  res.json({ success: true, application });
});


export const updateApplicationNotes = asyncHandler(async (req, res) => {
  const notes = String(req.body.recruiterNotes ?? '').trim();
  if (notes.length > 2000) throw createHttpError(400, 'Recruiter notes cannot exceed 2,000 characters.');

  const application = await Application.findById(req.params.id).populate('job', 'title recruiter');
  if (!application) throw createHttpError(404, 'Application not found.');
  if (String(application.job.recruiter) !== String(req.user._id) && req.user.role !== 'admin') {
    throw createHttpError(403, 'You cannot update notes for this application.');
  }

  application.recruiterNotes = notes;
  await application.save();
  res.json({ success: true, application, message: 'Recruiter notes saved.' });
});
