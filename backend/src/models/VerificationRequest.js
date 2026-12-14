const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true },
    fileName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    storageType: { type: String, enum: ['cloudinary', 'local'], required: true },
    urlOrPath: { type: String, required: true },
    publicId: { type: String, default: '' },
  },
  { _id: true }
);

const verificationRequestSchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    documentType: {
      type: String,
      enum: [
        'Certificate of Incorporation',
        'GST Registration Certificate',
        'Other Business Registration',
      ],
      required: true,
    },
    registrationNumber: {
      type: String,
      required: [true, 'Business registration number is required'],
      trim: true,
    },
    documents: {
      type: [documentSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one registration document is required',
      },
    },
    notes: { type: String, trim: true, default: '', maxlength: 1000 },
    status: {
      type: String,
      enum: ['Pending', 'Verified', 'Rejected'],
      default: 'Pending',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewedAt: { type: Date },
    adminRemarks: { type: String, trim: true, default: '', maxlength: 1000 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('VerificationRequest', verificationRequestSchema);
