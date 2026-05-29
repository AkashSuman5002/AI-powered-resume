const Resume = require('../models/Resume');
const { calculateResumeStrength, calculateATSScore } = require('../utils/resumeScoring');

const buildScorePayload = (resumePayload) => {
  const strengthScore = calculateResumeStrength(resumePayload);
  const ats = calculateATSScore(resumePayload);

  return {
    strengthScore,
    atsScore: ats.score,
    atsKeywords: {
      matched: ats.matchedKeywords,
      missing: ats.missingKeywords
    }
  };
};

const getResumes = async (req, res, next) => {
  try {
    const { q, template } = req.query;
    const filter = { user: req.user._id };

    if (template) {
      filter.template = template;
    }

    if (q) {
      filter.$or = [
        { 'personalInfo.fullName': { $regex: q, $options: 'i' } },
        { 'personalInfo.email': { $regex: q, $options: 'i' } },
        { skills: { $elemMatch: { $regex: q, $options: 'i' } } }
      ];
    }

    const resumes = await Resume.find(filter).sort({ updatedAt: -1 });
    res.json(resumes);
  } catch (error) {
    next(error);
  }
};

const getResumeStats = async (req, res, next) => {
  try {
    const resumes = await Resume.find({ user: req.user._id });
    const totalResumes = resumes.length;
    const totalDownloads = resumes.reduce((acc, resume) => acc + (resume.downloadCount || 0), 0);
    const avgATS = totalResumes ? Math.round(resumes.reduce((acc, resume) => acc + (resume.atsScore || 0), 0) / totalResumes) : 0;

    res.json({
      totalResumes,
      totalDownloads,
      avgATS,
      lastUpdated:
        resumes
          .map((resume) => resume.updatedAt)
          .sort((a, b) => new Date(b) - new Date(a))[0] || null,
      recent: resumes
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
        .slice(0, 5)
    });
  } catch (error) {
    next(error);
  }
};

const getResumeById = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });

    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    res.json(resume);
  } catch (error) {
    next(error);
  }
};

const createResume = async (req, res, next) => {
  try {
    const scorePayload = buildScorePayload(req.body);

    const resume = await Resume.create({
      ...req.body,
      ...scorePayload,
      user: req.user._id,
      versionHistory: [
        {
          snapshot: req.body
        }
      ]
    });

    res.status(201).json(resume);
  } catch (error) {
    next(error);
  }
};

const updateResume = async (req, res, next) => {
  try {
    const existingResume = await Resume.findOne({ _id: req.params.id, user: req.user._id });

    if (!existingResume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    const scorePayload = buildScorePayload(req.body);

    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      {
        $set: {
          ...req.body,
          ...scorePayload
        },
        $push: {
          versionHistory: {
            snapshot: existingResume.toObject()
          }
        }
      },
      { new: true, runValidators: true }
    );

    res.json(resume);
  } catch (error) {
    next(error);
  }
};

const deleteResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOneAndDelete({ _id: req.params.id, user: req.user._id });

    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    res.json({ message: 'Resume deleted successfully' });
  } catch (error) {
    next(error);
  }
};

const duplicateResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });

    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    const duplicatedPayload = {
      ...resume.toObject(),
      _id: undefined,
      createdAt: undefined,
      updatedAt: undefined,
      versionHistory: [],
      personalInfo: {
        ...resume.personalInfo,
        fullName: resume.personalInfo?.fullName ? `${resume.personalInfo.fullName} (Copy)` : 'Untitled Resume (Copy)'
      }
    };

    const copy = await Resume.create({
      ...duplicatedPayload,
      user: req.user._id
    });

    res.status(201).json(copy);
  } catch (error) {
    next(error);
  }
};

const getVersionHistory = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });

    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    res.json(resume.versionHistory || []);
  } catch (error) {
    next(error);
  }
};

const incrementDownloadCount = async (req, res, next) => {
  try {
    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $inc: { downloadCount: 1 } },
      { new: true }
    );

    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    res.json({ downloadCount: resume.downloadCount });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getResumes,
  getResumeStats,
  getResumeById,
  createResume,
  updateResume,
  deleteResume,
  duplicateResume,
  getVersionHistory,
  incrementDownloadCount
};
