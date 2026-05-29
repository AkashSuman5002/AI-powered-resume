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

const sectionChecks = (resume) => [
  Boolean(resume?.personalInfo?.fullName),
  Boolean(resume?.personalInfo?.email),
  Boolean(resume?.personalInfo?.phone),
  Boolean(resume?.personalInfo?.summary),
  Boolean(resume?.personalInfo?.objective),
  (resume?.skills || []).filter(Boolean).length >= 4,
  (resume?.education || []).some((item) => item.degree && item.college),
  (resume?.projects || []).some((item) => item.projectName && item.description),
  (resume?.experience || []).some((item) => item.title && item.description)
];

export const calculateStrength = (resume) => {
  const checks = sectionChecks(resume);
  const completion = checks.filter(Boolean).length / checks.length;
  const projectScore = Math.min(1, (resume?.projects || []).filter((item) => item.projectName && item.description).length / 2);
  const skillScore = Math.min(1, (resume?.skills || []).filter(Boolean).length / 8);
  const weighted = completion * 0.5 + projectScore * 0.3 + skillScore * 0.2;
  return Math.round(weighted * 100);
};

export const calculateATSInsights = (resume) => {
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

  const matched = KEYWORD_BANK.filter((keyword) => textBlob.includes(keyword));
  const missing = KEYWORD_BANK.filter((keyword) => !matched.includes(keyword));
  const score = Math.round((matched.length / KEYWORD_BANK.length) * 100);

  return {
    score,
    matched,
    missing: missing.slice(0, 8)
  };
};
