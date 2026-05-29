const KEYWORD_BANK = [
  'react',
  'node',
  'express',
  'mongodb',
  'javascript',
  'typescript',
  'rest',
  'api',
  'git',
  'testing',
  'css',
  'html',
  'tailwind',
  'aws',
  'docker'
];

const getSectionCompletion = (resume) => {
  const checks = [
    Boolean(resume?.personalInfo?.fullName),
    Boolean(resume?.personalInfo?.email),
    Boolean(resume?.personalInfo?.phone),
    Boolean(resume?.personalInfo?.summary),
    Boolean(resume?.personalInfo?.objective),
    (resume?.skills || []).filter(Boolean).length >= 4,
    (resume?.education || []).some((item) => item.degree && item.college),
    (resume?.projects || []).some((item) => item.projectName && item.description),
    (resume?.experience || []).some((item) => item.title && item.description),
    (resume?.certifications || []).some((item) => item.name && item.issuer)
  ];

  return checks.filter(Boolean).length / checks.length;
};

const calculateResumeStrength = (resume) => {
  const completion = getSectionCompletion(resume);
  const projects = (resume?.projects || []).filter((item) => item.projectName && item.description).length;
  const skills = (resume?.skills || []).filter(Boolean).length;
  const hasLinks = Boolean(resume?.personalInfo?.linkedIn) && Boolean(resume?.personalInfo?.github);

  const projectScore = Math.min(1, projects / 2);
  const skillScore = Math.min(1, skills / 8);
  const linkScore = hasLinks ? 1 : 0;

  const weighted = completion * 0.45 + projectScore * 0.2 + skillScore * 0.2 + linkScore * 0.15;
  return Math.round(weighted * 100);
};

const calculateATSScore = (resume) => {
  const textBlob = [
    resume?.personalInfo?.summary,
    resume?.personalInfo?.objective,
    ...(resume?.skills || []),
    ...(resume?.projects || []).map((item) => item.description),
    ...(resume?.experience || []).map((item) => item.description)
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const matches = KEYWORD_BANK.filter((keyword) => textBlob.includes(keyword));
  const keywordCoverage = matches.length / KEYWORD_BANK.length;
  const sectionCompletion = getSectionCompletion(resume);

  const score = Math.round((keywordCoverage * 0.6 + sectionCompletion * 0.4) * 100);

  return {
    score,
    matchedKeywords: matches,
    missingKeywords: KEYWORD_BANK.filter((keyword) => !matches.includes(keyword)).slice(0, 8)
  };
};

module.exports = {
  calculateResumeStrength,
  calculateATSScore
};
