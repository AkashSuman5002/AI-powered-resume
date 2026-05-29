const generateGeminiText = require('../config/gemini');
const pdfParse = require('pdf-parse');

const splitLines = (text = '') =>
  text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

const extractEmail = (text = '') => text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] || '';

const extractPhone = (text = '') => {
  const match = text.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)\d{3}[\s.-]?\d{3,4}/);
  return match?.[0] || '';
};

const extractUrl = (text = '', keyword = '') => {
  const urlMatch = text.match(new RegExp(`https?:\\/\\/(?:www\\.)?[^\\s]*${keyword}[^\\s]*`, 'i'));
  return urlMatch?.[0] || '';
};

const extractSection = (text = '', headings = [], stopHeadings = []) => {
  const allLines = splitLines(text);
  const headingPattern = new RegExp(`^(${headings.join('|')})\\s*:?$`, 'i');
  const stopPattern = new RegExp(`^(${stopHeadings.join('|')})\\s*:?$`, 'i');

  let collecting = false;
  const sectionLines = [];

  for (const line of allLines) {
    if (!collecting && headingPattern.test(line)) {
      collecting = true;
      continue;
    }

    if (collecting && stopPattern.test(line)) {
      break;
    }

    if (collecting) {
      sectionLines.push(line);
    }
  }

  return sectionLines;
};

const splitListItems = (lines = []) => {
  const joined = lines.join(' | ');
  return joined
    .split(/\||•|-|,|;/)
    .map((item) => item.trim())
    .filter(Boolean);
};

const parseProjects = (lines = []) => {
  if (!lines.length) {
    return [];
  }

  const chunks = [];
  let current = [];

  lines.forEach((line) => {
    if (/^[A-Z][A-Za-z0-9\s_.:#/-]{2,}$/.test(line) && current.length >= 2) {
      chunks.push(current);
      current = [line];
      return;
    }

    current.push(line);
  });

  if (current.length) {
    chunks.push(current);
  }

  return chunks
    .map((chunk) => ({
      projectName: chunk[0] || '',
      description: chunk.slice(1).join(' ').trim(),
      technologies: [],
      githubLink: extractUrl(chunk.join(' '), 'github'),
      liveLink: extractUrl(chunk.join(' '), 'http')
    }))
    .filter((project) => project.projectName || project.description);
};

const parseResumeFromText = (text = '') => {
  const lines = splitLines(text);
  const fullText = lines.join(' ');

  const headings = [
    'summary',
    'professional summary',
    'objective',
    'career objective',
    'skills',
    'technical skills',
    'projects',
    'experience',
    'work experience',
    'education',
    'certifications'
  ];

  const firstLine = lines[0] || '';
  const secondLine = lines[1] || '';
  const guessedName = firstLine.length > 2 && firstLine.length < 60 ? firstLine : secondLine;

  const summaryLines = extractSection(text, ['summary', 'professional summary'], headings);
  const objectiveLines = extractSection(text, ['objective', 'career objective'], headings);
  const skillLines = extractSection(text, ['skills', 'technical skills'], headings);
  const projectLines = extractSection(text, ['projects'], headings);
  const experienceLines = extractSection(text, ['experience', 'work experience'], headings);
  const educationLines = extractSection(text, ['education'], headings);
  const certificationLines = extractSection(text, ['certifications'], headings);

  const skills = splitListItems(skillLines).slice(0, 24);

  return {
    personalInfo: {
      fullName: guessedName,
      email: extractEmail(fullText),
      phone: extractPhone(fullText),
      address: '',
      linkedIn: extractUrl(fullText, 'linkedin'),
      github: extractUrl(fullText, 'github'),
      profilePhoto: '',
      summary: summaryLines.join(' ').trim(),
      objective: objectiveLines.join(' ').trim()
    },
    skills,
    projects: parseProjects(projectLines),
    experience: experienceLines.length
      ? [
          {
            title: experienceLines[0] || '',
            company: '',
            startDate: '',
            endDate: '',
            description: experienceLines.slice(1).join(' ').trim()
          }
        ]
      : [],
    education: educationLines.length
      ? [
          {
            degree: educationLines[0] || '',
            college: educationLines[1] || '',
            year: '',
            cgpa: ''
          }
        ]
      : [],
    certifications: splitListItems(certificationLines)
      .slice(0, 8)
      .map((item) => ({ name: item, issuer: '', year: '' }))
  };
};

const generateSummary = async (req, res, next) => {
  try {
    const { personalInfo = {}, skills = [], projects = [], experience = [] } = req.body;
    const prompt = `Write a concise professional summary for a resume. Use this context:\nName: ${personalInfo.fullName || 'Candidate'}\nRole focus: ${personalInfo.role || 'Software Development'}\nSkills: ${skills.join(', ')}\nProjects: ${projects.map((project) => project.projectName).join(', ')}\nExperience: ${experience.map((item) => item.title).join(', ')}`;
    const text = await generateGeminiText({ type: 'summary', prompt });
    res.json({ text });
  } catch (error) {
    next(error);
  }
};

const generateObjective = async (req, res, next) => {
  try {
    const { personalInfo = {}, skills = [], targetRole = 'entry-level software developer' } = req.body;
    const prompt = `Write a strong career objective for a resume. Use this context:\nName: ${personalInfo.fullName || 'Candidate'}\nTarget role: ${targetRole}\nSkills: ${skills.join(', ')}`;
    const text = await generateGeminiText({ type: 'objective', prompt });
    res.json({ text });
  } catch (error) {
    next(error);
  }
};

const improveProjectDescription = async (req, res, next) => {
  try {
    const { projectName = 'Project', description = '', technologies = [] } = req.body;
    const prompt = `Improve this resume project description so it sounds professional, concise, and impact focused.\nProject: ${projectName}\nCurrent description: ${description}\nTechnologies: ${technologies.join(', ')}`;
    const text = await generateGeminiText({ type: 'project', prompt, context: description });
    res.json({ text });
  } catch (error) {
    next(error);
  }
};

const suggestSkills = async (req, res, next) => {
  try {
    const { projects = [] } = req.body;
    const prompt = `Suggest resume skills based on these projects. Return a comma-separated list only. Projects: ${projects.map((project) => `${project.projectName}: ${project.description}`).join(' | ')}`;
    const text = await generateGeminiText({ type: 'skills', prompt });
    res.json({ text });
  } catch (error) {
    next(error);
  }
};

const reviewResume = async (req, res, next) => {
  try {
    const { personalInfo = {}, skills = [], projects = [], experience = [] } = req.body;
    const prompt = `Act as a resume reviewer. Provide concise feedback with bullet points for strengths, weaknesses, and improvement actions.\nName: ${personalInfo.fullName || 'Candidate'}\nSummary: ${personalInfo.summary || 'N/A'}\nSkills: ${skills.join(', ')}\nProjects: ${projects.map((project) => `${project.projectName}: ${project.description}`).join(' | ')}\nExperience: ${experience.map((item) => `${item.title} at ${item.company}`).join(' | ')}`;
    const text = await generateGeminiText({ type: 'review', prompt });
    res.json({ text });
  } catch (error) {
    next(error);
  }
};

const analyzeResumeScore = async (req, res, next) => {
  try {
    const { personalInfo = {}, skills = [], projects = [], experience = [] } = req.body;
    const prompt = `Analyze this resume and return: overall score out of 100, ATS-readiness score out of 100, and top 5 improvements.\nSummary: ${personalInfo.summary || 'N/A'}\nObjective: ${personalInfo.objective || 'N/A'}\nSkills: ${skills.join(', ')}\nProjects: ${projects.map((project) => project.projectName).join(', ')}\nExperience: ${experience.map((item) => item.title).join(', ')}`;
    const text = await generateGeminiText({ type: 'score', prompt });
    res.json({ text });
  } catch (error) {
    next(error);
  }
};

const generateInterviewQuestions = async (req, res, next) => {
  try {
    const { skills = [], projects = [], targetRole = 'Software Engineer' } = req.body;
    const prompt = `Generate 10 interview questions based on this resume for role: ${targetRole}. Include 6 technical and 4 behavioral questions.\nSkills: ${skills.join(', ')}\nProjects: ${projects.map((project) => `${project.projectName}: ${project.description}`).join(' | ')}`;
    const text = await generateGeminiText({ type: 'interview', prompt });
    res.json({ text });
  } catch (error) {
    next(error);
  }
};

const suggestImprovements = async (req, res, next) => {
  try {
    const { personalInfo = {}, projects = [], experience = [] } = req.body;
    const prompt = `Provide specific resume improvement suggestions focused on impact statements, quantified achievements, ATS keywords, and readability.\nSummary: ${personalInfo.summary || 'N/A'}\nProjects: ${projects.map((project) => `${project.projectName}: ${project.description}`).join(' | ')}\nExperience: ${experience.map((item) => `${item.title}: ${item.description}`).join(' | ')}`;
    const text = await generateGeminiText({ type: 'improvements', prompt });
    res.json({ text });
  } catch (error) {
    next(error);
  }
};

const importGithubProjects = async (req, res, next) => {
  try {
    const { githubUrl = '', username = '' } = req.body;
    const resolvedUsername =
      username ||
      githubUrl
        .replace('https://github.com/', '')
        .replace('http://github.com/', '')
        .split('/')[0]
        .trim();

    if (!resolvedUsername) {
      return res.status(400).json({ message: 'GitHub username or profile URL is required' });
    }

    const response = await fetch(`https://api.github.com/users/${resolvedUsername}/repos?per_page=100&sort=updated`);
    const repos = await response.json();

    if (!Array.isArray(repos)) {
      return res.status(404).json({ message: 'Unable to fetch repositories for this GitHub user' });
    }

    const projects = repos
      .filter((repo) => !repo.fork)
      .slice(0, 8)
      .map((repo) => ({
        projectName: repo.name,
        description: repo.description || 'Built and maintained a project repository with practical development workflows.',
        technologies: [repo.language].filter(Boolean),
        githubLink: repo.html_url,
        liveLink: repo.homepage || ''
      }));

    res.json({ username: resolvedUsername, projects });
  } catch (error) {
    next(error);
  }
};

const importLinkedInData = async (req, res, next) => {
  try {
    const { linkedInUrl = '', headline = '', about = '', skills = '' } = req.body;

    if (!linkedInUrl && !headline && !about) {
      return res.status(400).json({ message: 'Provide LinkedIn URL or profile details to import' });
    }

    const prompt = `Create structured resume-ready data from this LinkedIn profile context. Return sections for summary, objective, and top skills as comma separated values.\nLinkedIn URL: ${linkedInUrl || 'N/A'}\nHeadline: ${headline || 'N/A'}\nAbout: ${about || 'N/A'}\nSkills: ${skills || 'N/A'}`;
    const text = await generateGeminiText({ type: 'linkedin', prompt });

    res.json({ text });
  } catch (error) {
    next(error);
  }
};

const importFromPdf = async (req, res, next) => {
  try {
    const { pdfBase64 = '', fileName = 'resume.pdf' } = req.body;

    if (!pdfBase64) {
      return res.status(400).json({ message: 'PDF content is required' });
    }

    const normalizedBase64 = pdfBase64.includes(',') ? pdfBase64.split(',')[1] : pdfBase64;
    const pdfBuffer = Buffer.from(normalizedBase64, 'base64');
    const parsed = await pdfParse(pdfBuffer);
    const text = parsed.text || '';

    if (!text.trim()) {
      return res.status(400).json({ message: 'No readable text found in PDF' });
    }

    const extractedResume = parseResumeFromText(text);

    res.json({
      fileName,
      text,
      extractedResume
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateSummary,
  generateObjective,
  improveProjectDescription,
  suggestSkills,
  reviewResume,
  analyzeResumeScore,
  generateInterviewQuestions,
  suggestImprovements,
  importGithubProjects,
  importLinkedInData,
  importFromPdf
};
