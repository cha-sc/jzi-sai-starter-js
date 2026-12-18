'use client';

import { useEffect, useState, JSX } from 'react';

export const Default = (): JSX.Element => {
  const [isSystemDark, setIsSystemDark] = useState(false);

  useEffect(() => {
    // AspenTech’s public site is light; keep the demo on the light palette at desktop widths.
    setIsSystemDark(false);
    document.body.classList.remove('dark');
  }, []);

  useEffect(() => {
    document.body.classList.toggle('dark', isSystemDark);
  }, [isSystemDark]);

  return (
    <label className="theme-switcher">
      <label htmlFor="theme-switcher" className="d-none">
        Switch theme
      </label>
      <input
        name="theme-switcher"
        id="theme-switcher"
        type="checkbox"
        checked={isSystemDark}
        onChange={() => setIsSystemDark(!isSystemDark)}
      />
      <span className="theme-switcher-slider"></span>
    </label>
  );
};
