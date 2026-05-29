import React from 'react';

const SectionCard = ({ title, description, children, className = '' }) => (
  <section className={`surface p-5 ${className}`}>
    <div className="mb-5 flex items-start justify-between gap-4">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h2>
        {description ? <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p> : null}
      </div>
    </div>
    {children}
  </section>
);

export default SectionCard;
