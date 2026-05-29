import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import AppShell from '../components/AppShell';
import ATSInsightsPanel from '../components/ATSInsightsPanel';
import ImportPreviewModal from '../components/ImportPreviewModal';
import LoadingSpinner from '../components/LoadingSpinner';
import ResumeEditor from '../components/ResumeEditor';
import ResumePreview from '../components/ResumePreview';
import SectionCard from '../components/SectionCard';
import StrengthMeter from '../components/StrengthMeter';
import { aiService } from '../services/aiService';
import { downloadPdf } from '../services/pdfService';
import { resumeService } from '../services/resumeService';
import { calculateATSInsights, calculateStrength } from '../utils/scoring';
import { createEmptyResume, normalizeResume } from '../utils/resume';

const Builder = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [resume, setResume] = useState(createEmptyResume());
  const [loading, setLoading] = useState(Boolean(id && id !== 'new'));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [dirty, setDirty] = useState(false);
  const [autoSaveLabel, setAutoSaveLabel] = useState('Not saved yet');
  const [loadingMap, setLoadingMap] = useState({});
  const [past, setPast] = useState([]);
  const [future, setFuture] = useState([]);
  const [versions, setVersions] = useState([]);
  const [pendingPdfImport, setPendingPdfImport] = useState(null);
  const [aiInsights, setAiInsights] = useState({
    review: '',
    score: '',
    interviewQuestions: '',
    improvements: ''
  });
  const skipDirtyRef = useRef(true);

  const setResumeWithHistory = (updater) => {
    setResume((current) => {
      const next = typeof updater === 'function' ? updater(current) : updater;
      setPast((currentPast) => [...currentPast.slice(-39), current]);
      setFuture([]);
      return next;
    });
  };

  const undo = () => {
    setPast((currentPast) => {
      if (!currentPast.length) {
        return currentPast;
      }

      const previous = currentPast[currentPast.length - 1];
      setFuture((currentFuture) => [resume, ...currentFuture].slice(0, 40));
      setResume(previous);
      return currentPast.slice(0, -1);
    });
  };

  const redo = () => {
    setFuture((currentFuture) => {
      if (!currentFuture.length) {
        return currentFuture;
      }

      const [next, ...remaining] = currentFuture;
      setPast((currentPast) => [...currentPast.slice(-39), resume]);
      setResume(next);
      return remaining;
    });
  };

  useEffect(() => {
    const loadResume = async () => {
      if (!id || id === 'new') {
        setResume(createEmptyResume());
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const data = await resumeService.getById(id);
        setResume(normalizeResume(data));
        if (id && id !== 'new') {
          const history = await resumeService.versions(id);
          setVersions(history);
        }
        setAutoSaveLabel('Loaded saved resume');
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setLoading(false);
      }
    };

    loadResume();
  }, [id]);

  const setFlag = (key, value) => {
    setLoadingMap((current) => ({ ...current, [key]: value }));
  };

  const mergeImportedResume = (currentResume, importedResume = {}) => ({
    ...currentResume,
    personalInfo: {
      ...currentResume.personalInfo,
      ...(importedResume.personalInfo || {})
    },
    skills: importedResume.skills?.length ? importedResume.skills : currentResume.skills,
    projects: importedResume.projects?.length ? importedResume.projects : currentResume.projects,
    experience: importedResume.experience?.length ? importedResume.experience : currentResume.experience,
    education: importedResume.education?.length ? importedResume.education : currentResume.education,
    certifications: importedResume.certifications?.length ? importedResume.certifications : currentResume.certifications
  });

  useEffect(() => {
    if (skipDirtyRef.current) {
      skipDirtyRef.current = false;
      return;
    }

    setDirty(true);
  }, [resume]);

  useEffect(() => {
    if (id === 'new') {
      return undefined;
    }

    const timer = setInterval(async () => {
      if (!dirty || saving) {
        return;
      }

      try {
        const savedResume = await resumeService.update(id, resume);
        setResume(normalizeResume(savedResume));
        setDirty(false);
        setAutoSaveLabel(`Auto-saved at ${new Date().toLocaleTimeString()}`);
      } catch (_error) {
        setAutoSaveLabel('Auto-save failed');
      }
    }, 30000);

    return () => clearInterval(timer);
  }, [id, resume, dirty, saving]);

  const updateSummaryWithAI = async () => {
    try {
      setFlag('summary', true);
      const result = await aiService.summary(resume);
      setResume((current) => ({
        ...current,
        personalInfo: {
          ...current.personalInfo,
          summary: result.text
        }
      }));
    } catch (aiError) {
      setError(aiError.message);
      toast.error(aiError.message);
    } finally {
      setFlag('summary', false);
    }
  };

  const updateObjectiveWithAI = async () => {
    try {
      setFlag('objective', true);
      const result = await aiService.objective(resume);
      setResume((current) => ({
        ...current,
        personalInfo: {
          ...current.personalInfo,
          objective: result.text
        }
      }));
    } catch (aiError) {
      setError(aiError.message);
      toast.error(aiError.message);
    } finally {
      setFlag('objective', false);
    }
  };

  const improveProject = async (index) => {
    try {
      setFlag(`project-${index}`, true);
      const result = await aiService.improveProject(resume.projects[index]);
      setResume((current) => {
        const projects = [...current.projects];
        projects[index] = {
          ...projects[index],
          description: result.text
        };
        return { ...current, projects };
      });
    } catch (aiError) {
      setError(aiError.message);
      toast.error(aiError.message);
    } finally {
      setFlag(`project-${index}`, false);
    }
  };

  const suggestSkills = async () => {
    try {
      setFlag('skills', true);
      const result = await aiService.suggestSkills(resume);
      const parsedSkills = result.text
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean);

      setResume((current) => ({
        ...current,
        skills: parsedSkills.length ? parsedSkills : current.skills
      }));
    } catch (aiError) {
      setError(aiError.message);
      toast.error(aiError.message);
    } finally {
      setFlag('skills', false);
    }
  };

  const runAIInsight = async (key, apiCall) => {
    try {
      setFlag(key, true);
      const result = await apiCall(resume);
      setAiInsights((current) => ({ ...current, [key]: result.text }));
      toast.success('AI insight generated');
    } catch (insightError) {
      setError(insightError.message);
      toast.error(insightError.message);
    } finally {
      setFlag(key, false);
    }
  };

  const importFromGithub = async () => {
    const githubUrl = window.prompt('Enter your GitHub profile URL (for project import):', resume.personalInfo.github || '');

    if (!githubUrl) {
      return;
    }

    try {
      setFlag('importGithub', true);
      const data = await aiService.importGithub({ githubUrl });
      setResumeWithHistory((current) => ({
        ...current,
        projects: data.projects?.length ? data.projects : current.projects,
        personalInfo: {
          ...current.personalInfo,
          github: githubUrl
        }
      }));
      toast.success('GitHub projects imported');
    } catch (importError) {
      toast.error(importError.message);
    } finally {
      setFlag('importGithub', false);
    }
  };

  const importFromLinkedIn = async () => {
    const linkedInUrl = window.prompt('Enter your LinkedIn URL:', resume.personalInfo.linkedIn || '');

    if (!linkedInUrl) {
      return;
    }

    try {
      setFlag('importLinkedIn', true);
      const data = await aiService.importLinkedIn({
        linkedInUrl,
        headline: resume.personalInfo.role,
        about: resume.personalInfo.summary,
        skills: resume.skills.join(', ')
      });
      setAiInsights((current) => ({ ...current, improvements: data.text }));
      setResumeWithHistory((current) => ({
        ...current,
        personalInfo: {
          ...current.personalInfo,
          linkedIn: linkedInUrl
        }
      }));
      toast.success('LinkedIn insights imported to AI panel');
    } catch (importError) {
      toast.error(importError.message);
    } finally {
      setFlag('importLinkedIn', false);
    }
  };

  const exportAsJSON = () => {
    const fileName = `${resume.personalInfo.fullName || 'resume'}.json`;
    const blob = new Blob([JSON.stringify(resume, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success('JSON export started');
  };

  const importFromJSON = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        setResumeWithHistory(normalizeResume(parsed));
        toast.success('Resume JSON imported');
      } catch (_error) {
        toast.error('Invalid JSON file');
      }
    };
    reader.readAsText(file);
  };

  const importFromPDF = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        setFlag('importPdf', true);
        const data = await aiService.importPdf({
          fileName: file.name,
          pdfBase64: reader.result
        });
        setPendingPdfImport(data.extractedResume || null);
        toast.success('PDF parsed. Review and confirm import.');
      } catch (importError) {
        toast.error(importError.message || 'Failed to import PDF');
      } finally {
        setFlag('importPdf', false);
      }
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const applyPendingPdfImport = () => {
    if (!pendingPdfImport) {
      return;
    }

    setResumeWithHistory((current) => mergeImportedResume(current, pendingPdfImport));
    setPendingPdfImport(null);
    toast.success('Imported PDF data applied');
  };

  const cancelPendingPdfImport = () => {
    setPendingPdfImport(null);
    toast('PDF import canceled');
  };

  const restoreVersion = (snapshot) => {
    setResumeWithHistory(normalizeResume(snapshot));
    toast.success('Version restored to editor');
  };

  const saveResume = async () => {
    try {
      setSaving(true);
      setError('');
      const payload = resume;
      const savedResume = id && id !== 'new' ? await resumeService.update(id, payload) : await resumeService.create(payload);
      setResume(normalizeResume(savedResume));
      setAutoSaveLabel(`Saved at ${new Date().toLocaleTimeString()}`);
      setDirty(false);
      toast.success('Resume saved successfully');
      navigate(`/builder/${savedResume._id}`, { replace: true });
    } catch (saveError) {
      setError(saveError.message);
      toast.error(saveError.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPdf = async () => {
    try {
      await downloadPdf('resume-preview', `${resume.personalInfo.fullName || 'resume'}.pdf`);
      if (id && id !== 'new') {
        await resumeService.markDownload(id);
      }
      toast.success('PDF download started');
    } catch (downloadError) {
      setError(downloadError.message);
      toast.error(downloadError.message);
    }
  };

  const subtitle = useMemo(() => {
    if (id && id !== 'new') {
      return 'Edit your existing resume and keep the preview in sync as you type.';
    }

    return 'Create a new resume from scratch, generate AI content, and export a final PDF.';
  }, [id]);

  const strengthScore = useMemo(() => calculateStrength(resume), [resume]);
  const atsInsights = useMemo(() => calculateATSInsights(resume), [resume]);

  if (loading) {
    return (
      <AppShell>
        <LoadingSpinner label="Loading resume builder..." />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <SectionCard title="Resume Builder" description={subtitle}>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={saveResume} className="btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Resume'}
            </button>
            <button type="button" onClick={handleDownloadPdf} className="btn-secondary">
              Download PDF
            </button>
            <button type="button" onClick={exportAsJSON} className="btn-secondary">
              Export JSON
            </button>
            <label className="btn-secondary cursor-pointer">
              Import JSON
              <input type="file" accept="application/json" onChange={importFromJSON} className="hidden" />
            </label>
            <label className="btn-secondary cursor-pointer">
              {loadingMap.importPdf ? 'Importing PDF...' : 'Import PDF'}
              <input type="file" accept="application/pdf" onChange={importFromPDF} className="hidden" disabled={loadingMap.importPdf} />
            </label>
            <button type="button" onClick={undo} className="btn-secondary" disabled={!past.length}>
              Undo
            </button>
            <button type="button" onClick={redo} className="btn-secondary" disabled={!future.length}>
              Redo
            </button>
            <button type="button" onClick={importFromGithub} className="btn-secondary" disabled={loadingMap.importGithub}>
              {loadingMap.importGithub ? 'Importing...' : 'Import GitHub'}
            </button>
            <button type="button" onClick={importFromLinkedIn} className="btn-secondary" disabled={loadingMap.importLinkedIn}>
              {loadingMap.importLinkedIn ? 'Importing...' : 'Import LinkedIn'}
            </button>
            <button type="button" onClick={() => navigate('/dashboard')} className="btn-secondary">
              Back to Dashboard
            </button>
          </div>
          <p className="mt-3 text-xs font-medium uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">{autoSaveLabel}</p>
          {error ? <p className="mt-4 rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300">{error}</p> : null}
        </SectionCard>

        <div className="grid gap-6 lg:grid-cols-3">
          <StrengthMeter value={strengthScore} label="Resume Strength Meter" />
          <StrengthMeter value={atsInsights.score} label="ATS Score Checker" />
          <SectionCard title="Quick AI" description="Generate deeper AI insights for interview and improvement prep.">
            <div className="grid gap-2">
              <button type="button" onClick={() => runAIInsight('review', aiService.review)} className="btn-secondary" disabled={loadingMap.review}>
                {loadingMap.review ? 'Analyzing...' : 'AI Resume Review'}
              </button>
              <button type="button" onClick={() => runAIInsight('score', aiService.score)} className="btn-secondary" disabled={loadingMap.score}>
                {loadingMap.score ? 'Analyzing...' : 'AI Resume Score'}
              </button>
              <button type="button" onClick={() => runAIInsight('interviewQuestions', aiService.interviewQuestions)} className="btn-secondary" disabled={loadingMap.interviewQuestions}>
                {loadingMap.interviewQuestions ? 'Generating...' : 'AI Interview Questions'}
              </button>
              <button type="button" onClick={() => runAIInsight('improvements', aiService.improvements)} className="btn-secondary" disabled={loadingMap.improvements}>
                {loadingMap.improvements ? 'Generating...' : 'AI Improvements'}
              </button>
            </div>
          </SectionCard>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1fr,0.95fr]">
          <ResumeEditor
            resume={resume}
            setResume={setResumeWithHistory}
            onGenerateSummary={updateSummaryWithAI}
            onGenerateObjective={updateObjectiveWithAI}
            onImproveProject={improveProject}
            onSuggestSkills={suggestSkills}
            loadingMap={loadingMap}
          />
          <div className="space-y-6 self-start xl:sticky xl:top-24">
            <ATSInsightsPanel score={atsInsights.score} matched={atsInsights.matched} missing={atsInsights.missing} />
            <SectionCard title="Live Preview" description="This updates instantly while you edit and is formatted for A4 export.">
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="overflow-hidden rounded-[2rem] border border-slate-200 bg-slate-50 p-3 shadow-inner dark:border-slate-800 dark:bg-slate-900">
                <ResumePreview resume={resume} />
              </motion.div>
            </SectionCard>
            {Object.values(aiInsights).some(Boolean) ? (
              <SectionCard title="AI Copilot Insights" description="Generated analysis from your resume content.">
                <div className="space-y-4 text-sm leading-7 text-slate-700 dark:text-slate-200">
                  {aiInsights.review ? <p><span className="font-semibold">Review:</span> {aiInsights.review}</p> : null}
                  {aiInsights.score ? <p><span className="font-semibold">Score:</span> {aiInsights.score}</p> : null}
                  {aiInsights.interviewQuestions ? <p><span className="font-semibold">Interview Questions:</span> {aiInsights.interviewQuestions}</p> : null}
                  {aiInsights.improvements ? <p><span className="font-semibold">Improvements:</span> {aiInsights.improvements}</p> : null}
                </div>
              </SectionCard>
            ) : null}
            {versions.length ? (
              <SectionCard title="Version History" description="Restore a previous resume snapshot to continue editing.">
                <div className="space-y-2">
                  {versions.slice(-8).reverse().map((version, index) => (
                    <button key={`${version.savedAt}-${index}`} type="button" onClick={() => restoreVersion(version.snapshot)} className="btn-secondary w-full justify-between">
                      <span>{new Date(version.savedAt).toLocaleString()}</span>
                      <span>Restore</span>
                    </button>
                  ))}
                </div>
              </SectionCard>
            ) : null}
          </div>
        </div>
      </div>
      <ImportPreviewModal isOpen={Boolean(pendingPdfImport)} importData={pendingPdfImport} onCancel={cancelPendingPdfImport} onApply={applyPendingPdfImport} />
    </AppShell>
  );
};

export default Builder;
