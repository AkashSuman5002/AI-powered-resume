import React from 'react';

const ATSInsightsPanel = ({ score = 0, matched = [], missing = [] }) => (
  <div className="surface p-5">
    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">ATS Checker</h3>
    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Track parser-friendly content and missing keywords.</p>

    <div className="mt-4 rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">ATS Score</p>
        <p className="text-xl font-bold text-slate-900 dark:text-white">{score}%</p>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <div className="h-full rounded-full bg-violet-500 transition-all duration-500" style={{ width: `${Math.max(5, score)}%` }} />
      </div>
    </div>

    <div className="mt-4 space-y-3">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-600 dark:text-emerald-400">Matched Keywords</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {matched.length ? matched.map((item) => <span key={item} className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">{item}</span>) : <span className="text-sm text-slate-500">No keyword matches yet.</span>}
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-600 dark:text-amber-400">Suggested Keywords</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {missing.length ? missing.map((item) => <span key={item} className="rounded-full bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-700 dark:text-amber-300">{item}</span>) : <span className="text-sm text-slate-500">Great coverage.</span>}
        </div>
      </div>
    </div>
  </div>
);

export default ATSInsightsPanel;
