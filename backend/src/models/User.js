const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const educationSchema = new mongoose.Schema(
  {
    degree: { type: String, required: true, trim: true },
    fieldOfStudy: { type: String, trim: true, default: '' },
    institution: { type: String, required: true, trim: true },
    startYear: { type: Number },
    endYear: { type: Number },
    grade: { type: String, trim: true, default: '' },
  },
  { _id: true }
);

const experienceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    location: { type: String, trim: true, default: '' },
    startDate: { type: String, trim: true, default: '' },
    endDate: { type: String, trim: true, default: 'Present' },
    description: { type: String, trim: true, default: '' },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ['seeker', 'company', 'admin'],
      required: true,
      default: 'seeker',
    },
    phone: { type: String, trim: true, default: '' },
    headline: { type: String, trim: true, default: '' },
    bio: { type: String, trim: true, default: '', maxlength: 2000 },
    currentLocation: { type: String, trim: true, default: '' },
    preferredLocation: { type: String, trim: true, default: '' },
    experienceYears: { type: Number, default: 0, min: 0, max: 50 },
    technicalSkills: [{ type: String, trim: true }],
    softSkills: [{ type: String, trim: true }],
    education: [educationSchema],
    experiences: [experienceSchema],
    resume: {
      url: { type: String, default: '' },
      originalName: { type: String, default: '' },
      publicId: { type: String, default: '' },
      storageType: { type: String, enum: ['cloudinary', 'local', 'none'], default: 'none' },
      uploadedAt: { type: Date },
    },
    portfolioUrl: { type: String, trim: true, default: '' },
    linkedinUrl: { type: String, trim: true, default: '' },
    githubUrl: { type: String, trim: true, default: '' },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
