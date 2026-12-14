/**
 * Transparent Skill, Qualification, and Experience Compatibility Engine
 */

const SKILL_ALIASES = {
  react: 'react.js',
  reactjs: 'react.js',
  'react.js': 'react.js',
  node: 'node.js',
  nodejs: 'node.js',
  'node.js': 'node.js',
  express: 'express.js',
  expressjs: 'express.js',
  'express.js': 'express.js',
  mongo: 'mongodb',
  mongodb: 'mongodb',
  js: 'javascript',
  javascript: 'javascript',
  ts: 'typescript',
  typescript: 'typescript',
  html5: 'html',
  html: 'html',
  css3: 'css',
  css: 'css',
  tailwind: 'tailwind css',
  tailwindcss: 'tailwind css',
  'tailwind css': 'tailwind css',
  next: 'next.js',
  nextjs: 'next.js',
  'next.js': 'next.js',
  postgres: 'postgresql',
  postgresql: 'postgresql',
  py: 'python',
  python: 'python',
  'c++': 'c++',
  cpp: 'c++',
};

const normalizeSkill = (skill = '') => {
  const cleaned = String(skill).trim().toLowerCase();
  return SKILL_ALIASES[cleaned] || cleaned;
};

const normalizeDegreeTokens = (text = '') => {
  return String(text)
    .toLowerCase()
    .replace(/\./g, '')
    .split(/[\s,/()-]+/)
    .filter((t) => t.length > 1 && !['in', 'of', 'and', 'or', 'the', 'degree', 'any'].includes(t));
};

const DEGREE_EQUIVALENTS = {
  btech: ['btech', 'be', 'bachelor', 'engineering', 'computer', 'it', 'cs', 'mca'],
  be: ['be', 'btech', 'bachelor', 'engineering', 'computer', 'it', 'cs'],
  bsc: ['bsc', 'bachelor', 'science', 'computer', 'it'],
  bca: ['bca', 'bachelor', 'computer', 'applications'],
  mca: ['mca', 'master', 'computer', 'applications'],
  mtech: ['mtech', 'me', 'master', 'engineering'],
  mba: ['mba', 'master', 'business'],
  bachelor: ['bachelor', 'btech', 'be', 'bsc', 'bca', 'ba', 'bcom'],
  master: ['master', 'mtech', 'me', 'msc', 'mca', 'mba'],
};

const checkQualificationMatch = (seekerEducation = [], requiredQualifications = []) => {
  if (!requiredQualifications || requiredQualifications.length === 0) {
    return {
      matched: true,
      score: 100,
      reason: 'No specific academic qualification restriction',
    };
  }

  if (!seekerEducation || seekerEducation.length === 0) {
    return {
      matched: false,
      score: 0,
      reason: 'Add your educational qualifications to verify degree compatibility',
    };
  }

  const seekerText = seekerEducation
    .map((edu) => `${edu.degree || ''} ${edu.fieldOfStudy || ''}`)
    .join(' ');
  const seekerTokens = new Set(normalizeDegreeTokens(seekerText));

  // Expand seeker tokens with degree equivalents
  const expandedSeeker = new Set(seekerTokens);
  for (const tok of seekerTokens) {
    if (DEGREE_EQUIVALENTS[tok]) {
      DEGREE_EQUIVALENTS[tok].forEach((eq) => expandedSeeker.add(eq));
    }
  }

  let matchedCount = 0;
  for (const reqQual of requiredQualifications) {
    const reqTokens = normalizeDegreeTokens(reqQual);
    if (reqTokens.length === 0) {
      matchedCount += 1;
      continue;
    }
    const overlap = reqTokens.some((tok) => expandedSeeker.has(tok));
    if (overlap) matchedCount += 1;
  }

  // If any listed qualification option matches (usually listed as alternatives like B.Tech / MCA / BCA)
  const matched = matchedCount > 0;
  const score = matched ? 100 : 25;
  return {
    matched,
    score,
    reason: matched
      ? 'Your educational background matches the required qualifications'
      : `Requires: ${requiredQualifications.join(', ')}`,
  };
};

const calculateJobMatch = (seeker = {}, job = {}) => {
  const seekerSkillsRaw = [
    ...(seeker.technicalSkills || []),
    ...(seeker.softSkills || []),
  ];
  const seekerSkillMap = new Map();
  seekerSkillsRaw.forEach((s) => {
    const norm = normalizeSkill(s);
    if (norm && !seekerSkillMap.has(norm)) seekerSkillMap.set(norm, s);
  });

  const jobSkillsRaw = [
    ...(job.requiredTechnicalSkills || []),
    ...(job.requiredSoftSkills || []),
  ];

  // Deduplicate job skills by normalized key while keeping original display label
  const uniqueJobSkills = [];
  const seenJobKeys = new Set();
  for (const s of jobSkillsRaw) {
    const norm = normalizeSkill(s);
    if (norm && !seenJobKeys.has(norm)) {
      seenJobKeys.add(norm);
      uniqueJobSkills.push({ original: s, norm });
    }
  }

  const matchingSkills = [];
  const missingSkills = [];

  for (const { original, norm } of uniqueJobSkills) {
    if (seekerSkillMap.has(norm)) {
      matchingSkills.push(original);
    } else {
      missingSkills.push(original);
    }
  }

  const skillScore =
    uniqueJobSkills.length > 0
      ? Math.round((matchingSkills.length / uniqueJobSkills.length) * 100)
      : 100;

  const qualResult = checkQualificationMatch(
    seeker.education || [],
    job.requiredQualifications || []
  );

  const seekerExp = Number(seeker.experienceYears || 0);
  const minExp = Number(job.experienceMin || 0);
  const maxExp = Number(job.experienceMax || minExp + 2);

  let expScore = 100;
  let experienceMatch = true;
  if (seekerExp < minExp) {
    experienceMatch = false;
    const gap = minExp - seekerExp;
    expScore = Math.max(20, Math.round(100 - gap * 30));
  } else if (seekerExp > maxExp + 4) {
    expScore = 85;
  }

  // Weighted transparent compatibility formula:
  // 70% Skills Match + 15% Qualification Compatibility + 15% Experience Fit
  const matchScore = Math.min(
    100,
    Math.max(
      0,
      Math.round(skillScore * 0.7 + qualResult.score * 0.15 + expScore * 0.15)
    )
  );

  return {
    matchScore,
    matchingSkills,
    missingSkills,
    qualificationMatch: qualResult.matched,
    qualificationReason: qualResult.reason,
    experienceMatch,
    breakdown: {
      skillScore,
      qualificationScore: qualResult.score,
      experienceScore: expScore,
      weights: { skills: 70, qualification: 15, experience: 15 },
    },
  };
};

module.exports = {
  normalizeSkill,
  calculateJobMatch,
};
