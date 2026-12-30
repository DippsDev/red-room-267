// Slanted button with a red outline. The slant sits on ::before so the label stays upright. On hover ::after rises in red and the label turns white.
export const BUTTON = `relative isolate inline-block cursor-pointer px-6 py-[11.2px] text-center text-[16px]/[25.6px] font-light tracking-[2px] text-book uppercase
  outline-maroon! transition-colors duration-250 not-disabled:hover:text-white md:px-10 before:absolute before:inset-0 before:-z-1 before:-skew-x-20 before:border before:border-book
  after:absolute after:inset-0 after:-z-1 after:-skew-x-20 after:bg-book after:transition-[clip-path] after:duration-250
  after:[clip-path:inset(100%_0_0)] not-disabled:hover:after:[clip-path:inset(0_0_0)] disabled:cursor-not-allowed disabled:text-white disabled:before:border-0 disabled:before:bg-[#6b5a55]`;

export const TEXT_LINK = `inline-block border-b pb-[6px] text-[14px]/[26px] font-bold transition-colors duration-250 md:text-[16px]/[26px]`;
