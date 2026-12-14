const express = require('express');
const validator = require('validator');
const User = require('../models/User');
const Company = require('../models/Company');
const Notification = require('../models/Notification');
const { generateToken, protect } = require('../middleware/auth');

const router = express.Router();

const formatAuthUser = (user, company = null) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  headline: user.headline,
  currentLocation: user.currentLocation,
  preferredLocation: user.preferredLocation,
  experienceYears: user.experienceYears,
  technicalSkills: user.technicalSkills,
  softSkills: user.softSkills,
  education: user.education,
  experiences: user.experiences,
  resume: user.resume,
  company: company
    ? {
        _id: company._id,
        companyName: company.companyName,
        officialEmail: company.officialEmail,
        logo: company.logo,
        location: company.location,
        verificationStatus: company.verificationStatus,
        isVerified: company.isVerified,
        isSuspended: company.isSuspended,
      }
    : null,
});

// Job Seeker Registration
router.post('/seeker/register', async (req, res, next) => {
  try {
    const { name, email, password, preferredLocation } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (!validator.isEmail(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: 'seeker',
      preferredLocation: preferredLocation || '',
    });

    await Notification.create({
      recipient: user._id,
      title: 'Welcome to Skill Match!',
      message: 'Complete your skills, education, and resume to unlock AI job recommendations.',
      type: 'system',
      link: '/seeker/dashboard/profile',
    });

    const token = generateToken(user);
    res.status(201).json({
      token,
      user: formatAuthUser(user),
    });
  } catch (err) {
    next(err);
  }
});

// Job Seeker Login
router.post('/seeker/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    if (user.role !== 'seeker') {
      return res.status(403).json({
        message: `This email belongs to a ${user.role} account. Please use the ${user.role} login portal.`,
      });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: 'Your account has been deactivated.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = generateToken(user);
    res.json({ token, user: formatAuthUser(user) });
  } catch (err) {
    next(err);
  }
});

// Company Registration
router.post('/company/register', async (req, res, next) => {
  try {
    const { companyName, officialEmail, password, location, industry } = req.body;

    if (!companyName || !officialEmail || !password) {
      return res
        .status(400)
        .json({ message: 'Company name, official email, and password are required.' });
    }
    if (!validator.isEmail(officialEmail)) {
      return res.status(400).json({ message: 'Please enter a valid official email address.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const existing = await User.findOne({ email: officialEmail.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name: companyName,
      email: officialEmail.toLowerCase(),
      password,
      role: 'company',
    });

    const company = await Company.create({
      user: user._id,
      companyName,
      officialEmail: officialEmail.toLowerCase(),
      location: location || '',
      industry: industry || 'Technology & Software',
      verificationStatus: 'not_submitted',
      isVerified: false,
    });

    await Notification.create({
      recipient: user._id,
      title: 'Welcome to Skill Match Employer Portal',
      message:
        'Complete your company profile and upload business registration documents to apply for a Verified badge.',
      type: 'verification',
      link: '/company/dashboard/verification',
    });

    const token = generateToken(user);
    res.status(201).json({
      token,
      user: formatAuthUser(user, company),
    });
  } catch (err) {
    next(err);
  }
});

// Company Login
router.post('/company/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Official email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    if (user.role !== 'company') {
      return res.status(403).json({
        message: `This email belongs to a ${user.role} account. Please use the ${user.role} login portal.`,
      });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: 'This company account has been deactivated.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const company = await Company.findOne({ user: user._id });
    const token = generateToken(user);
    res.json({ token, user: formatAuthUser(user, company) });
  } catch (err) {
    next(err);
  }
});

// Admin Login
router.post('/admin/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || user.role !== 'admin') {
      return res.status(401).json({ message: 'Invalid administrator credentials.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid administrator credentials.' });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = generateToken(user);
    res.json({ token, user: formatAuthUser(user) });
  } catch (err) {
    next(err);
  }
});

// Current authenticated user profile
router.get('/me', protect, async (req, res, next) => {
  try {
    let company = null;
    if (req.user.role === 'company') {
      company = await Company.findOne({ user: req.user._id });
    }
    res.json({ user: formatAuthUser(req.user, company) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
