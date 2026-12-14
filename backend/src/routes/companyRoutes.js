const express = require('express');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const VerificationRequest = require('../models/VerificationRequest');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { protect, authorizeRoles } = require('../middleware/auth');
const { createUploadMiddleware, saveUploadedFile } = require('../services/uploadService');
const { parseStringArray } = require('../utils/sanitize');
const { sendStatusUpdateEmail, sendEmail } = require('../services/emailService');

const router = express.Router();
const logoUpload = createUploadMiddleware('logo');
const verificationUpload = createUploadMiddleware('verification');

router.use(protect, authorizeRoles('company'));

// Company Dashboard Overview
router.get('/dashboard', async (req, res, next) => {
  try {
    const company = req.company;
    if (!company) {
      return res.status(404).json({ message: 'Company profile not found.' });
    }

    const [totalJobs, activeJobs, totalApplications, shortlistedCount, recentApps] =
      await Promise.all([
        Job.countDocuments({ company: company._id }),
        Job.countDocuments({ company: company._id, status: 'active' }),
        Application.countDocuments({ company: company._id }),
        Application.countDocuments({
          company: company._id,
          status: { $in: ['Shortlisted', 'Interview Scheduled', 'Accepted'] },
        }),
        Application.find({ company: company._id })
          .populate('seeker', 'name email headline currentLocation experienceYears')
          .populate('job', 'title location')
          .sort({ createdAt: -1 })
          .limit(5)
          .lean(),
      ]);

    res.json({
      company,
      stats: {
        totalJobs,
        activeJobs,
        totalApplications,
        shortlistedCount,
      },
      recentApplications: recentApps,
    });
  } catch (err) {
    next(err);
  }
});

// Get Company Profile
router.get('/profile', async (req, res, next) => {
  try {
    res.json({ company: req.company });
  } catch (err) {
    next(err);
  }
});

// Update Company Profile
router.put('/profile', async (req, res, next) => {
  try {
    const allowedFields = [
      'companyName',
      'officialEmail',
      'tagline',
      'description',
      'industry',
      'companySize',
      'foundedYear',
      'website',
      'location',
      'phone',
    ];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const company = await Company.findOneAndUpdate(
      { user: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (updates.companyName) {
      await User.findByIdAndUpdate(req.user._id, { name: updates.companyName });
    }

    res.json({ message: 'Company profile updated.', company });
  } catch (err) {
    next(err);
  }
});

// Upload Company Logo
router.post('/logo', logoUpload.single('logo'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please select a PNG, JPG, or WEBP logo image.' });
    }
    const saved = await saveUploadedFile(req.file, { folder: 'logos', isPrivate: false });

    const company = await Company.findOneAndUpdate(
      { user: req.user._id },
      { $set: { logo: { url: saved.urlOrPath, publicId: saved.publicId } } },
      { new: true }
    );

    res.json({ message: 'Company logo updated.', logo: company.logo });
  } catch (err) {
    next(err);
  }
});

// Get Company Verification Requests & Status
router.get('/verification', async (req, res, next) => {
  try {
    const requests = await VerificationRequest.find({ company: req.company._id })
      .select('-documents.urlOrPath -documents.publicId') // Keep storage details internal
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      verificationStatus: req.company.verificationStatus,
      isVerified: req.company.isVerified,
      rejectionReason: req.company.rejectionReason,
      requests,
    });
  } catch (err) {
    next(err);
  }
});

// Submit Verification Documents (NEVER auto-approves; status is always 'Pending')
router.post(
  '/verification',
  verificationUpload.array('documents', 3),
  async (req, res, next) => {
    try {
      const { documentType, registrationNumber, notes } = req.body;
      if (!documentType || !registrationNumber) {
        return res
          .status(400)
          .json({ message: 'Document type and registration number are required.' });
      }
      if (!req.files || req.files.length === 0) {
        return res
          .status(400)
          .json({ message: 'Please upload at least one registration document (PDF/JPG/PNG).' });
      }

      const existingPending = await VerificationRequest.findOne({
        company: req.company._id,
        status: 'Pending',
      });
      if (existingPending) {
        return res.status(409).json({
          message: 'You already have a pending verification request under admin review.',
        });
      }

      const uploadedDocs = [];
      for (const file of req.files) {
        const saved = await saveUploadedFile(file, {
          folder: `company_${req.company._id}`,
          isPrivate: true, // Stored privately, accessible ONLY to authorized administrators
        });
        uploadedDocs.push(saved);
      }

      const request = await VerificationRequest.create({
        company: req.company._id,
        submittedBy: req.user._id,
        documentType,
        registrationNumber,
        documents: uploadedDocs,
        notes: notes || '',
        status: 'Pending',
      });

      // Important: Do NOT set isVerified=true here. Only Admin approval sets isVerified=true.
      const updatedCompany = await Company.findByIdAndUpdate(
        req.company._id,
        {
          $set: {
            verificationStatus: 'pending',
            isVerified: false,
            rejectionReason: '',
          },
        },
        { new: true }
      );

      // Notify all admins
      const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
      if (admins.length > 0) {
        await Notification.insertMany(
          admins.map((admin) => ({
            recipient: admin._id,
            title: 'New Company Verification Request',
            message: `${req.company.companyName} submitted ${documentType} documents for review.`,
            type: 'verification',
            link: '/admin/dashboard/verifications',
          }))
        );
      }

      res.status(201).json({
        message: 'Verification documents submitted and sent to Admin for review.',
        request,
        company: updatedCompany,
      });
    } catch (err) {
      next(err);
    }
  }
);

// Publish a Job
router.post('/jobs', async (req, res, next) => {
  try {
    if (req.company.isSuspended) {
      return res.status(403).json({ message: 'Suspended companies cannot publish jobs.' });
    }

    const {
      title,
      companyIntro,
      description,
      responsibilities,
      requiredQualifications,
      requiredTechnicalSkills,
      requiredSoftSkills,
      experienceMin,
      experienceMax,
      experienceLabel,
      salaryMin,
      salaryMax,
      salaryPeriod,
      salaryDisplay,
      location,
      employmentType,
      applicationDeadline,
      vacancies,
      applicationInstructions,
      aiGenerated,
    } = req.body;

    if (!title || !description || !location) {
      return res
        .status(400)
        .json({ message: 'Job title, description, and job location are required.' });
    }

    const expMinNum = Number(experienceMin || 0);
    const expMaxNum = Number(experienceMax || expMinNum + 2);
    const salMinNum = Number(salaryMin || 0);
    const salMaxNum = Number(salaryMax || salMinNum);

    const job = await Job.create({
      company: req.company._id,
      postedBy: req.user._id,
      title,
      companyIntro: companyIntro || req.company.description || '',
      description,
      responsibilities: parseStringArray(responsibilities),
      requiredQualifications: parseStringArray(requiredQualifications),
      requiredTechnicalSkills: parseStringArray(requiredTechnicalSkills),
      requiredSoftSkills: parseStringArray(requiredSoftSkills),
      experienceMin: expMinNum,
      experienceMax: expMaxNum,
      experienceLabel: experienceLabel || `${expMinNum}-${expMaxNum} years`,
      salaryMin: salMinNum,
      salaryMax: salMaxNum,
      salaryPeriod: salaryPeriod || 'monthly',
      salaryDisplay:
        salaryDisplay ||
        (salMinNum > 0
          ? `₹${salMinNum.toLocaleString('en-IN')}${
              salMaxNum > salMinNum ? ` - ₹${salMaxNum.toLocaleString('en-IN')}` : ''
            } / ${salaryPeriod === 'yearly' ? 'year' : 'month'}`
          : 'Competitive'),
      location,
      employmentType: employmentType || 'Full-time',
      applicationDeadline: applicationDeadline ? new Date(applicationDeadline) : undefined,
      vacancies: Number(vacancies || 1),
      applicationInstructions: applicationInstructions || '',
      aiGenerated: Boolean(aiGenerated),
      status: 'active',
    });

    res.status(201).json({ message: 'Job advertisement published successfully!', job });
  } catch (err) {
    next(err);
  }
});

// List Company's Jobs
router.get('/jobs', async (req, res, next) => {
  try {
    const jobs = await Job.find({ company: req.company._id }).sort({ createdAt: -1 }).lean();
    res.json({ jobs });
  } catch (err) {
    next(err);
  }
});

// Edit Job
router.put('/jobs/:id', async (req, res, next) => {
  try {
    const job = await Job.findOne({ _id: req.params.id, company: req.company._id });
    if (!job) {
      return res.status(404).json({ message: 'Job post not found.' });
    }
    if (job.status === 'removed') {
      return res.status(403).json({ message: 'Removed jobs cannot be edited.' });
    }

    const fields = [
      'title',
      'companyIntro',
      'description',
      'experienceMin',
      'experienceMax',
      'experienceLabel',
      'salaryMin',
      'salaryMax',
      'salaryPeriod',
      'salaryDisplay',
      'location',
      'employmentType',
      'applicationDeadline',
      'vacancies',
      'applicationInstructions',
    ];

    for (const f of fields) {
      if (req.body[f] !== undefined) job[f] = req.body[f];
    }
    if (req.body.responsibilities !== undefined) {
      job.responsibilities = parseStringArray(req.body.responsibilities);
    }
    if (req.body.requiredQualifications !== undefined) {
      job.requiredQualifications = parseStringArray(req.body.requiredQualifications);
    }
    if (req.body.requiredTechnicalSkills !== undefined) {
      job.requiredTechnicalSkills = parseStringArray(req.body.requiredTechnicalSkills);
    }
    if (req.body.requiredSoftSkills !== undefined) {
      job.requiredSoftSkills = parseStringArray(req.body.requiredSoftSkills);
    }

    await job.save();
    res.json({ message: 'Job updated successfully.', job });
  } catch (err) {
    next(err);
  }
});

// Toggle Job Status (active <-> closed)
router.patch('/jobs/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'closed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }
    const job = await Job.findOne({ _id: req.params.id, company: req.company._id });
    if (!job || job.status === 'removed') {
      return res.status(404).json({ message: 'Job post not found.' });
    }
    job.status = status;
    await job.save();
    res.json({ message: `Job marked as ${status}.`, job });
  } catch (err) {
    next(err);
  }
});

// Delete Job
router.delete('/jobs/:id', async (req, res, next) => {
  try {
    const deleted = await Job.findOneAndDelete({ _id: req.params.id, company: req.company._id });
    if (!deleted) {
      return res.status(404).json({ message: 'Job post not found.' });
    }
    await Application.deleteMany({ job: deleted._id });
    res.json({ message: 'Job post deleted.' });
  } catch (err) {
    next(err);
  }
});

// View Applications for Company Jobs
router.get('/applications', async (req, res, next) => {
  try {
    const { jobId, status } = req.query;
    const filter = { company: req.company._id };
    if (jobId && jobId !== 'all') filter.job = jobId;
    if (status && status !== 'all') filter.status = status;

    const applications = await Application.find(filter)
      .populate(
        'seeker',
        'name email phone headline currentLocation preferredLocation experienceYears technicalSkills softSkills education resume linkedinUrl githubUrl portfolioUrl'
      )
      .populate('job', 'title location employmentType salaryDisplay')
      .sort({ matchScore: -1, createdAt: -1 })
      .lean();

    res.json({ applications });
  } catch (err) {
    next(err);
  }
});

// Update Applicant Status / Schedule Interview + Notify via Email & Notification
router.patch('/applications/:id', async (req, res, next) => {
  try {
    const { status, note, interviewDetails, companyNotes } = req.body;
    const validStatuses = [
      'Applied',
      'Under Review',
      'Shortlisted',
      'Interview Scheduled',
      'Accepted',
      'Rejected',
    ];

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid application status.' });
    }

    const application = await Application.findOne({
      _id: req.params.id,
      company: req.company._id,
    })
      .populate('seeker', 'name email')
      .populate('job', 'title');

    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    if (status) {
      application.status = status;
      application.statusHistory.push({
        status,
        note: note || '',
        updatedAt: new Date(),
      });
    }
    if (interviewDetails) {
      application.interviewDetails = interviewDetails;
    }
    if (companyNotes !== undefined) {
      application.companyNotes = companyNotes;
    }

    await application.save();

    if (status) {
      await Notification.create({
        recipient: application.seeker._id,
        title:
          status === 'Interview Scheduled'
            ? `Interview Scheduled: ${application.job.title}`
            : `Application Update: ${application.job.title}`,
        message: `${req.company.companyName} updated your application status to "${status}".`,
        type: status === 'Interview Scheduled' ? 'interview' : 'application',
        link: '/seeker/dashboard/applications',
      });

      sendStatusUpdateEmail({
        seekerEmail: application.seeker.email,
        seekerName: application.seeker.name,
        jobTitle: application.job.title,
        companyName: req.company.companyName,
        status,
        note,
        interviewDetails,
      }).catch((e) => console.error('Status email error:', e.message));
    }

    res.json({ message: 'Applicant updated and notified.', application });
  } catch (err) {
    next(err);
  }
});

// Direct Contact Email to Applicant
router.post('/applicants/:seekerId/contact', async (req, res, next) => {
  try {
    const { subject, message } = req.body;
    if (!subject || !message) {
      return res.status(400).json({ message: 'Subject and message are required.' });
    }

    const seeker = await User.findOne({ _id: req.params.seekerId, role: 'seeker' });
    if (!seeker) {
      return res.status(404).json({ message: 'Candidate not found.' });
    }

    const emailResult = await sendEmail({
      to: seeker.email,
      replyTo: req.company.officialEmail,
      subject: `[${req.company.companyName}] ${subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; color: #1e293b;">
          <h2 style="color: #2563eb;">Message from ${req.company.companyName}</h2>
          <p>Hi ${seeker.name},</p>
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; padding: 14px; border-radius: 8px; margin: 14px 0;">
            <p style="margin: 0; white-space: pre-line;">${message}</p>
          </div>
          <p style="color: #64748b; font-size: 13px;">Reply to ${req.company.officialEmail} or check your Skill Match dashboard.</p>
        </div>
      `,
    });

    await Notification.create({
      recipient: seeker._id,
      title: `Message from ${req.company.companyName}`,
      message: `${subject}: ${message.slice(0, 120)}${message.length > 120 ? '...' : ''}`,
      type: 'message',
      link: '/seeker/dashboard/applications',
    });

    res.json({
      message: `Email sent to ${seeker.name}.`,
      emailMode: emailResult.mode,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
