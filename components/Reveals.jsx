'use client';

import { useLayoutEffect } from 'react';

// The children of each [data-reveal] fade in and rise one after another, once, when the group scrolls into view.
// Groups are hidden from here, not in the HTML, so everything stays visible if JavaScript fails.
export default function Reveals() {
  useLayoutEffect(() => {
    const fromBottom = innerWidth > 767 ? '-15%' : '-5%';
    const watcher = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        watcher.unobserve(target);
        delete target.dataset.wait;
        [...target.children].forEach((child, i) => child.animate(
          { opacity: [0, 1], translate: ['0 20px', '0 0'] },
          { duration: 1000, delay: i * 300, easing: 'ease', fill: 'backwards' },
        ));
      }
    }, { rootMargin: `999999px 0px ${fromBottom}` }); // The huge top margin also counts groups a link has jumped past.
    const groups = document.querySelectorAll('[data-reveal]');
    for (const group of groups) {
      group.dataset.wait = '';
      watcher.observe(group);
    }
    return () => {
      watcher.disconnect();
      for (const group of groups) delete group.dataset.wait;
    };
  }, []);
  return null;
}
