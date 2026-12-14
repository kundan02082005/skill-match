const fs = require('fs');
const express = require('express');
const User = require('../models/User');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const VerificationRequest = require('../models/VerificationRequest');
const Report = require('../models/Report');
const Notification = require('../models/Notification');
const { protect, authorizeRoles } = require('../middleware/auth');
const { getPrivateFilePath, getSignedCloudinaryUrl } = require('../services/uploadService');
const { sendVerificationOutcomeEmail } = require('../services/emailService');

const router = express.Router();

router.use(protect, authorizeRoles('admin'));

// Admin Platform Overview
router.get('/overview', async (req, res, next) => {
  try {
    const [
      totalSeekers,
      totalCompanies,
      verifiedCompanies,
      pendingVerifications,
      activeJobs,
      totalApplications,
      openReports,
      recentJobs,
      recentApplications,
      recentVerifications,
    ] = await Promise.all([
      User.countDocuments({ role: 'seeker' }),
      Company.countDocuments(),
      Company.countDocuments({ isVerified: true }),
      VerificationRequest.countDocuments({ status: 'Pending' }),
      Job.countDocuments({ status: 'active' }),
      Application.countDocuments(),
      Report.countDocuments({ status: 'Open' }),
      Job.find().populate('company', 'companyName isVerified').sort({ createdAt: -1 }).limit(5).lean(),
      Application.find()
        .populate('seeker', 'name')
        .populate('job', 'title')
        .populate('company', 'companyName')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      VerificationRequest.find()
        .populate('company', 'companyName')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    res.json({
      stats: {
        totalSeekers,
        totalCompanies,
        verifiedCompanies,
        pendingVerifications,
        activeJobs,
        totalApplications,
        openReports,
      },
      activity: {
        recentJobs,
        recentApplications,
        recentVerifications,
      },
    });
  } catch (err) {
    next(err);
  }
});

// List Verification Requests
router.get('/verifications', async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status && status !== 'all' ? { status } : {};

    const requests = await VerificationRequest.find(filter)
      .populate('company', 'companyName officialEmail location industry verificationStatus isVerified')
      .populate('submittedBy', 'name email')
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ requests });
  } catch (err) {
    next(err);
  }
});

// Secure Private Document Access — Admin Only
router.get('/verifications/:id/document/:docId', async (req, res, next) => {
  try {
    const request = await VerificationRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Verification request not found.' });
    }

    const doc = request.documents.id(req.params.docId);
    if (!doc) {
      return res.status(404).json({ message: 'Document not found.' });
    }

    if (doc.storageType === 'cloudinary' && doc.publicId) {
      const signedUrl = getSignedCloudinaryUrl(doc.publicId, doc.mimeType);
      return res.redirect(signedUrl);
    }

    const fullPath = getPrivateFilePath(doc.urlOrPath);
    if (!fs.existsSync(fullPath)) {
      return res.status(404).json({ message: 'Document file missing on server.' });
    }

    res.setHeader('Content-Type', doc.mimeType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `inline; filename="${doc.originalName}"`);
    fs.createReadStream(fullPath).pipe(res);
  } catch (err) {
    next(err);
  }
});

// Approve or Reject Company Verification Request
router.patch('/verifications/:id', async (req, res, next) => {
  try {
    const { decision, adminRemarks } = req.body;
    if (!['Verified', 'Rejected'].includes(decision)) {
      return res.status(400).json({ message: 'Decision must be either Verified or Rejected.' });
    }

    const request = await VerificationRequest.findById(req.params.id).populate('company');
    if (!request) {
      return res.status(404).json({ message: 'Verification request not found.' });
    }

    request.status = decision;
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();
    request.adminRemarks = adminRemarks || '';
    await request.save();

    const companyUpdates =
      decision === 'Verified'
        ? {
            verificationStatus: 'verified',
            isVerified: true,
            verifiedAt: new Date(),
            rejectionReason: '',
          }
        : {
            verificationStatus: 'rejected',
            isVerified: false,
            rejectionReason: adminRemarks || 'Documents did not pass verification.',
          };

    const updatedCompany = await Company.findByIdAndUpdate(
      request.company._id,
      { $set: companyUpdates },
      { new: true }
    );

    await Notification.create({
      recipient: request.submittedBy,
      title:
        decision === 'Verified'
          ? 'Company Verification Approved!'
          : 'Company Verification Rejected',
      message:
        decision === 'Verified'
          ? 'Your company is now verified and displays a blue verification badge across Skill Match.'
          : `Your verification request was rejected. Remarks: ${adminRemarks || 'Please resubmit valid documents.'}`,
      type: 'verification',
      link: '/company/dashboard/verification',
    });

    sendVerificationOutcomeEmail({
      companyEmail: request.company.officialEmail,
      companyName: request.company.companyName,
      status: decision,
      remarks: adminRemarks,
    }).catch((e) => console.error('Verification outcome email error:', e.message));

    res.json({
      message: `Company verification marked as ${decision}.`,
      request,
      company: updatedCompany,
    });
  } catch (err) {
    next(err);
  }
});

// List Job Seekers
router.get('/users', async (req, res, next) => {
  try {
    const seekers = await User.find({ role: 'seeker' }).sort({ createdAt: -1 }).lean();
    res.json({ users: seekers });
  } catch (err) {
    next(err);
  }
});

// Toggle User Active Status
router.patch('/users/:id/status', async (req, res, next) => {
  try {
    const { isActive } = req.body;
    const user = await User.findOneAndUpdate(
      { _id: req.params.id, role: { $ne: 'admin' } },
      { $set: { isActive: Boolean(isActive) } },
      { new: true }
    );
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}.`, user });
  } catch (err) {
    next(err);
  }
});

// List Companies
router.get('/companies', async (req, res, next) => {
  try {
    const companies = await Company.find()
      .populate('user', 'email isActive lastLoginAt')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ companies });
  } catch (err) {
    next(err);
  }
});

// Suspend / Unsuspend Company
router.patch('/companies/:id/status', async (req, res, next) => {
  try {
    const { isSuspended } = req.body;
    const company = await Company.findByIdAndUpdate(
      req.params.id,
      { $set: { isSuspended: Boolean(isSuspended) } },
      { new: true }
    );
    if (!company) {
      return res.status(404).json({ message: 'Company not found.' });
    }
    await User.findByIdAndUpdate(company.user, { isActive: !Boolean(isSuspended) });
    res.json({
      message: `Company ${company.isSuspended ? 'suspended' : 'restored'}.`,
      company,
    });
  } catch (err) {
    next(err);
  }
});

// List All Job Posts
router.get('/jobs', async (req, res, next) => {
  try {
    const jobs = await Job.find()
      .populate('company', 'companyName isVerified location')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ jobs });
  } catch (err) {
    next(err);
  }
});

// Remove Suspicious Job Post
router.patch('/jobs/:id/remove', async (req, res, next) => {
  try {
    const { reason } = req.body;
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          status: 'removed',
          removedReason: reason || 'Removed by administrator for policy violation.',
        },
      },
      { new: true }
    );
    if (!job) {
      return res.status(404).json({ message: 'Job post not found.' });
    }

    await Notification.create({
      recipient: job.postedBy,
      title: 'Job Post Removed by Admin',
      message: `Your job advertisement "${job.title}" was removed. Reason: ${job.removedReason}`,
      type: 'system',
      link: '/company/dashboard/jobs',
    });

    res.json({ message: 'Job post removed.', job });
  } catch (err) {
    next(err);
  }
});

// List Reported Companies
router.get('/reports', async (req, res, next) => {
  try {
    const reports = await Report.find()
      .populate('reporter', 'name email role')
      .populate('reportedCompany', 'companyName officialEmail isVerified isSuspended')
      .populate('reportedJob', 'title status')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ reports });
  } catch (err) {
    next(err);
  }
});

// Update Report Status
router.patch('/reports/:id', async (req, res, next) => {
  try {
    const { status, adminActionNote } = req.body;
    if (!['Open', 'Reviewed', 'Resolved', 'Dismissed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid report status.' });
    }
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { $set: { status, adminActionNote: adminActionNote || '' } },
      { new: true }
    );
    if (!report) {
      return res.status(404).json({ message: 'Report not found.' });
    }
    res.json({ message: 'Report updated.', report });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
