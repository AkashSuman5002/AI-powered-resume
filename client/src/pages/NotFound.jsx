import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="mx-auto flex min-h-screen max-w-2xl items-center justify-center px-4 text-center">
    <div className="surface w-full p-8">
      <p className="text-sm uppercase tracking-[0.3em] text-sky-600 dark:text-sky-400">404</p>
      <h1 className="mt-4 text-3xl font-bold text-slate-900 dark:text-white">Page not found</h1>
      <p className="mt-3 text-slate-500 dark:text-slate-400">The page you requested does not exist.</p>
      <Link to="/dashboard" className="btn-primary mt-6">
        Go to Dashboard
      </Link>
    </div>
  </div>
);

export default NotFound;
