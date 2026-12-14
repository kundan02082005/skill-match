const { GoogleGenAI } = require('@google/genai');

const extractNumberMatch = (text, regex) => {
  const m = text.match(regex);
  return m ? Number(String(m[1]).replace(/,/g, '')) : null;
};

const buildFallbackAdvertisement = (prompt, company = {}) => {
  const lower = prompt.toLowerCase();
  const companyName = company.companyName || 'Our Company';

  // Extract common hints from prompt
  const knownSkills = [
    'HTML', 'CSS', 'JavaScript', 'TypeScript', 'React.js', 'React', 'Next.js',
    'Node.js', 'Express.js', 'MongoDB', 'SQL', 'PostgreSQL', 'Python', 'Java',
    'Tailwind CSS', 'Docker', 'AWS', 'Git', 'REST APIs', 'GraphQL', 'Redux',
  ];
  const detectedTech = knownSkills.filter((skill) =>
    lower.includes(skill.toLowerCase().replace('.js', ''))
  );
  if (lower.includes('mern')) {
    ['MongoDB', 'Express.js', 'React.js', 'Node.js'].forEach((s) => {
      if (!detectedTech.includes(s)) detectedTech.push(s);
    });
  }
  if (detectedTech.length === 0) {
    detectedTech.push('JavaScript', 'React.js', 'Node.js', 'MongoDB');
  }

  let title = 'Software Developer';
  const titleMatch = prompt.match(/for\s+(?:a|an)\s+([A-Za-z0-9\s/+#.-]{3,50}?)(?:\s+in\s+|\s+at\s+|\s+with\s+|[.,]|$)/i);
  if (titleMatch && titleMatch[1]) {
    title = titleMatch[1].trim().replace(/\b\w/g, (c) => c.toUpperCase());
  }

  let location = company.location || 'Pune, India';
  const locMatch = prompt.match(/\bin\s+([A-Z][a-zA-Z\s]{2,30}?)(?:[.,]|$|\s+with|\s+the)/);
  if (locMatch && locMatch[1]) {
    location = locMatch[1].trim();
  }

  let expMin = 1;
  let expMax = 3;
  if (lower.includes('fresher') || lower.includes('0 year')) {
    expMin = 0;
    expMax = 1;
  } else {
    const yrs = extractNumberMatch(lower, /(\d+)\+?\s*(?:year|yr)/i);
    if (yrs !== null) {
      expMin = yrs;
      expMax = yrs + 2;
    } else if (lower.includes('one year')) {
      expMin = 1;
      expMax = 2;
    } else if (lower.includes('two year')) {
      expMin = 2;
      expMax = 4;
    }
  }

  const salaryVal = extractNumberMatch(prompt, /(?:salary(?:\s+is)?|ctc|pay)\s*(?:of|is|:)?\s*(?:rs\.?|inr|₹)?\s*([\d,]+)/i);
  const isYearly = lower.includes('lpa') || lower.includes('annum') || lower.includes('year');
  const salaryMin = salaryVal || 25000;
  const salaryMax = Math.round(salaryMin * 1.2);
  const salaryPeriod = isYearly ? 'yearly' : 'monthly';
  const salaryDisplay = isYearly
    ? `₹${salaryMin.toLocaleString('en-IN')} - ₹${salaryMax.toLocaleString('en-IN')} / year`
    : `₹${salaryMin.toLocaleString('en-IN')} / month`;

  const employmentType = lower.includes('intern')
    ? 'Internship'
    : lower.includes('part-time') || lower.includes('part time')
    ? 'Part-time'
    : lower.includes('remote')
    ? 'Remote'
    : 'Full-time';

  return {
    title,
    companyIntro:
      company.description ||
      `${companyName} is a fast-growing technology-driven organization focused on building scalable digital products and empowering talented engineers.`,
    description: `We are looking for a motivated ${title} to join our engineering team in ${location}. You will collaborate with product managers, designers, and fellow engineers to architect, develop, and maintain high-performance applications using ${detectedTech.join(', ')}.`,
    responsibilities: [
      `Design, develop, and maintain clean, scalable features using ${detectedTech.slice(0, 3).join(', ')}.`,
      'Collaborate with cross-functional teams to define requirements and ship reliable releases.',
      'Write reusable, testable code and participate constructively in code reviews.',
      'Optimize application speed, security, and database queries for production workloads.',
    ],
    requiredQualifications: [
      "Bachelor's degree in Computer Science, IT, Engineering, or equivalent practical experience",
    ],
    requiredTechnicalSkills: detectedTech,
    requiredSoftSkills: ['Problem Solving', 'Team Collaboration', 'Clear Communication'],
    experienceMin: expMin,
    experienceMax: expMax,
    experienceLabel: `${expMin}-${expMax} years`,
    salaryMin,
    salaryMax,
    salaryPeriod,
    salaryDisplay,
    location,
    employmentType,
    applicationInstructions: `Submit your updated resume through Skill Match along with links to your portfolio or GitHub projects. Shortlisted candidates will be contacted via email for a technical discussion.`,
  };
};

const generateJobAdvertisement = async (prompt, company = {}) => {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();

  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    const draft = buildFallbackAdvertisement(prompt, company);
    return {
      advertisement: draft,
      aiSource: 'template_fallback',
      notice:
        'GEMINI_API_KEY is not configured in backend/.env. Generated a structured draft using the local smart template engine; configure GEMINI_API_KEY for live Google Gemini generation.',
    };
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  const systemInstruction = `You are an expert technical recruiter and HR copywriter for Skill Match.
Given a company's recruitment prompt and company profile context, generate a clear, professional, realistic job advertisement as valid JSON ONLY (no markdown fences, no commentary).
Required JSON schema:
{
  "title": "string",
  "companyIntro": "string (2-3 crisp sentences)",
  "description": "string (1 engaging paragraph)",
  "responsibilities": ["string", "string", "... (4 to 6 bullet items)"],
  "requiredQualifications": ["string", "... (1 to 3 items)"],
  "requiredTechnicalSkills": ["string", "..."],
  "requiredSoftSkills": ["string", "... (3 to 4 items)"],
  "experienceMin": number,
  "experienceMax": number,
  "experienceLabel": "string (e.g. '1-3 years')",
  "salaryMin": number,
  "salaryMax": number,
  "salaryPeriod": "monthly" | "yearly",
  "salaryDisplay": "string (formatted nicely, e.g. '₹25,000 / month' or '₹6,00,000 - ₹8,00,000 / year')",
  "location": "string",
  "employmentType": "Full-time" | "Part-time" | "Internship" | "Contract" | "Remote",
  "applicationInstructions": "string"
}`;

  const userContent = `Company Name: ${company.companyName || 'Hiring Company'}
Company Industry: ${company.industry || 'Technology'}
Company Location: ${company.location || 'India'}
Company Description: ${company.description || 'Not provided'}

Recruitment Prompt:
"${prompt}"`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: userContent,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        temperature: 0.5,
      },
    });

    const rawText = response.text || '';
    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();

    const parsed = JSON.parse(cleaned);
    return {
      advertisement: parsed,
      aiSource: 'gemini',
      notice: null,
    };
  } catch (err) {
    console.error('[Gemini Error]', err.message);
    const draft = buildFallbackAdvertisement(prompt, company);
    return {
      advertisement: draft,
      aiSource: 'template_fallback',
      notice: `Gemini API call failed (${err.message}). Provided a structured draft you can edit before publishing.`,
    };
  }
};

module.exports = {
  generateJobAdvertisement,
};
