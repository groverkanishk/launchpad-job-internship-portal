import mongoose from 'mongoose';

const jobReportSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reason: {
    type: String,
    enum: ['Misleading information', 'Expired or unavailable', 'Inappropriate content', 'Duplicate listing', 'Other'],
    required: true
  },
  details: { type: String, trim: true, maxlength: 1000, default: '' },
  status: { type: String, enum: ['Pending', 'Reviewed', 'Dismissed'], default: 'Pending' },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  reviewedAt: { type: Date, default: null }
}, { timestamps: true });

jobReportSchema.index({ job: 1, reporter: 1 }, { unique: true });
export default mongoose.model('JobReport', jobReportSchema);
