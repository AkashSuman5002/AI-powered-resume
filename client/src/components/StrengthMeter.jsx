import React from 'react';

const getStrengthColor = (value) => {
  if (value >= 80) return 'bg-emerald-500';
  if (value >= 60) return 'bg-sky-500';
  if (value >= 40) return 'bg-amber-500';
  return 'bg-rose-500';
};

const StrengthMeter = ({ value = 0, label = 'Resume Strength' }) => (
  <div className="rounded-2xl border border-slate-200 bg-white/80 p-4 dark:border-slate-700 dark:bg-slate-900/70">
    <div className="mb-2 flex items-center justify-between">
      <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{label}</p>
      <p className="text-sm font-bold text-slate-900 dark:text-white">{value}%</p>
    </div>
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
      <div className={`h-full rounded-full transition-all duration-500 ${getStrengthColor(value)}`} style={{ width: `${Math.max(6, value)}%` }} />
    </div>
  </div>
);

export default StrengthMeter;
