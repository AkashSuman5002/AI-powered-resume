import React from 'react';
import { useTheme } from '../context/ThemeContext';

const ThemeToggle = () => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button type="button" onClick={toggleTheme} className="btn-secondary gap-2">
      <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
      <span aria-hidden="true">{isDark ? '☀' : '☾'}</span>
    </button>
  );
};

export default ThemeToggle;
