import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, trim: true, maxlength: 8000 },
  location: { type: String, required: true, trim: true, maxlength: 120 },
  type: { type: String, enum: ['Internship', 'Full-time', 'Part-time', 'Contract'], required: true },
  workplace: { type: String, enum: ['Remote', 'Hybrid', 'On-site'], default: 'On-site' },
  experienceLevel: { type: String, enum: ['Fresher', 'Entry-level', '1-3 years', '3+ years'], default: 'Fresher' },
  salaryMin: { type: Number, min: 0, default: null },
  salaryMax: { type: Number, min: 0, default: null },
  skills: [{ type: String, trim: true }],
  eligibility: { type: String, trim: true, maxlength: 1000, default: '' },
  deadline: { type: Date, default: null },
  status: { type: String, enum: ['Open', 'Closed'], default: 'Open' }
}, { timestamps: true });

jobSchema.index({ title: 'text', description: 'text', skills: 'text', location: 'text' });

export default mongoose.model('Job', jobSchema);
