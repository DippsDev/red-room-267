'use client';

import { useEffect } from 'react';

let gliding = null; // The section being glided to.

// Distance from the top of the page, ignoring the shift of text that is still rising in.
function pageTop(element) {
  let top = 0;
  for (let e = element; e; e = e.offsetParent) top += e.offsetTop;
  return top;
}

// The scroll position a link to this section ends at: just below the header, unless the section sets its own scroll margin.
function landing(target) {
  const headerHeight = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
  return Math.min(Math.max(pageTop(target) - headerHeight - margin, 0), document.documentElement.scrollHeight - innerHeight);
}

// Every link to a section of this page glides there, so the page moves past on the way. Browsers skip their own
// smooth scrolling when the system has animations off, so this one is drawn by hand. As on the Maxim's site it always finishes:
// a nudge of the wheel or a second press does not leave the page stuck halfway.
function glide(target, duration) {
  if (gliding === target) return;
  gliding = target;
  const from = scrollY;
  const to = landing(target);
  const started = performance.now();

  // Keyboard and screen reader users carry on from the section, as with a normal link.
  target.tabIndex = -1;
  target.focus({ preventScroll: true });

  requestAnimationFrame(function step(now) {
    if (gliding !== target) return;
    const t = Math.min(Math.max(now - started, 0) / duration, 1);
    const eased = 0.5 - Math.cos(t * Math.PI) / 2;
    scrollTo({ top: from + (to - from) * eased, behavior: 'instant' });
    if (t < 1) requestAnimationFrame(step);
    else gliding = null;
  });
}

export default function GlideLinks() {
  useEffect(() => {
    const stop = new AbortController();
    addEventListener('click', (event) => {
      const link = event.target.closest('a[href^="#"]');
      const target = link && document.getElementById(link.hash.slice(1));
      if (!target || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const isScrollDown = link.closest('#top');
      if (!isScrollDown && location.hash !== link.hash) history.pushState(null, '', link.hash);
      glide(target, isScrollDown ? 600 : target.id === 'top' ? 2000 : 1000); // Scroll down, back to top, all others.
    }, { signal: stop.signal });
    return () => {
      stop.abort();
      gliding = null;
    };
  }, []);
  return null;
}
