const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: '' },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    seeker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    resumeUrl: { type: String, default: '' },
    resumeName: { type: String, default: '' },
    coverLetter: { type: String, trim: true, default: '', maxlength: 3000 },
    matchScore: { type: Number, default: 0, min: 0, max: 100 },
    matchingSkills: [{ type: String }],
    missingSkills: [{ type: String }],
    qualificationMatch: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Accepted', 'Rejected'],
      default: 'Applied',
    },
    interviewDetails: {
      date: { type: String, default: '' },
      time: { type: String, default: '' },
      mode: { type: String, enum: ['', 'Video Call', 'In-Person', 'Phone'], default: '' },
      locationOrLink: { type: String, default: '' },
      notes: { type: String, default: '' },
    },
    companyNotes: { type: String, default: '' },
    statusHistory: [statusHistorySchema],
  },
  { timestamps: true }
);

applicationSchema.index({ job: 1, seeker: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
