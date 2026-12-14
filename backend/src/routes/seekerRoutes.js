const express = require('express');
const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const SavedJob = require('../models/SavedJob');
const Notification = require('../models/Notification');
const { protect, authorizeRoles } = require('../middleware/auth');
const { createUploadMiddleware, saveUploadedFile } = require('../services/uploadService');
const { calculateJobMatch } = require('../utils/matchEngine');
const { parseStringArray } = require('../utils/sanitize');
const {
  sendApplicationConfirmationEmail,
  sendCompanyNewApplicationEmail,
} = require('../services/emailService');

const router = express.Router();
const resumeUpload = createUploadMiddleware('resume');

router.use(protect, authorizeRoles('seeker'));

// Get full seeker profile
router.get('/profile', async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ profile: user });
  } catch (err) {
    next(err);
  }
});

// Update seeker profile (personal info, skills, education, experiences)
router.put('/profile', async (req, res, next) => {
  try {
    const allowedFields = [
      'name',
      'phone',
      'headline',
      'bio',
      'currentLocation',
      'preferredLocation',
      'experienceYears',
      'portfolioUrl',
      'linkedinUrl',
      'githubUrl',
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (req.body.technicalSkills !== undefined) {
      updates.technicalSkills = parseStringArray(req.body.technicalSkills);
    }
    if (req.body.softSkills !== undefined) {
      updates.softSkills = parseStringArray(req.body.softSkills);
    }
    if (Array.isArray(req.body.education)) {
      updates.education = req.body.education.filter((e) => e.degree && e.institution);
    }
    if (Array.isArray(req.body.experiences)) {
      updates.experiences = req.body.experiences.filter((e) => e.title && e.company);
    }

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Profile updated successfully.',
      profile: updated,
    });
  } catch (err) {
    next(err);
  }
});

// Upload seeker resume
router.post('/resume', resumeUpload.single('resume'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please attach a resume file (PDF, DOC, or DOCX).' });
    }

    const saved = await saveUploadedFile(req.file, {
      folder: 'resumes',
      isPrivate: false,
    });

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: {
          resume: {
            url: saved.urlOrPath,
            originalName: saved.originalName,
            publicId: saved.publicId,
            storageType: saved.storageType,
            uploadedAt: new Date(),
          },
        },
      },
      { new: true }
    );

    res.json({
      message: 'Resume uploaded successfully.',
      resume: updated.resume,
    });
  } catch (err) {
    next(err);
  }
});

// AI Job Recommendations ranked by transparent compatibility score
router.get('/recommendations', async (req, res, next) => {
  try {
    const seeker = await User.findById(req.user._id);
    const jobs = await Job.find({ status: 'active' })
      .populate('company', 'companyName logo location isVerified verificationStatus industry')
      .sort({ createdAt: -1 })
      .lean();

    const [appliedDocs, savedDocs] = await Promise.all([
      Application.find({ seeker: req.user._id }).select('job status').lean(),
      SavedJob.find({ seeker: req.user._id }).select('job').lean(),
    ]);

    const appliedMap = new Map(appliedDocs.map((a) => [a.job.toString(), a.status]));
    const savedSet = new Set(savedDocs.map((s) => s.job.toString()));

    const recommendations = jobs
      .filter((job) => job.company && !job.company.isSuspended)
      .map((job) => {
        const match = calculateJobMatch(seeker, job);
        return {
          ...job,
          match,
          hasApplied: appliedMap.has(job._id.toString()),
          applicationStatus: appliedMap.get(job._id.toString()) || null,
          isSaved: savedSet.has(job._id.toString()),
        };
      })
      .sort((a, b) => b.match.matchScore - a.match.matchScore);

    res.json({ recommendations });
  } catch (err) {
    next(err);
  }
});

// Saved Jobs list
router.get('/saved-jobs', async (req, res, next) => {
  try {
    const seeker = await User.findById(req.user._id);
    const saved = await SavedJob.find({ seeker: req.user._id })
      .populate({
        path: 'job',
        populate: {
          path: 'company',
          select: 'companyName logo location isVerified verificationStatus industry',
        },
      })
      .sort({ createdAt: -1 })
      .lean();

    const appliedDocs = await Application.find({ seeker: req.user._id }).select('job status').lean();
    const appliedMap = new Map(appliedDocs.map((a) => [a.job.toString(), a.status]));

    const jobs = saved
      .filter((item) => item.job && item.job.status === 'active')
      .map((item) => ({
        savedId: item._id,
        savedAt: item.createdAt,
        ...item.job,
        match: calculateJobMatch(seeker, item.job),
        hasApplied: appliedMap.has(item.job._id.toString()),
        applicationStatus: appliedMap.get(item.job._id.toString()) || null,
        isSaved: true,
      }));

    res.json({ savedJobs: jobs });
  } catch (err) {
    next(err);
  }
});

// Toggle Save/Unsave Job
router.post('/saved-jobs/:jobId', async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const job = await Job.findById(jobId);
    if (!job || job.status !== 'active') {
      return res.status(404).json({ message: 'Job not found or no longer active.' });
    }

    const existing = await SavedJob.findOne({ seeker: req.user._id, job: jobId });
    if (existing) {
      await SavedJob.deleteOne({ _id: existing._id });
      return res.json({ saved: false, message: 'Removed from saved jobs.' });
    }

    await SavedJob.create({ seeker: req.user._id, job: jobId });
    res.status(201).json({ saved: true, message: 'Job saved to your bookmarks.' });
  } catch (err) {
    next(err);
  }
});

// List seeker's applications
router.get('/applications', async (req, res, next) => {
  try {
    const applications = await Application.find({ seeker: req.user._id })
      .populate({
        path: 'job',
        select: 'title location salaryDisplay employmentType status applicationDeadline',
      })
      .populate({
        path: 'company',
        select: 'companyName logo isVerified location officialEmail',
      })
      .sort({ createdAt: -1 })
      .lean();

    res.json({ applications });
  } catch (err) {
    next(err);
  }
});

// Apply for a job
router.post('/jobs/:jobId/apply', async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const { coverLetter } = req.body;

    const job = await Job.findById(jobId).populate('company');
    if (!job || job.status !== 'active') {
      return res.status(404).json({ message: 'This job is no longer accepting applications.' });
    }
    if (job.company && job.company.isSuspended) {
      return res.status(403).json({ message: 'This company account is currently suspended.' });
    }

    const existing = await Application.findOne({ job: jobId, seeker: req.user._id });
    if (existing) {
      return res.status(409).json({ message: 'You have already applied for this job.' });
    }

    const seeker = await User.findById(req.user._id);
    const match = calculateJobMatch(seeker, job);

    const application = await Application.create({
      job: job._id,
      seeker: seeker._id,
      company: job.company._id,
      resumeUrl: seeker.resume?.url || '',
      resumeName: seeker.resume?.originalName || '',
      coverLetter: coverLetter || '',
      matchScore: match.matchScore,
      matchingSkills: match.matchingSkills,
      missingSkills: match.missingSkills,
      qualificationMatch: match.qualificationMatch,
      status: 'Applied',
      statusHistory: [{ status: 'Applied', note: 'Application submitted via Skill Match' }],
    });

    await Job.findByIdAndUpdate(job._id, { $inc: { applicantsCount: 1 } });

    // In-app notifications
    await Notification.create([
      {
        recipient: seeker._id,
        title: 'Application Submitted',
        message: `You applied for ${job.title} at ${job.company.companyName} (${match.matchScore}% match).`,
        type: 'application',
        link: '/seeker/dashboard/applications',
      },
      {
        recipient: job.postedBy,
        title: 'New Candidate Application',
        message: `${seeker.name} applied for ${job.title} with ${match.matchScore}% compatibility.`,
        type: 'application',
        link: '/company/dashboard/applicants',
      },
    ]);

    // Email notifications (non-blocking)
    sendApplicationConfirmationEmail({
      seekerEmail: seeker.email,
      seekerName: seeker.name,
      jobTitle: job.title,
      companyName: job.company.companyName,
    }).catch((e) => console.error('Confirmation email error:', e.message));

    sendCompanyNewApplicationEmail({
      companyEmail: job.company.officialEmail,
      companyName: job.company.companyName,
      jobTitle: job.title,
      seekerName: seeker.name,
      matchScore: match.matchScore,
    }).catch((e) => console.error('Company notification email error:', e.message));

    res.status(201).json({
      message: 'Application submitted successfully!',
      application,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
