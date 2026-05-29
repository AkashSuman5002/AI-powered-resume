const mongoose = require('mongoose');

const educationSchema = new mongoose.Schema(
  {
    degree: String,
    college: String,
    year: String,
    cgpa: String
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    projectName: String,
    description: String,
    technologies: [String],
    githubLink: String,
    liveLink: String
  },
  { _id: false }
);

const experienceSchema = new mongoose.Schema(
  {
    title: String,
    company: String,
    startDate: String,
    endDate: String,
    description: String
  },
  { _id: false }
);

const certificationSchema = new mongoose.Schema(
  {
    name: String,
    issuer: String,
    year: String
  },
  { _id: false }
);

const versionSchema = new mongoose.Schema(
  {
    snapshot: { type: mongoose.Schema.Types.Mixed },
    savedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    personalInfo: {
      fullName: String,
      email: String,
      phone: String,
      address: String,
      linkedIn: String,
      github: String,
      profilePhoto: String,
      summary: String,
      objective: String
    },
    education: [educationSchema],
    skills: [String],
    projects: [projectSchema],
    experience: [experienceSchema],
    certifications: [certificationSchema],
    template: {
      type: String,
      default: 'modern'
    },
    sectionOrder: {
      type: [String],
      default: ['personal', 'education', 'skills', 'projects', 'experience', 'certifications']
    },
    themeColor: {
      type: String,
      default: 'sky'
    },
    downloadCount: {
      type: Number,
      default: 0
    },
    strengthScore: {
      type: Number,
      default: 0
    },
    atsScore: {
      type: Number,
      default: 0
    },
    atsKeywords: {
      matched: {
        type: [String],
        default: []
      },
      missing: {
        type: [String],
        default: []
      }
    },
    versionHistory: {
      type: [versionSchema],
      default: []
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Resume', resumeSchema);
