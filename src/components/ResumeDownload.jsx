// From Uiverse.io by nazar-gavrylyk - https://uiverse.io/nazar-gavrylyk/evil-dragon-24
// MIT License, Copyright (c) nazar-gavrylyk (Nazar)
import { useEffect, useRef, useState } from 'react';

// The CSS animation finishes at 3.9s; keep "Downloaded" on screen for a second, then reset.
const RESET_AFTER_MS = 4900;

export default function ResumeDownload({ href, label, doneLabel, ariaLabel }) {
  const [checked, setChecked] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleChange = (e) => {
    clearTimeout(timer.current);
    const next = e.target.checked;
    setChecked(next);
    if (!next) return;
    const a = document.createElement('a');
    a.href = href;
    a.download = '';
    document.body.appendChild(a);
    a.click();
    a.remove();
    timer.current = setTimeout(() => setChecked(false), RESET_AFTER_MS);
  };

  return (
    <div className="resume-dl self-start">
      <label className="resume-dl__label">
        <input
          type="checkbox"
          className="resume-dl__input"
          checked={checked}
          onChange={handleChange}
          aria-label={ariaLabel}
        />
        <span className="resume-dl__circle">
          <svg className="resume-dl__icon" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 19V5m0 14-4-4m4 4 4-4" />
          </svg>
          <div className="resume-dl__square" />
        </span>
        <p className="resume-dl__title">{label}</p>
        <p className="resume-dl__title resume-dl__title--done">
          <svg className="resume-dl__thumb" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M7 10v11" />
            <path d="M7 10 11 3a2.5 2.5 0 0 1 2.5 2.5V9h5.2a2 2 0 0 1 2 2.3l-1.2 7.5a2 2 0 0 1-2 1.7H7" />
            <path d="M3 10h4v11H3z" />
          </svg>
          {doneLabel}
        </p>
      </label>
    </div>
  );
}
