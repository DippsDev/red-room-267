'use client';

import { useEffect, useRef, useState } from 'react';

export default function Scene() {
  const canvas = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const stop = new AbortController();
    // Loaded separately so Three.js never delays the text, the menu or the form.
    import('@/lib/scene')
      .then(({ start }) => stop.signal.aborted || start(canvas.current, document.querySelector('#clock'), stop.signal))
      .catch((error) => {
        console.warn('Scene unavailable, showing the still page.', error);
        if (!stop.signal.aborted) setFailed(true);
      });
    return () => stop.abort();
  }, []);

  return (
    <canvas ref={canvas} aria-hidden="true" data-failed={failed || undefined}
      className="room-backdrop fixed inset-0 -z-1 h-lvh w-full" />
  );
}
