'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Logo } from '@/components/Placeholder';
import { BUTTON } from '@/components/styles';
import { useT } from '@/components/T';
import { lorem } from '@/lib/lorem';
import { PAGES } from '@/lib/pages';

const page = (slug) => [PAGES[slug], `/${slug}`];
const LINKS = [
  [['Contact', '#find-us'], page('press'), ['Private dining', '#private'], page('careers'), page('gift-cards')],
  [page('privacy-policy'), page('cookie-policy'), page('terms-and-conditions'), page('legal-notice')],
];

const INSTAGRAM = 'https://www.instagram.com/'; // [PLACEHOLDER] Put the restaurant's own page here.
const FADE = 'transition-opacity duration-250 hover:opacity-50';

// Links within the page stay plain so GlideLinks can animate them.
function To({ href, ...props }) {
  const Tag = href.startsWith('#') ? 'a' : Link;
  return <Tag href={href} {...props} />;
}

// `home` is '/' on every page except the home page, so section links lead back there.
export default function Footer({ home = '' }) {
  const t = useT();
  const [open, setOpen] = useState(false); // The link list folds away below lg. On lg it always shows.
  return (
    <footer className="border-t border-maroon">
      <div className="lg:flex lg:justify-between lg:px-page lg:py-[120px]">
        <div className="px-page pt-[100px] pb-[100px] md:py-[120px] lg:p-0">
          <h2 className="mb-5 text-[22px]/[32px] md:text-[30px]/[36px]">{t('Stay for one more')}</h2>
          <p>{lorem(53)}</p>
          <To href={`${home}#reserve`} className={`${BUTTON} mt-[30px] max-md:w-full md:mt-10`}>{t('Book now')}</To>
          <a href={INSTAGRAM} target="_blank" rel="noreferrer" aria-label={t('Instagram, opens in a new tab')} className={`mt-[50px] block w-fit ${FADE}`}>
            <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-4 lg:size-[13px]">
              <rect x=".75" y=".75" width="14.5" height="14.5" rx="4" /><circle cx="8" cy="8" r="3.25" /><circle cx="12" cy="4" r=".5" />
            </svg>
          </a>
        </div>
        <div className="border-t border-maroon lg:border-0">
          <h2 className="text-[22px]/[32px] md:text-[30px]/[36px] lg:hidden">
            <button aria-expanded={open} aria-controls="footer-links" onClick={() => setOpen(!open)}
              className="flex w-full cursor-pointer items-center justify-between px-page py-[37px] text-left uppercase">
              {t('Quicklinks & policies')}
              <svg aria-hidden="true" viewBox="0 0 11 11" stroke="currentColor" className="size-[11px] shrink-0">
                <path d="M0 5.5h11" /><path d="M5.5 0v11" className={`transition-opacity duration-200 ${open ? 'opacity-0' : ''}`} />
              </svg>
            </button>
          </h2>
          <div id="footer-links" className={`grid transition-[grid-template-rows,visibility] duration-250 lg:visible lg:grid-rows-[1fr] ${open ? 'grid-rows-[1fr]' : 'invisible grid-rows-[0fr]'}`}>
            <div className="overflow-hidden text-[14px]/[26px] font-bold lg:flex lg:gap-[100px] lg:text-right">
              {LINKS.map((links) => (
                <ul key={links[0][0]} className="grid content-start gap-5 px-page pb-5 last:pb-[37px] lg:p-0!">
                  {links.map(([label, href]) => (
                    <li key={label}><To href={href.startsWith('#') ? home + href : href} className={FADE}>{t(label)}</To></li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="flex flex-col items-center border-t border-maroon px-page pt-10 pb-[100px] text-[14px]/[26px] font-bold lg:flex-row lg:gap-[100px] lg:pb-10">
        <Logo className="h-[26px] w-[180px] lg:mr-auto" />
        <span className="mt-[50px] lg:mt-0">© Red Room 2026</span>
        <span className="mt-5 lg:mt-0">{t('Created by')} [name]</span>
      </div>
    </footer>
  );
}
