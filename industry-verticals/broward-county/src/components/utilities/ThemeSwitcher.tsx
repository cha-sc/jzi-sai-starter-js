'use client';

import { useEffect, JSX } from 'react';

/** Theme switcher removed for this demo — always light. */
export const Default = (): JSX.Element | null => {
  useEffect(() => {
    document.body.classList.remove('dark');
  }, []);

  return null;
};
