export const createEmptyResume = () => ({
  personalInfo: {
    fullName: '',
    email: '',
    phone: '',
    address: '',
    linkedIn: '',
    github: '',
    profilePhoto: '',
    summary: '',
    objective: ''
  },
  education: [
    {
      degree: '',
      college: '',
      year: '',
      cgpa: ''
    }
  ],
  skills: [''],
  projects: [
    {
      projectName: '',
      description: '',
      technologies: [''],
      githubLink: '',
      liveLink: ''
    }
  ],
  experience: [
    {
      title: '',
      company: '',
      startDate: '',
      endDate: '',
      description: ''
    }
  ],
  certifications: [
    {
      name: '',
      issuer: '',
      year: ''
    }
  ],
  template: 'modern',
  themeColor: 'sky',
  sectionOrder: ['personal', 'education', 'skills', 'projects', 'experience', 'certifications'],
  strengthScore: 0,
  atsScore: 0,
  atsKeywords: {
    matched: [],
    missing: []
  }
});

export const normalizeResume = (resume = {}) => ({
  _id: resume._id,
  personalInfo: {
    ...createEmptyResume().personalInfo,
    ...(resume.personalInfo || {})
  },
  education: resume.education?.length ? resume.education : createEmptyResume().education,
  skills: resume.skills?.length ? resume.skills : createEmptyResume().skills,
  projects: resume.projects?.length ? resume.projects : createEmptyResume().projects,
  experience: resume.experience?.length ? resume.experience : createEmptyResume().experience,
  certifications: resume.certifications?.length ? resume.certifications : createEmptyResume().certifications,
  template: resume.template || 'modern',
  themeColor: resume.themeColor || 'sky',
  sectionOrder: resume.sectionOrder?.length ? resume.sectionOrder : createEmptyResume().sectionOrder,
  strengthScore: resume.strengthScore || 0,
  atsScore: resume.atsScore || 0,
  atsKeywords: resume.atsKeywords || { matched: [], missing: [] },
  updatedAt: resume.updatedAt
});
