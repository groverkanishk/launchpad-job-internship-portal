import Job from '../model/Job.js';
import JobReport from '../model/JobReport.js';
import User from '../model/User.js';
import Notification from '../model/Notification.js';
import { asyncHandler, createHttpError } from '../utils.js';

export const reportJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job) throw createHttpError(404, 'Job listing not found.');

  const allowedReasons = [
    'Misleading information',
    'Expired or unavailable',
    'Inappropriate content',
    'Duplicate listing',
    'Other'
  ];
  if (!allowedReasons.includes(req.body.reason)) throw createHttpError(400, 'Choose a valid reason for reporting this listing.');

  if (await JobReport.exists({ job: job._id, reporter: req.user._id })) {
    throw createHttpError(409, 'You have already reported this listing.');
  }

  const report = await JobReport.create({
    job: job._id,
    reporter: req.user._id,
    reason: req.body.reason,
    details: String(req.body.details || '').trim()
  });

  const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
  if (admins.length) {
    await Notification.insertMany(admins.map(admin => ({
      user: admin._id,
      title: 'Job listing reported',
      message: `A candidate reported “${job.title}” for ${req.body.reason}.`
    })));
  }

  res.status(201).json({ success: true, report, message: 'Thank you. Your report has been sent to the admin team.' });
});
