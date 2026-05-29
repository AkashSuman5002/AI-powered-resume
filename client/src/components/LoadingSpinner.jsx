import React from 'react';

const LoadingSpinner = ({ label = 'Loading...' }) => (
  <div className="flex items-center justify-center gap-3 py-10 text-slate-500 dark:text-slate-300">
    <div className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
    <span>{label}</span>
  </div>
);

export default LoadingSpinner;
