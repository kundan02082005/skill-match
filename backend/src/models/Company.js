const mongoose = require('mongoose');

const companySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: 150,
    },
    officialEmail: {
      type: String,
      required: [true, 'Official company email is required'],
      lowercase: true,
      trim: true,
    },
    logo: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    tagline: { type: String, trim: true, default: '', maxlength: 200 },
    description: { type: String, trim: true, default: '', maxlength: 4000 },
    industry: { type: String, trim: true, default: 'Technology & Software' },
    companySize: { type: String, trim: true, default: '11-50 employees' },
    foundedYear: { type: Number },
    website: { type: String, trim: true, default: '' },
    location: { type: String, trim: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    verificationStatus: {
      type: String,
      enum: ['not_submitted', 'pending', 'verified', 'rejected'],
      default: 'not_submitted',
    },
    // Only set to true by an authorized admin approving a VerificationRequest
    isVerified: {
      type: Boolean,
      default: false,
    },
    verifiedAt: { type: Date },
    rejectionReason: { type: String, trim: true, default: '' },
    isSuspended: { type: Boolean, default: false },
  },
  { timestamps: true }
);

companySchema.index({ companyName: 'text', industry: 'text', location: 'text' });

module.exports = mongoose.model('Company', companySchema);
