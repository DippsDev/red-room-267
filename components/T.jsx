'use client';

import { useSyncExternalStore } from 'react';
import { SETSWANA } from '@/lib/setswana';

const KEY = 'language';
const listeners = new Set();
let current; // 'en' or 'tn', read from the browser once.

function read() {
  if (!current) {
    try { current = localStorage.getItem(KEY) === 'tn' ? 'tn' : 'en'; } catch { current = 'en'; } // Storage can be blocked.
  }
  return current;
}

function subscribe(listener) {
  listeners.add(listener);
  document.documentElement.lang = read();
  return () => listeners.delete(listener);
}

export function setLanguage(language) {
  current = language;
  document.documentElement.lang = language;
  try { localStorage.setItem(KEY, language); } catch { /* The choice then lasts until the page is reloaded. */ }
  for (const listener of listeners) listener();
}

// The pages are built in English. A saved choice of Setswana takes over as soon as the page is live.
export const useLanguage = () => useSyncExternalStore(subscribe, read, () => 'en');

export function useT() {
  const language = useLanguage();
  return (text) => (language === 'tn' && SETSWANA[text]) || text;
}

// For server components: <T>Find us</T>
export default function T({ children }) {
  return useT()(children);
}
