import React from 'react';
import { Link } from 'react-router-dom';
import InputField from './InputField';

const AuthForm = ({
  title,
  subtitle,
  submitLabel,
  onSubmit,
  values,
  onChange,
  loading,
  linkText,
  linkTo,
  linkLabel,
  error,
  showName = true
}) => (
  <div className="surface w-full max-w-md p-6 sm:p-8">
    <div className="mb-8">
      <p className="text-sm uppercase tracking-[0.3em] text-sky-600 dark:text-sky-400">AI Resume Builder</p>
      <h1 className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">{title}</h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
    </div>

    <form className="space-y-4" onSubmit={onSubmit}>
      {showName ? <InputField label="Name" name="name" value={values.name} onChange={onChange} placeholder="Your full name" /> : null}
      <InputField label="Email" name="email" type="email" value={values.email} onChange={onChange} placeholder="you@example.com" />
      <InputField label="Password" name="password" type="password" value={values.password} onChange={onChange} placeholder="••••••••" />

      {error ? <p className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300">{error}</p> : null}

      <button type="submit" className="btn-primary w-full" disabled={loading}>
        {loading ? 'Please wait...' : submitLabel}
      </button>
    </form>

    <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
      {linkText}{' '}
      <Link to={linkTo} className="font-semibold text-sky-600 hover:underline dark:text-sky-400">
        {linkLabel}
      </Link>
    </p>
  </div>
);

export default AuthForm;
