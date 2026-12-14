const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reportedCompany: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    reportedJob: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
    },
    reason: {
      type: String,
      required: [true, 'Report reason is required'],
      trim: true,
      maxlength: 200,
    },
    details: { type: String, trim: true, default: '', maxlength: 2000 },
    status: {
      type: String,
      enum: ['Open', 'Reviewed', 'Resolved', 'Dismissed'],
      default: 'Open',
    },
    adminActionNote: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);
