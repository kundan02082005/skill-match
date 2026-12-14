const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: 150,
    },
    companyIntro: { type: String, trim: true, default: '', maxlength: 1500 },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
      maxlength: 6000,
    },
    responsibilities: [{ type: String, trim: true }],
    requiredQualifications: [{ type: String, trim: true }],
    requiredTechnicalSkills: [{ type: String, trim: true }],
    requiredSoftSkills: [{ type: String, trim: true }],
    experienceMin: { type: Number, default: 0, min: 0, max: 40 },
    experienceMax: { type: Number, default: 2, min: 0, max: 50 },
    experienceLabel: { type: String, trim: true, default: '0-2 years' },
    salaryMin: { type: Number, default: 0, min: 0 },
    salaryMax: { type: Number, default: 0, min: 0 },
    salaryPeriod: {
      type: String,
      enum: ['monthly', 'yearly'],
      default: 'monthly',
    },
    salaryDisplay: { type: String, trim: true, default: 'Competitive' },
    location: {
      type: String,
      required: [true, 'Job location is required'],
      trim: true,
    },
    employmentType: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Internship', 'Contract', 'Remote'],
      default: 'Full-time',
    },
    applicationDeadline: { type: Date },
    vacancies: { type: Number, default: 1, min: 1, max: 500 },
    applicationInstructions: { type: String, trim: true, default: '' },
    aiGenerated: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['active', 'closed', 'removed'],
      default: 'active',
    },
    removedReason: { type: String, trim: true, default: '' },
    applicantsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

jobSchema.index({ title: 'text', description: 'text', location: 'text' });
jobSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Job', jobSchema);
