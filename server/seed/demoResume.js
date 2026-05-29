const demoResume = {
  personalInfo: {
    fullName: 'Aarav Sharma',
    email: 'aarav.sharma@email.com',
    phone: '+91 98765 43210',
    address: 'Bengaluru, India',
    linkedIn: 'https://linkedin.com/in/aaravsharma',
    github: 'https://github.com/aaravsharma',
    profilePhoto: '',
    summary:
      'Computer science graduate with hands-on experience building responsive web apps and a strong focus on clean user experiences, scalable APIs, and practical problem solving.',
    objective:
      'To contribute to a product team where I can build reliable web applications, strengthen my full-stack skills, and create real value for users.'
  },
  education: [
    {
      degree: 'B.Tech in Computer Science',
      college: 'National Institute of Technology',
      year: '2024',
      cgpa: '8.6'
    }
  ],
  skills: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JavaScript', 'Tailwind CSS', 'REST APIs', 'Git'],
  projects: [
    {
      projectName: 'AI Resume Builder',
      description:
        'Built a full-stack resume builder with live template previews, AI-generated summaries, and one-click PDF export to help users create polished resumes quickly.',
      technologies: ['React', 'Node.js', 'MongoDB', 'Gemini API'],
      githubLink: 'https://github.com/aaravsharma/ai-resume-builder',
      liveLink: 'https://example.com'
    }
  ],
  experience: [
    {
      title: 'Frontend Intern',
      company: 'TechWave Studio',
      startDate: 'Jun 2024',
      endDate: 'Aug 2024',
      description:
        'Worked with designers and backend developers to ship responsive UI features, improve page performance, and refine reusable component patterns.'
    }
  ],
  certifications: [
    {
      name: 'Full Stack Web Development',
      issuer: 'Coursera',
      year: '2024'
    }
  ],
  template: 'modern'
};

module.exports = demoResume;
