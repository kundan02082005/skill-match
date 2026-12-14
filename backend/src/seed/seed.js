require('dotenv').config();
const fs = require('fs');
const path = require('path');
const connectDB = require('../config/db');
const User = require('../models/User');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const VerificationRequest = require('../models/VerificationRequest');
const SavedJob = require('../models/SavedJob');
const Notification = require('../models/Notification');
const Report = require('../models/Report');
const { PRIVATE_UPLOAD_DIR, PUBLIC_UPLOAD_DIR } = require('../services/uploadService');
const { calculateJobMatch } = require('../utils/matchEngine');

const createSamplePdf = (filePath, titleText) => {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const minimalPdf = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length 73 >> stream
BT /F1 18 Tf 72 700 Td (${titleText.replace(/[()]/g, '')}) Tj ET
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000241 00000 n 
0000000364 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
434
%%EOF`;
  fs.writeFileSync(filePath, minimalPdf);
};

const seed = async () => {
  await connectDB();

  console.log('Clearing existing Skill Match collections...');
  await Promise.all([
    User.deleteMany({}),
    Company.deleteMany({}),
    Job.deleteMany({}),
    Application.deleteMany({}),
    VerificationRequest.deleteMany({}),
    SavedJob.deleteMany({}),
    Notification.deleteMany({}),
    Report.deleteMany({}),
  ]);

  // 1. Admin User
  const admin = await User.create({
    name: 'Platform Administrator',
    email: 'admin@skillmatch.in',
    password: 'Password@123',
    role: 'admin',
  });

  // Sample resume file for seeker
  const sampleResumeRel = '/uploads/public/resumes/aarav_sharma_resume.pdf';
  createSamplePdf(
    path.join(PUBLIC_UPLOAD_DIR, 'resumes', 'aarav_sharma_resume.pdf'),
    'Aarav Sharma - MERN Stack Developer Resume'
  );

  // 2. Job Seekers
  const seeker1 = await User.create({
    name: 'Aarav Sharma',
    email: 'aarav@skillmatch.in',
    password: 'Password@123',
    role: 'seeker',
    phone: '+91 98765 43210',
    headline: 'Frontend & MERN Stack Developer',
    bio: 'Passionate web developer building responsive React.js interfaces and MongoDB-backed web applications.',
    currentLocation: 'Pune, India',
    preferredLocation: 'Pune',
    experienceYears: 1,
    technicalSkills: ['HTML', 'CSS', 'JavaScript', 'React.js', 'MongoDB'],
    softSkills: ['Team Collaboration', 'Problem Solving', 'Agile Communication'],
    education: [
      {
        degree: 'B.Tech',
        fieldOfStudy: 'Computer Science and Engineering',
        institution: 'Pune Institute of Computer Technology',
        startYear: 2020,
        endYear: 2024,
        grade: '8.7 CGPA',
      },
    ],
    experiences: [
      {
        title: 'Junior Web Developer',
        company: 'PixelCraft Studio',
        location: 'Pune',
        startDate: '2024-06',
        endDate: 'Present',
        description: 'Developed modular React.js components and integrated REST APIs.',
      },
    ],
    resume: {
      url: sampleResumeRel,
      originalName: 'Aarav_Sharma_Resume.pdf',
      storageType: 'local',
      uploadedAt: new Date(),
    },
    githubUrl: 'https://github.com/aaravsharma-dev',
    linkedinUrl: 'https://linkedin.com/in/aaravsharma-dev',
  });

  const seeker2 = await User.create({
    name: 'Priya Patel',
    email: 'priya@skillmatch.in',
    password: 'Password@123',
    role: 'seeker',
    phone: '+91 98220 11223',
    headline: 'Full Stack Node.js & Cloud Engineer',
    bio: 'Backend-focused full stack developer experienced in Node.js, Express.js, MongoDB, and Docker.',
    currentLocation: 'Bengaluru, India',
    preferredLocation: 'Bengaluru',
    experienceYears: 3,
    technicalSkills: ['JavaScript', 'TypeScript', 'React.js', 'Node.js', 'Express.js', 'MongoDB', 'Docker', 'AWS'],
    softSkills: ['System Design', 'Mentoring', 'Communication'],
    education: [
      {
        degree: 'MCA',
        fieldOfStudy: 'Computer Applications',
        institution: 'NITK Surathkal',
        startYear: 2019,
        endYear: 2022,
        grade: '9.1 CGPA',
      },
    ],
  });

  // 3. Companies (2 Verified, 1 Pending Verification)
  const compUser1 = await User.create({
    name: 'TechNova Solutions Pvt Ltd',
    email: 'hr@technova.in',
    password: 'Password@123',
    role: 'company',
  });

  const company1 = await Company.create({
    user: compUser1._id,
    companyName: 'TechNova Solutions Pvt Ltd',
    officialEmail: 'hr@technova.in',
    tagline: 'Engineering Intelligent Enterprise Software',
    description:
      'TechNova Solutions is a Pune-based product engineering company building cloud-native SaaS platforms for fintech and healthcare enterprises across India.',
    industry: 'Information Technology & SaaS',
    companySize: '51-200 employees',
    foundedYear: 2019,
    website: 'https://technova.example.in',
    location: 'Pune, Maharashtra',
    phone: '+91 20 4852 9000',
    verificationStatus: 'verified',
    isVerified: true,
    verifiedAt: new Date(),
  });

  const compUser2 = await User.create({
    name: 'CloudPeak Systems',
    email: 'careers@cloudpeak.io',
    password: 'Password@123',
    role: 'company',
  });

  const company2 = await Company.create({
    user: compUser2._id,
    companyName: 'CloudPeak Systems',
    officialEmail: 'careers@cloudpeak.io',
    tagline: 'Scalable Data & AI Infrastructure',
    description:
      'CloudPeak Systems builds high-throughput analytics pipelines and modern developer tools from our Bengaluru and Hyderabad hubs.',
    industry: 'Cloud & Data Engineering',
    companySize: '201-500 employees',
    foundedYear: 2017,
    website: 'https://cloudpeak.example.io',
    location: 'Bengaluru, Karnataka',
    phone: '+91 80 4120 7788',
    verificationStatus: 'verified',
    isVerified: true,
    verifiedAt: new Date(),
  });

  const compUser3 = await User.create({
    name: 'NexaWeb Labs',
    email: 'talent@nexaweblabs.com',
    password: 'Password@123',
    role: 'company',
  });

  const company3 = await Company.create({
    user: compUser3._id,
    companyName: 'NexaWeb Labs',
    officialEmail: 'talent@nexaweblabs.com',
    tagline: 'Digital Experiences for Modern Brands',
    description:
      'NexaWeb Labs is a growing digital product studio crafting responsive web apps and e-commerce platforms.',
    industry: 'Web & Digital Product Studio',
    companySize: '11-50 employees',
    foundedYear: 2023,
    website: 'https://nexaweblabs.example.com',
    location: 'Mumbai, Maharashtra',
    phone: '+91 22 6671 3344',
    verificationStatus: 'pending',
    isVerified: false,
  });

  // Create private verification docs for Company 1 (Verified) & Company 3 (Pending)
  const docPath1 = path.join(`company_${company1._id}`, 'technova_incorporation.pdf');
  createSamplePdf(
    path.join(PRIVATE_UPLOAD_DIR, docPath1),
    'Certificate of Incorporation - TechNova Solutions Pvt Ltd'
  );

  const docPath3 = path.join(`company_${company3._id}`, 'nexaweb_gst_cert.pdf');
  createSamplePdf(
    path.join(PRIVATE_UPLOAD_DIR, docPath3),
    'GST Registration Certificate - NexaWeb Labs'
  );

  await VerificationRequest.create([
    {
      company: company1._id,
      submittedBy: compUser1._id,
      documentType: 'Certificate of Incorporation',
      registrationNumber: 'CIN-U72900PN2019PTC184521',
      documents: [
        {
          originalName: 'TechNova_Certificate_of_Incorporation.pdf',
          fileName: 'technova_incorporation.pdf',
          mimeType: 'application/pdf',
          size: 468,
          storageType: 'local',
          urlOrPath: docPath1,
        },
      ],
      notes: 'Registered in Pune ROC.',
      status: 'Verified',
      reviewedBy: admin._id,
      reviewedAt: new Date(),
      adminRemarks: 'MCA registration verified cleanly.',
    },
    {
      company: company3._id,
      submittedBy: compUser3._id,
      documentType: 'GST Registration Certificate',
      registrationNumber: '27AABCN9812K1Z5',
      documents: [
        {
          originalName: 'NexaWeb_GST_Registration.pdf',
          fileName: 'nexaweb_gst_cert.pdf',
          mimeType: 'application/pdf',
          size: 452,
          storageType: 'local',
          urlOrPath: docPath3,
        },
      ],
      notes: 'Submitted Maharashtra GST certificate for verification badge.',
      status: 'Pending',
    },
  ]);

  // 4. Jobs
  const jobs = await Job.create([
    {
      company: company1._id,
      postedBy: compUser1._id,
      title: 'MERN Stack Developer',
      companyIntro:
        'TechNova Solutions is building next-generation SaaS products in Pune with a collaborative agile engineering team.',
      description:
        'We are seeking a MERN Stack Developer to build scalable, responsive web applications using MongoDB, Express.js, React.js, and Node.js. You will own end-to-end feature delivery and collaborate closely with product designers.',
      responsibilities: [
        'Build modular user interfaces with React.js, HTML, CSS, and Tailwind CSS.',
        'Design RESTful APIs using Node.js and Express.js.',
        'Model schemas and optimize queries in MongoDB.',
        'Write clean, maintainable code with peer code reviews.',
      ],
      requiredQualifications: ['B.Tech', 'BCA', 'MCA', 'Computer Science'],
      requiredTechnicalSkills: [
        'HTML',
        'CSS',
        'JavaScript',
        'React.js',
        'Node.js',
        'Express.js',
        'MongoDB',
      ],
      requiredSoftSkills: ['Problem Solving', 'Team Collaboration', 'Communication'],
      experienceMin: 1,
      experienceMax: 3,
      experienceLabel: '1-3 years',
      salaryMin: 25000,
      salaryMax: 38000,
      salaryPeriod: 'monthly',
      salaryDisplay: '₹25,000 - ₹38,000 / month',
      location: 'Pune, India',
      employmentType: 'Full-time',
      applicationDeadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      vacancies: 3,
      applicationInstructions: 'Apply with your updated resume and GitHub project links.',
      aiGenerated: true,
      status: 'active',
      applicantsCount: 1,
    },
    {
      company: company1._id,
      postedBy: compUser1._id,
      title: 'Frontend React.js Engineer',
      companyIntro: 'Join TechNova UI engineering team crafting fast SaaS dashboards.',
      description:
        'Design and build modern responsive frontends with React.js, Tailwind CSS, and clean state management.',
      responsibilities: [
        'Translate Figma wireframes into accessible React components.',
        'Optimize rendering performance and bundle size.',
        'Integrate frontend modules with RESTful endpoints.',
      ],
      requiredQualifications: ['B.Tech', 'B.Sc Computer Science', 'BCA'],
      requiredTechnicalSkills: ['HTML', 'CSS', 'JavaScript', 'React.js', 'Tailwind CSS', 'Git'],
      requiredSoftSkills: ['Attention to Detail', 'Communication'],
      experienceMin: 0,
      experienceMax: 2,
      experienceLabel: '0-2 years',
      salaryMin: 22000,
      salaryMax: 32000,
      salaryPeriod: 'monthly',
      salaryDisplay: '₹22,000 - ₹32,000 / month',
      location: 'Pune, India',
      employmentType: 'Full-time',
      applicationDeadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
      vacancies: 2,
      status: 'active',
    },
    {
      company: company2._id,
      postedBy: compUser2._id,
      title: 'Backend Node.js & Cloud Developer',
      companyIntro: 'CloudPeak Systems powers high-scale analytics infrastructure.',
      description:
        'Architect reliable microservices using Node.js, Express.js, TypeScript, MongoDB, and Docker on AWS.',
      responsibilities: [
        'Build high-throughput API gateways and worker services.',
        'Implement JWT security, rate limiting, and observability.',
        'Containerize services using Docker.',
      ],
      requiredQualifications: ['B.Tech', 'MCA', 'M.Tech'],
      requiredTechnicalSkills: ['Node.js', 'Express.js', 'TypeScript', 'MongoDB', 'Docker', 'AWS'],
      requiredSoftSkills: ['System Design', 'Ownership'],
      experienceMin: 2,
      experienceMax: 5,
      experienceLabel: '2-5 years',
      salaryMin: 800000,
      salaryMax: 1200000,
      salaryPeriod: 'yearly',
      salaryDisplay: '₹8,00,000 - ₹12,00,000 / year',
      location: 'Bengaluru, India',
      employmentType: 'Full-time',
      applicationDeadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
      vacancies: 2,
      status: 'active',
    },
    {
      company: company2._id,
      postedBy: compUser2._id,
      title: 'Data Analyst Intern',
      companyIntro: 'Learn data modeling and dashboarding alongside CloudPeak senior analysts.',
      description:
        'Work with SQL, Python, and visualization tools to uncover actionable business metrics.',
      responsibilities: [
        'Clean and transform structured datasets using Python and SQL.',
        'Build weekly KPI reports for product leadership.',
      ],
      requiredQualifications: ['B.Tech', 'B.Sc', 'BCA', 'MCA'],
      requiredTechnicalSkills: ['Python', 'SQL', 'Excel', 'Data Visualization'],
      requiredSoftSkills: ['Analytical Thinking', 'Communication'],
      experienceMin: 0,
      experienceMax: 1,
      experienceLabel: '0-1 years (Fresher / Intern)',
      salaryMin: 18000,
      salaryMax: 22000,
      salaryPeriod: 'monthly',
      salaryDisplay: '₹18,000 - ₹22,000 / month',
      location: 'Remote',
      employmentType: 'Internship',
      applicationDeadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
      vacancies: 4,
      status: 'active',
    },
    {
      company: company3._id,
      postedBy: compUser3._id,
      title: 'Junior Full Stack Web Developer',
      companyIntro: 'NexaWeb Labs delivers high-impact digital platforms for emerging startups.',
      description:
        'Collaborate in a fast-paced studio building responsive web apps with React, Node.js, and MongoDB.',
      responsibilities: [
        'Develop client-facing React pages and backend APIs.',
        'Deploy and test web applications across staging environments.',
      ],
      requiredQualifications: ['Any Graduate', 'B.Tech', 'BCA'],
      requiredTechnicalSkills: ['HTML', 'CSS', 'JavaScript', 'React.js', 'Node.js', 'MongoDB'],
      requiredSoftSkills: ['Adaptability', 'Problem Solving'],
      experienceMin: 0,
      experienceMax: 2,
      experienceLabel: '0-2 years',
      salaryMin: 20000,
      salaryMax: 30000,
      salaryPeriod: 'monthly',
      salaryDisplay: '₹20,000 - ₹30,000 / month',
      location: 'Mumbai, India',
      employmentType: 'Full-time',
      applicationDeadline: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000),
      vacancies: 2,
      status: 'active',
    },
  ]);

  // 5. Sample Application (Priya applied to MERN Stack Developer at TechNova)
  const priyaMatch = calculateJobMatch(seeker2, jobs[0]);
  await Application.create({
    job: jobs[0]._id,
    seeker: seeker2._id,
    company: company1._id,
    resumeName: 'Priya_Patel_Resume.pdf',
    coverLetter: 'Excited to contribute my 3 years of MERN and cloud experience to TechNova.',
    matchScore: priyaMatch.matchScore,
    matchingSkills: priyaMatch.matchingSkills,
    missingSkills: priyaMatch.missingSkills,
    qualificationMatch: priyaMatch.qualificationMatch,
    status: 'Shortlisted',
    statusHistory: [
      { status: 'Applied', note: 'Submitted application' },
      { status: 'Shortlisted', note: 'Strong MERN & backend architecture background' },
    ],
  });

  // 6. Sample Saved Job for Aarav
  await SavedJob.create({
    seeker: seeker1._id,
    job: jobs[1]._id,
  });

  // 7. Notifications
  await Notification.create([
    {
      recipient: seeker1._id,
      title: 'Top AI Job Match Found!',
      message: 'Frontend React.js Engineer at TechNova Solutions matches your profile.',
      type: 'job',
      link: '/seeker/dashboard',
    },
    {
      recipient: compUser1._id,
      title: 'Company Verification Approved!',
      message: 'TechNova Solutions Pvt Ltd is now displaying a blue Verified badge.',
      type: 'verification',
      link: '/company/dashboard/verification',
    },
    {
      recipient: admin._id,
      title: 'Pending Verification Review',
      message: 'NexaWeb Labs submitted a GST Registration Certificate for review.',
      type: 'verification',
      link: '/admin/dashboard/verifications',
    },
  ]);

  // 8. Sample Report for Admin Review
  await Report.create({
    reporter: seeker1._id,
    reportedCompany: company3._id,
    reportedJob: jobs[4]._id,
    reason: 'Unverified Company Inquiry',
    details: 'Requested clarity on whether NexaWeb Labs business verification is still pending.',
    status: 'Open',
  });

  console.log('\nSeed completed successfully!');
  console.log('--- Demo Credentials ---');
  console.log('Job Seeker 1 : aarav@skillmatch.in / Password@123');
  console.log('Job Seeker 2 : priya@skillmatch.in / Password@123');
  console.log('Company (Verified)   : hr@technova.in / Password@123');
  console.log('Company (Pending)    : talent@nexaweblabs.com / Password@123');
  console.log('Admin                : admin@skillmatch.in / Password@123');
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
