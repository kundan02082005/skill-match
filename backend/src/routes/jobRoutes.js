const express = require('express');
const Job = require('../models/Job');
const Company = require('../models/Company');
const Application = require('../models/Application');
const SavedJob = require('../models/SavedJob');
const Notification = require('../models/Notification');
const Report = require('../models/Report');
const { optionalAuth, protect, authorizeRoles } = require('../middleware/auth');
const { calculateJobMatch } = require('../utils/matchEngine');
const { escapeRegex, maskEmail } = require('../utils/sanitize');
const { sendContactCompanyEmail } = require('../services/emailService');

const router = express.Router();

// Advanced Job Search Engine (Public + optional seeker match personalization)
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const {
      q,
      title,
      skills,
      qualification,
      experience,
      location,
      salaryMin,
      salaryMax,
      employmentType,
      verifiedOnly,
      page = 1,
      limit = 20,
    } = req.query;

    const filter = { status: 'active' };

    const searchTitle = title || q;
    if (searchTitle) {
      const rx = new RegExp(escapeRegex(searchTitle), 'i');
      filter.$or = [{ title: rx }, { description: rx }];
    }

    if (location) {
      filter.location = new RegExp(escapeRegex(location), 'i');
    }

    if (employmentType && employmentType !== 'All') {
      filter.employmentType = employmentType;
    }

    if (qualification) {
      filter.requiredQualifications = { $regex: escapeRegex(qualification), $options: 'i' };
    }

    if (skills) {
      const skillTokens = String(skills)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (skillTokens.length > 0) {
        const skillRegexes = skillTokens.map((s) => new RegExp(escapeRegex(s), 'i'));
        filter.$and = filter.$and || [];
        filter.$and.push({
          $or: [
            { requiredTechnicalSkills: { $in: skillRegexes } },
            { requiredSoftSkills: { $in: skillRegexes } },
          ],
        });
      }
    }

    if (experience !== undefined && experience !== '') {
      const expNum = Number(experience);
      if (!Number.isNaN(expNum)) {
        filter.experienceMin = { $lte: expNum };
      }
    }

    if (salaryMin !== undefined && salaryMin !== '') {
      const minNum = Number(salaryMin);
      if (!Number.isNaN(minNum)) {
        filter.salaryMax = { $gte: minNum };
      }
    }

    if (salaryMax !== undefined && salaryMax !== '') {
      const maxNum = Number(salaryMax);
      if (!Number.isNaN(maxNum)) {
        filter.salaryMin = { $lte: maxNum };
      }
    }

    const skip = (Math.max(1, Number(page)) - 1) * Math.min(50, Number(limit));
    const maxLimit = Math.min(50, Number(limit));

    let jobs = await Job.find(filter)
      .populate({
        path: 'company',
        select: 'companyName logo location isVerified verificationStatus industry isSuspended',
      })
      .sort({ createdAt: -1 })
      .lean();

    jobs = jobs.filter((j) => {
      if (!j.company || j.company.isSuspended) return false;
      if (verifiedOnly === 'true' && !j.company.isVerified) return false;
      return true;
    });

    const total = jobs.length;
    const pagedJobs = jobs.slice(skip, skip + maxLimit);

    let appliedMap = new Map();
    let savedSet = new Set();

    if (req.user && req.user.role === 'seeker') {
      const [appliedDocs, savedDocs] = await Promise.all([
        Application.find({ seeker: req.user._id }).select('job status').lean(),
        SavedJob.find({ seeker: req.user._id }).select('job').lean(),
      ]);
      appliedMap = new Map(appliedDocs.map((a) => [a.job.toString(), a.status]));
      savedSet = new Set(savedDocs.map((s) => s.job.toString()));
    }

    const enrichedJobs = pagedJobs.map((job) => ({
      ...job,
      match: req.user && req.user.role === 'seeker' ? calculateJobMatch(req.user, job) : null,
      hasApplied: appliedMap.has(job._id.toString()),
      applicationStatus: appliedMap.get(job._id.toString()) || null,
      isSaved: savedSet.has(job._id.toString()),
    }));

    res.json({
      jobs: enrichedJobs,
      total,
      page: Number(page),
      totalPages: Math.max(1, Math.ceil(total / maxLimit)),
    });
  } catch (err) {
    next(err);
  }
});

// Public Company Profile (protects raw email from scraping unless authenticated user requests contact)
router.get('/companies/:companyId', optionalAuth, async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.companyId).lean();
    if (!company || company.isSuspended) {
      return res.status(404).json({ message: 'Company profile not found.' });
    }

    const activeJobs = await Job.find({ company: company._id, status: 'active' })
      .sort({ createdAt: -1 })
      .lean();

    const safeCompany = {
      _id: company._id,
      companyName: company.companyName,
      logo: company.logo,
      tagline: company.tagline,
      description: company.description,
      industry: company.industry,
      companySize: company.companySize,
      foundedYear: company.foundedYear,
      website: company.website,
      location: company.location,
      phone: req.user ? company.phone : company.phone ? 'Login to view' : '',
      maskedEmail: maskEmail(company.officialEmail),
      // Official contact email revealed only to authenticated users to prevent public scraping & spam
      officialEmail: req.user ? company.officialEmail : null,
      isVerified: company.isVerified,
      verificationStatus: company.verificationStatus,
      verifiedAt: company.verifiedAt,
    };

    res.json({ company: safeCompany, jobs: activeJobs });
  } catch (err) {
    next(err);
  }
});

// Seeker contacts a company securely via Nodemailer
router.post('/companies/:companyId/contact', protect, authorizeRoles('seeker'), async (req, res, next) => {
  try {
    const { subject, message } = req.body;
    if (!subject || !message) {
      return res.status(400).json({ message: 'Subject and message are required.' });
    }

    const company = await Company.findById(req.params.companyId);
    if (!company || company.isSuspended) {
      return res.status(404).json({ message: 'Company not found.' });
    }

    const emailResult = await sendContactCompanyEmail({
      companyEmail: company.officialEmail,
      companyName: company.companyName,
      seekerName: req.user.name,
      seekerEmail: req.user.email,
      subject,
      message,
    });

    await Notification.create({
      recipient: company.user,
      title: `Message from ${req.user.name}`,
      message: `Subject: ${subject} — "${message.slice(0, 120)}${message.length > 120 ? '...' : ''}"`,
      type: 'message',
      link: '/company/dashboard',
    });

    res.json({
      message: 'Your message has been delivered to the company.',
      emailMode: emailResult.mode,
    });
  } catch (err) {
    next(err);
  }
});

// Report a suspicious company or job
router.post('/companies/:companyId/report', protect, authorizeRoles('seeker', 'company'), async (req, res, next) => {
  try {
    const { reason, details, jobId } = req.body;
    if (!reason) {
      return res.status(400).json({ message: 'Please specify a reason for reporting.' });
    }

    const company = await Company.findById(req.params.companyId);
    if (!company) {
      return res.status(404).json({ message: 'Company not found.' });
    }

    const report = await Report.create({
      reporter: req.user._id,
      reportedCompany: company._id,
      reportedJob: jobId || undefined,
      reason,
      details: details || '',
    });

    res.status(201).json({
      message: 'Report submitted. Our admin team will review it shortly.',
      report,
    });
  } catch (err) {
    next(err);
  }
});

// Single job details
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate({
        path: 'company',
        select: 'companyName logo tagline description industry companySize website location isVerified verificationStatus officialEmail',
      })
      .lean();

    if (!job || job.status === 'removed') {
      return res.status(404).json({ message: 'Job not found.' });
    }

    const companySafe = job.company
      ? {
          ...job.company,
          maskedEmail: maskEmail(job.company.officialEmail),
          officialEmail: req.user ? job.company.officialEmail : null,
        }
      : null;

    let hasApplied = false;
    let applicationStatus = null;
    let isSaved = false;
    let match = null;

    if (req.user && req.user.role === 'seeker') {
      match = calculateJobMatch(req.user, job);
      const [appDoc, savedDoc] = await Promise.all([
        Application.findOne({ job: job._id, seeker: req.user._id }).lean(),
        SavedJob.findOne({ job: job._id, seeker: req.user._id }).lean(),
      ]);
      if (appDoc) {
        hasApplied = true;
        applicationStatus = appDoc.status;
      }
      isSaved = Boolean(savedDoc);
    }

    res.json({
      job: {
        ...job,
        company: companySafe,
        match,
        hasApplied,
        applicationStatus,
        isSaved,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
