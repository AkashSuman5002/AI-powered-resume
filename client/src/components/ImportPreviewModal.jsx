import React from 'react';

const ImportPreviewModal = ({ isOpen, importData, onCancel, onApply }) => {
  if (!isOpen || !importData) {
    return null;
  }

  const { personalInfo = {}, skills = [], projects = [], experience = [], education = [], certifications = [] } = importData;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/70 p-4">
      <div className="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Review Imported PDF Data</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Confirm this extracted data before replacing your current fields.</p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 p-3 dark:border-slate-700">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Name</p>
            <p className="mt-1 text-sm text-slate-800 dark:text-slate-200">{personalInfo.fullName || 'Not detected'}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 p-3 dark:border-slate-700">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Email</p>
            <p className="mt-1 text-sm text-slate-800 dark:text-slate-200 break-all">{personalInfo.email || 'Not detected'}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 p-3 dark:border-slate-700">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Phone</p>
            <p className="mt-1 text-sm text-slate-800 dark:text-slate-200">{personalInfo.phone || 'Not detected'}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 p-3 dark:border-slate-700">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">LinkedIn / GitHub</p>
            <p className="mt-1 text-sm text-slate-800 dark:text-slate-200 break-all">{personalInfo.linkedIn || '—'} | {personalInfo.github || '—'}</p>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <StatCard label="Skills" value={skills.length} />
          <StatCard label="Projects" value={projects.length} />
          <StatCard label="Experience Items" value={experience.length} />
          <StatCard label="Education Items" value={education.length} />
          <StatCard label="Certifications" value={certifications.length} />
        </div>

        <div className="mt-5 flex justify-end gap-3">
          <button type="button" onClick={onCancel} className="btn-secondary">
            Cancel
          </button>
          <button type="button" onClick={onApply} className="btn-primary">
            Apply Imported Data
          </button>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ label, value }) => (
  <div className="rounded-2xl border border-slate-200 p-3 dark:border-slate-700">
    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{label}</p>
    <p className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
  </div>
);

export default ImportPreviewModal;