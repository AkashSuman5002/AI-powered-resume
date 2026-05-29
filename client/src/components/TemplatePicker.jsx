import React from 'react';
import { templates } from '../data/templates';

const TemplatePicker = ({ value, onChange }) => (
  <div className="space-y-2">
    {templates.map((template) => {
      const active = value === template.id;

      return (
        <button
          key={template.id}
          type="button"
          onClick={() => onChange(template.id)}
          className={`group flex w-full items-center gap-4 rounded-2xl border-b px-0 py-4 text-left text-slate-900 transition duration-200 last:border-b-0 dark:text-slate-100 ${
            active
              ? 'border-sky-300 bg-sky-500/5 dark:border-sky-500/40 dark:bg-sky-400/5'
              : 'border-slate-200 hover:border-sky-300 dark:border-slate-700 dark:hover:border-slate-500'
          }`}
        >
          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-xs font-bold uppercase tracking-[0.3em] ${active ? 'bg-sky-500 text-white' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300'}`}>
            {template.name.slice(0, 2)}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold leading-tight sm:text-lg">{template.name}</h3>
              {active ? <span className="section-label">Selected</span> : null}
            </div>
            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{template.description}</p>
          </div>

          <div className={`h-2.5 w-2.5 shrink-0 rounded-full ${active ? 'bg-sky-500' : 'bg-slate-300 dark:bg-slate-600'}`} />
        </button>
      );
    })}
  </div>
);

export default TemplatePicker;
