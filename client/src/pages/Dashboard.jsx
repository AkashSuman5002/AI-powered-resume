import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import AppShell from '../components/AppShell';
import LoadingSkeleton from '../components/LoadingSkeleton';
import SectionCard from '../components/SectionCard';
import { resumeService } from '../services/resumeService';

const Dashboard = () => {
  const [resumes, setResumes] = useState([]);
  const [stats, setStats] = useState({ totalResumes: 0, totalDownloads: 0, avgATS: 0, lastUpdated: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [templateFilter, setTemplateFilter] = useState('all');
  const navigate = useNavigate();

  const loadResumes = async () => {
    try {
      setLoading(true);
      const data = await resumeService.list({
        q: search || undefined,
        template: templateFilter === 'all' ? undefined : templateFilter
      });
      const statsData = await resumeService.stats();
      setResumes(data);
      setStats(statsData);
    } catch (loadError) {
      setError(loadError.message);
      toast.error(loadError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResumes();
  }, [search, templateFilter]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this resume?')) {
      return;
    }

    await resumeService.remove(id);
    toast.success('Resume deleted');
    loadResumes();
  };

  const handleDuplicate = async (id) => {
    try {
      await resumeService.duplicate(id);
      toast.success('Resume duplicated');
      loadResumes();
    } catch (duplicateError) {
      toast.error(duplicateError.message);
    }
  };

  const templateOptions = useMemo(() => ['all', ...new Set(resumes.map((item) => item.template))], [resumes]);

  const statsCards = [
    { label: 'Total Resumes', value: stats.totalResumes },
    { label: 'Total Downloads', value: stats.totalDownloads },
    { label: 'Average ATS', value: `${stats.avgATS}%` },
    { label: 'Last Updated', value: stats.lastUpdated ? new Date(stats.lastUpdated).toLocaleDateString() : 'N/A' }
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statsCards.map((card) => (
            <motion.div key={card.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="surface p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400">{card.label}</p>
              <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">{card.value}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.2fr,0.8fr]">
        <SectionCard
          title="Resume Dashboard"
          description="Manage your saved resumes, create a new version, or edit an existing draft."
          className="min-h-[420px]"
        >
          <div className="mb-4 grid gap-3 md:grid-cols-[1fr,auto,auto]">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, email, or skill"
              className="input-base mt-0"
            />
            <select value={templateFilter} onChange={(event) => setTemplateFilter(event.target.value)} className="input-base mt-0">
              {templateOptions.map((option) => (
                <option key={option} value={option}>
                  {option === 'all' ? 'All templates' : option}
                </option>
              ))}
            </select>
            <button type="button" onClick={loadResumes} className="btn-secondary">
              Refresh
            </button>
          </div>

          <div className="mb-6 flex flex-wrap gap-3">
            <Link to="/builder/new" className="btn-primary">
              Create Resume
            </Link>
          </div>

          {loading ? <LoadingSkeleton rows={5} /> : null}
          {error ? <p className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300">{error}</p> : null}

          {!loading && !error && resumes.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 px-6 py-12 text-center text-slate-500 dark:border-slate-700 dark:text-slate-400">
              <p className="text-lg font-semibold text-slate-900 dark:text-white">No resumes yet</p>
              <p className="mt-2">Create your first resume to start using AI summaries and template previews.</p>
            </div>
          ) : null}

          <div className="space-y-4">
            {resumes.map((resume, index) => (
              <motion.div key={resume._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }} className="rounded-3xl border border-slate-200 p-4 transition hover:border-sky-300 hover:shadow-lg dark:border-slate-800 dark:hover:border-sky-500/50">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                      {resume.personalInfo?.fullName || 'Untitled resume'}
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {resume.personalInfo?.email || 'No email'} | Template: {resume.template} | ATS: {resume.atsScore || 0}%
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => navigate(`/builder/${resume._id}`)} className="btn-secondary">
                      Edit
                    </button>
                    <button type="button" onClick={() => handleDuplicate(resume._id)} className="btn-secondary">
                      Duplicate
                    </button>
                    <button type="button" onClick={() => handleDelete(resume._id)} className="btn-secondary">
                      Delete
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Project highlights" description="Use these points in your Loom demo and README.">
          <ul className="space-y-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
            <li>Track ATS score, strength score, and resume analytics in one place.</li>
            <li>Use AI review, interview questions, and improvement suggestions.</li>
            <li>Duplicate and version resumes for safer editing workflows.</li>
            <li>Search and filter resumes by template and content quickly.</li>
          </ul>
          <Link to="/builder/new" className="btn-primary mt-6">
            Start Building
          </Link>
        </SectionCard>
      </div>
      </div>
    </AppShell>
  );
};

export default Dashboard;
