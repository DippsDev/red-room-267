'use client';

import { useEffect, useRef, useState } from 'react';
import { Logo } from '@/components/Placeholder';
import { setLanguage, useLanguage, useT } from '@/components/T';

const LINKS = [['The house', '#house'], ['Menu', '#menu'], ['Private dining', '#private'], ['Find us', '#find-us'], ['Reservations', '#reserve']];

// Desktop only. The clear bar scrolls away with the hero. Once out of sight it waits above the screen as a solid red bar,
// drops in when the hero has passed, and slides back up on the way to the top. Phones only use the first look.
const BAR = {
  top: 'h-[70px] px-[30px] max-lg:pb-0.5 lg:h-28 lg:px-[60px]',
  away: 'h-[70px] px-[30px] max-lg:pb-0.5 lg:fixed lg:-top-[54px] lg:h-[54px] lg:bg-maroon lg:px-10 lg:transition-[translate] lg:duration-350',
};
BAR.down = `${BAR.away} lg:translate-y-[54px]`;
BAR.away += ' lg:has-focus-visible:translate-y-[54px]'; // Keyboard users can still see what they are on.

const FADE = 'transition-opacity duration-250 hover:opacity-60';
const ITEM = `drawer-item animate-rise cursor-pointer py-[18px] font-display text-[22px]/[26px] uppercase transition-opacity duration-250
  group-has-[.drawer-item:hover]:not-hover:opacity-25 lg:py-[15px] lg:text-[25px]/[26px]`;
const rise = (i) => ({ animationDelay: `${0.6 + i / 10}s` }); // The rows rise one after another once the drawer is in.

// Slides in from the left, or from the right with `right`.
function Drawer({ ref, label, right, children }) {
  const t = useT();
  const close = () => ref.current.close();
  return (
    <dialog ref={ref} aria-label={t(label)} onClick={(e) => e.target === ref.current && close()}
      className={`m-0 h-dvh max-h-none w-full max-w-none bg-cream text-maroon transition-[translate,display,overlay] transition-discrete duration-750 ease-[cubic-bezier(.83,0,.17,1)]
        backdrop:transition-[background-color,display,overlay] backdrop:transition-discrete backdrop:duration-350
        open:translate-x-0 open:backdrop:bg-black/80 starting:open:backdrop:bg-transparent lg:w-[440px] ${right ? 'ml-auto translate-x-full starting:open:translate-x-full' : '-translate-x-full starting:open:-translate-x-full'}`}>
      <div className={`flex min-h-full flex-col px-10 py-5 lg:p-[60px] ${right ? 'lg:pb-0' : 'justify-between'}`}>
        <button aria-label={t('Close')} onClick={close} className={`group relative -mt-[11px] -ml-[18px] size-[50px] shrink-0 cursor-pointer transition-opacity duration-250 hover:opacity-60 lg:-mt-[18px] ${right ? 'lg:-mr-[18px] lg:ml-auto' : ''}`}>
          <span className="absolute top-1/2 left-[15px] h-px w-5 rotate-45 bg-current transition-transform duration-250 group-hover:rotate-30" />
          <span className="absolute top-1/2 left-[15px] h-px w-5 -rotate-45 bg-current transition-transform duration-250 group-hover:-rotate-30" />
        </button>
        {children}
      </div>
    </dialog>
  );
}

export default function Header() {
  const drawer = useRef(null);
  const languages = useRef(null);
  const language = useLanguage();
  const t = useT();
  const [bar, setBar] = useState('top');

  useEffect(() => {
    const hero = document.querySelector('#top');
    const update = () => setBar(scrollY > hero.offsetHeight ? 'down' : scrollY > 224 ? 'away' : 'top'); // 224px is twice the clear bar's height.
    update();
    addEventListener('scroll', update, { passive: true });
    return () => removeEventListener('scroll', update);
  }, []);

  return (
    <>
      <header className={`absolute inset-x-0 top-0 z-20 flex items-center gap-10 text-cream ${BAR[bar]}`}>
        <button aria-label={t('Open navigation')} onClick={() => drawer.current.showModal()} className={`-m-2.5 cursor-pointer p-2.5 ${FADE}`}>
          <span className="block h-3 w-5 border-y border-current"><span className="block h-[5.5px] border-b border-current" /></span>
        </button>
        <a href="#reserve" className={`hidden text-[16px]/[26px] font-bold lg:block ${FADE}`}>{t('Reservations')}</a>
        <a href="#top" aria-label={t('Red Room, back to top')} className={`absolute top-[18px] left-1/2 -translate-x-1/2 ${bar === 'top' ? 'lg:top-10' : 'lg:top-[9.5px]'} ${FADE}`}>
          <Logo className={`h-[55px] w-[163px] ${bar === 'top' ? 'lg:h-[75px] lg:w-[223px]' : 'lg:h-[35px] lg:w-[70px]'}`} />
        </a>
        <button aria-label={`${language.toUpperCase()}, ${t('Change language')}`} aria-haspopup="dialog" onClick={() => languages.current.showModal()}
          className={`-m-2.5 ml-auto flex cursor-pointer items-center gap-2 p-2.5 text-[14px]/[26px] font-bold uppercase lg:text-[16px]/[26px] ${FADE}`}>
          {language}
          <svg aria-hidden="true" viewBox="0 0 9 10" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" className="h-[9px] w-2"><path d="M.75 3.75 4.5 7.5l3.75-3.75" /></svg>
        </button>
      </header>

      <Drawer ref={drawer} label="Navigation">
        <nav aria-label={t('Navigation')} className="group py-5">
          {LINKS.map(([label, href], i) => (
            <a key={href} href={href} onClick={() => drawer.current.close()} style={rise(i)} className={`block ${ITEM}`}>{t(label)}</a>
          ))}
        </nav>
        <Logo className="h-[60px] w-[120px]" />
      </Drawer>

      <Drawer ref={languages} label="Languages" right>
        <div className="group mt-[101px] flex flex-col items-start lg:my-auto lg:items-end lg:pt-5 lg:pb-20">
          <h2 style={rise(0)} className="mb-[25px] animate-rise font-sans text-[14px]/[26px] font-bold lg:text-[16px]/[26px]">{t('Languages')}</h2>
          {[['en', 'English'], ['tn', 'Setswana']].map(([code, name], i) => (
            <button key={code} lang={code} aria-current={code === language || undefined} style={rise(i + 1)} className={ITEM}
              onClick={() => { setLanguage(code); languages.current.close(); }}>{name}</button>
          ))}
        </div>
      </Drawer>

      <a href="#reserve" className="fixed inset-x-0 bottom-0 z-20 grid h-[50px] place-items-center bg-book text-[14px] font-light tracking-[2px] text-white lg:hidden">{t('Book now')}</a>
    </>
  );
}
