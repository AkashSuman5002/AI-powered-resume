import React from 'react';

const InputField = ({ label, as = 'input', className = '', ...props }) => {
  const Component = as;

  return (
    <label className={`block text-sm font-medium text-slate-700 dark:text-slate-200 ${className}`}>
      <span>{label}</span>
      <Component className="input-base" {...props} />
    </label>
  );
};

export default InputField;
